package org.gestion_patient.service;

import com.stripe.Stripe;
import com.stripe.exception.SignatureVerificationException;
import com.stripe.exception.StripeException;
import com.stripe.model.Customer;
import com.stripe.model.Event;
import com.stripe.model.EventDataObjectDeserializer;
import com.stripe.model.StripeObject;
import com.stripe.model.checkout.Session;
import com.stripe.net.Webhook;
import com.stripe.param.CustomerCreateParams;
import com.stripe.param.checkout.SessionCreateParams;
import jakarta.annotation.PostConstruct;
import lombok.extern.slf4j.Slf4j;
import org.gestion_patient.crypto.Crypto;
import org.gestion_patient.entity.AppUser;
import org.gestion_patient.entity.Organisation;
import org.gestion_patient.entity.Subscription;
import org.gestion_patient.entity.SubscriptionPlan;
import org.gestion_patient.exception.ResourceNotFoundException;
import org.gestion_patient.repository.AppUserRepository;
import org.gestion_patient.repository.SubscriptionPlanRepository;
import org.gestion_patient.repository.SubscriptionRepository;
import org.gestion_patient.security.SecurityUtils;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.HashMap;
import java.util.Locale;
import java.util.Map;

@Slf4j
@Service
public class StripeBillingService {

    private final AppUserRepository appUserRepository;
    private final SubscriptionRepository subscriptionRepository;
    private final SubscriptionPlanRepository planRepository;
    private final String secretKey;
    private final String publishableKey;
    private final String webhookSecret;
    private final String frontendUrl;
    private final boolean enabled;

    public StripeBillingService(
            AppUserRepository appUserRepository,
            SubscriptionRepository subscriptionRepository,
            SubscriptionPlanRepository planRepository,
            @Value("${app.stripe.secret-key:}") String secretKey,
            @Value("${app.stripe.publishable-key:}") String publishableKey,
            @Value("${app.stripe.webhook-secret:}") String webhookSecret,
            @Value("${app.frontend.url:http://localhost:5174}") String frontendUrl
    ) {
        this.appUserRepository = appUserRepository;
        this.subscriptionRepository = subscriptionRepository;
        this.planRepository = planRepository;
        this.secretKey = secretKey == null ? "" : secretKey.trim();
        this.publishableKey = publishableKey == null ? "" : publishableKey.trim();
        String whsec = webhookSecret == null ? "" : webhookSecret.trim();
        // ignore placeholders like whsec_...
        this.webhookSecret = whsec.startsWith("whsec_") && whsec.length() > 12 && !whsec.contains("...")
                ? whsec
                : "";
        this.frontendUrl = frontendUrl.endsWith("/")
                ? frontendUrl.substring(0, frontendUrl.length() - 1)
                : frontendUrl;
        // sk_ (secret) ou rk_ (restricted key, ex. LuxLov)
        this.enabled = this.secretKey.startsWith("sk_") || this.secretKey.startsWith("rk_");
    }

    @PostConstruct
    void init() {
        if (enabled) {
            Stripe.apiKey = secretKey;
            log.info("Stripe OsteoZen activé");
        } else {
            log.warn("Stripe non configuré (app.stripe.secret-key manquant)");
        }
    }

    public Map<String, Object> publicConfig() {
        Map<String, Object> map = new HashMap<>();
        map.put("enabled", enabled);
        map.put("publishableKey", enabled ? publishableKey : "");
        return map;
    }

    public boolean isEnabled() {
        return enabled;
    }

    @Transactional
    public Map<String, String> createCheckout(String planCode) throws Exception {
        if (!enabled) {
            throw new ResourceNotFoundException("Paiement Stripe non configuré");
        }
        AppUser user = currentUser();
        Organisation organisation = requireOrganisation(user);
        SubscriptionPlan plan = planRepository.findByCode(planCode.toUpperCase(Locale.ROOT))
                .orElseThrow(() -> new ResourceNotFoundException("Offre introuvable"));
        if (plan.getPrixMensuelCentimes() <= 0) {
            throw new ResourceNotFoundException("Cette offre ne nécessite pas de paiement");
        }

        Subscription subscription = subscriptionRepository
                .findByOrganisationIdOrganisation(organisation.getIdOrganisation())
                .orElseThrow(() -> new ResourceNotFoundException("Abonnement introuvable"));

        try {
            ensureCustomer(subscription, organisation, user);
            subscriptionRepository.save(subscription);

            SessionCreateParams.LineItem lineItem = SessionCreateParams.LineItem.builder()
                    .setQuantity(1L)
                    .setPriceData(SessionCreateParams.LineItem.PriceData.builder()
                            .setCurrency("eur")
                            .setUnitAmount((long) plan.getPrixMensuelCentimes())
                            .setRecurring(SessionCreateParams.LineItem.PriceData.Recurring.builder()
                                    .setInterval(SessionCreateParams.LineItem.PriceData.Recurring.Interval.MONTH)
                                    .build())
                            .setProductData(SessionCreateParams.LineItem.PriceData.ProductData.builder()
                                    .setName("OsteoZen — " + plan.getNom())
                                    .setDescription(plan.getDescription() == null ? plan.getNom() : plan.getDescription())
                                    .build())
                            .build())
                    .build();

            SessionCreateParams params = SessionCreateParams.builder()
                    .setMode(SessionCreateParams.Mode.SUBSCRIPTION)
                    .setCustomer(subscription.getStripeCustomerId())
                    .setSuccessUrl(frontendUrl + "/organisation?checkout=success&session_id={CHECKOUT_SESSION_ID}")
                    .setCancelUrl(frontendUrl + "/organisation?checkout=cancel")
                    .addLineItem(lineItem)
                    .putMetadata("organisation_id", String.valueOf(organisation.getIdOrganisation()))
                    .putMetadata("plan_code", plan.getCode())
                    .setSubscriptionData(SessionCreateParams.SubscriptionData.builder()
                            .putMetadata("organisation_id", String.valueOf(organisation.getIdOrganisation()))
                            .putMetadata("plan_code", plan.getCode())
                            .build())
                    .build();

            Session session = Session.create(params);
            Map<String, String> out = new HashMap<>();
            out.put("checkoutUrl", session.getUrl());
            out.put("sessionId", session.getId());
            out.put("planCode", plan.getCode());
            return out;
        } catch (StripeException ex) {
            log.error("Stripe checkout: {}", ex.getMessage());
            throw new ResourceNotFoundException("Erreur Stripe : " + ex.getMessage());
        }
    }

    @Transactional
    public Map<String, Object> syncCheckoutSession(String sessionId) throws Exception {
        if (!enabled) {
            throw new ResourceNotFoundException("Stripe non configuré");
        }
        try {
            Session session = Session.retrieve(sessionId);
            applyCheckoutSession(session);
            Map<String, Object> out = new HashMap<>();
            out.put("status", session.getStatus());
            out.put("planCode", session.getMetadata() != null ? session.getMetadata().get("plan_code") : null);
            return out;
        } catch (StripeException ex) {
            throw new ResourceNotFoundException("Session Stripe invalide");
        }
    }

    @Transactional
    public Map<String, String> createBillingPortal() throws Exception {
        if (!enabled) {
            throw new ResourceNotFoundException("Portail Stripe non configuré");
        }
        AppUser user = currentUser();
        Organisation organisation = requireOrganisation(user);
        Subscription subscription = subscriptionRepository
                .findByOrganisationIdOrganisation(organisation.getIdOrganisation())
                .orElseThrow(() -> new ResourceNotFoundException("Abonnement introuvable"));
        try {
            // Crée le customer Stripe si le cabinet n'a pas encore payé
            ensureCustomer(subscription, organisation, user);
            subscriptionRepository.save(subscription);

            com.stripe.param.billingportal.SessionCreateParams params =
                    com.stripe.param.billingportal.SessionCreateParams.builder()
                            .setCustomer(subscription.getStripeCustomerId())
                            .setReturnUrl(frontendUrl + "/organisation")
                            .build();
            com.stripe.model.billingportal.Session session =
                    com.stripe.model.billingportal.Session.create(params);
            return Map.of("portalUrl", session.getUrl());
        } catch (StripeException ex) {
            log.error("Stripe portal: {}", ex.getMessage());
            throw new ResourceNotFoundException("Erreur portail Stripe : " + ex.getMessage());
        }
    }

    @Transactional
    public void handleWebhook(String payload, String signature) {
        if (!enabled) {
            return;
        }
        if (webhookSecret.isBlank()) {
            log.warn("Webhook Stripe ignoré (whsec manquant) — confirmez via /billing/session");
            return;
        }
        Event event;
        try {
            event = Webhook.constructEvent(payload, signature == null ? "" : signature, webhookSecret);
        } catch (SignatureVerificationException e) {
            throw new ResourceNotFoundException("Signature webhook invalide");
        }

        StripeObject stripeObject = null;
        EventDataObjectDeserializer deserializer = event.getDataObjectDeserializer();
        if (deserializer.getObject().isPresent()) {
            stripeObject = deserializer.getObject().get();
        }

        switch (event.getType()) {
            case "checkout.session.completed" -> {
                if (stripeObject instanceof Session session) {
                    applyCheckoutSession(session);
                }
            }
            case "customer.subscription.deleted" -> {
                if (stripeObject instanceof com.stripe.model.Subscription stripeSub) {
                    markCanceled(stripeSub.getId());
                }
            }
            default -> log.debug("Event Stripe ignoré: {}", event.getType());
        }
    }

    private void applyCheckoutSession(Session session) {
        if (session == null || session.getMetadata() == null) {
            return;
        }
        String orgIdRaw = session.getMetadata().get("organisation_id");
        String planCode = session.getMetadata().get("plan_code");
        if (orgIdRaw == null || planCode == null) {
            return;
        }
        int orgId = Integer.parseInt(orgIdRaw);
        Subscription subscription = subscriptionRepository.findByOrganisationIdOrganisation(orgId)
                .orElse(null);
        if (subscription == null) {
            return;
        }
        SubscriptionPlan plan = planRepository.findByCode(planCode.toUpperCase(Locale.ROOT)).orElse(null);
        if (plan == null) {
            return;
        }
        subscription.setPlan(plan);
        subscription.setStatus("ACTIVE");
        subscription.setStartedAt(Instant.now());
        subscription.setCurrentPeriodEnd(Instant.now().plus(30, ChronoUnit.DAYS));
        if (session.getCustomer() != null) {
            subscription.setStripeCustomerId(session.getCustomer());
        }
        if (session.getSubscription() != null) {
            subscription.setStripeSubscriptionId(session.getSubscription());
        }
        subscriptionRepository.save(subscription);
        log.info("Abonnement OsteoZen activé org={} plan={}", orgId, planCode);
    }

    private void markCanceled(String stripeSubscriptionId) {
        if (stripeSubscriptionId == null) {
            return;
        }
        subscriptionRepository.findAll().stream()
                .filter(s -> stripeSubscriptionId.equals(s.getStripeSubscriptionId()))
                .findFirst()
                .ifPresent(s -> {
                    s.setStatus("CANCELED");
                    subscriptionRepository.save(s);
                });
    }

    private void ensureCustomer(Subscription subscription, Organisation organisation, AppUser user) throws Exception {
        if (subscription.getStripeCustomerId() != null && !subscription.getStripeCustomerId().isBlank()) {
            return;
        }
        String email = Crypto.decryptService(user.getIdentite().getEmail());
        Customer customer = Customer.create(CustomerCreateParams.builder()
                .setEmail(email)
                .setName(organisation.getNom())
                .putMetadata("organisation_id", String.valueOf(organisation.getIdOrganisation()))
                .putMetadata("slug", organisation.getSlug())
                .build());
        subscription.setStripeCustomerId(customer.getId());
    }

    private AppUser currentUser() {
        return appUserRepository.findById(SecurityUtils.currentUserId())
                .orElseThrow(() -> new ResourceNotFoundException("Utilisateur non trouvé"));
    }

    private Organisation requireOrganisation(AppUser user) {
        if (user.getOrganisation() == null) {
            throw new ResourceNotFoundException("Aucune organisation associée");
        }
        return user.getOrganisation();
    }
}
