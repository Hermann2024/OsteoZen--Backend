package org.gestion_patient.service.impl;

import lombok.AllArgsConstructor;
import org.gestion_patient.crypto.Crypto;
import org.gestion_patient.entity.*;
import org.gestion_patient.entityDto.OrganisationDto;
import org.gestion_patient.entityDto.SignupRequest;
import org.gestion_patient.entityDto.SubscriptionPlanDto;
import org.gestion_patient.exception.ResourceNotFoundException;
import org.gestion_patient.exception.RessourceAlreadyexistsException;
import org.gestion_patient.repository.*;
import org.gestion_patient.security.SecurityUtils;
import org.gestion_patient.service.SaaSService;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.text.Normalizer;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.HashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;

@Service
@AllArgsConstructor
public class SaaSServiceImpl implements SaaSService {

    private final SubscriptionPlanRepository planRepository;
    private final SubscriptionRepository subscriptionRepository;
    private final OrganisationRepository organisationRepository;
    private final AppUserRepository appUserRepository;
    private final PatientRepository patientRepository;
    private final PersonneRepository personneRepository;
    private final LieuRepository lieuRepository;
    private final RoleRepository roleRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    public List<SubscriptionPlanDto> listPlans() {
        return planRepository.findAll().stream().map(this::toPlanDto).toList();
    }

    @Override
    @Transactional
    public Map<String, String> signup(SignupRequest request) throws Exception {
        if (request.getEmail() == null || request.getPassword() == null || request.getNomCabinet() == null) {
            throw new ResourceNotFoundException("Champs obligatoires manquants");
        }
        if (request.getPassword().length() < 8) {
            throw new ResourceNotFoundException("Le mot de passe doit contenir au moins 8 caractères");
        }

        AppUser existing = appUserRepository.findByIdentiteEmailSearch(Crypto.searchToken(request.getEmail()));
        if (existing != null) {
            throw new RessourceAlreadyexistsException("Un compte existe déjà avec cet email");
        }

        String planCode = request.getPlanCode() == null || request.getPlanCode().isBlank()
                ? "STARTER"
                : request.getPlanCode().toUpperCase(Locale.ROOT);
        SubscriptionPlan plan = planRepository.findByCode(planCode)
                .orElseThrow(() -> new ResourceNotFoundException("Offre introuvable: " + planCode));

        String slug = uniqueSlug(request.getNomCabinet());
        Organisation organisation = new Organisation();
        organisation.setNom(request.getNomCabinet().trim());
        organisation.setSlug(slug);
        organisation.setCreatedAt(Instant.now());
        organisation.setActive(true);
        organisation = organisationRepository.save(organisation);

        Subscription subscription = new Subscription();
        subscription.setOrganisation(organisation);
        subscription.setPlan(plan);
        subscription.setStatus("ACTIVE");
        subscription.setStartedAt(Instant.now());
        subscription.setCurrentPeriodEnd(Instant.now().plus(30, ChronoUnit.DAYS));
        subscriptionRepository.save(subscription);

        Lieu lieu = resolveLieu(request.getNomVille(), request.getCodePostal());

        Personne personne = new Personne();
        personne.setNom(Crypto.cryptService(request.getNom().toUpperCase(Locale.ROOT)));
        personne.setPrenom(Crypto.cryptService(request.getPrenom().toUpperCase(Locale.ROOT)));
        personne.setEmail(Crypto.cryptService(request.getEmail()));
        personne.setEmailSearch(Crypto.searchToken(request.getEmail()));
        if (request.getTel() != null && !request.getTel().isBlank()) {
            personne.setTel(Crypto.cryptService(request.getTel()));
        }
        personne = personneRepository.save(personne);

        Role role = roleRepository.findByNomRole("PRATICIEN");
        if (role == null) {
            role = new Role();
            role.setNomRole("PRATICIEN");
            role = roleRepository.save(role);
        }

        AppUser appUser = new AppUser();
        appUser.setPassword(passwordEncoder.encode(request.getPassword()));
        appUser.setRole(role);
        appUser.setVille(lieu);
        appUser.setIdentite(personne);
        appUser.setActive(true);
        appUser.setOrganisation(organisation);
        if (request.getNumAdeli() != null && !request.getNumAdeli().isBlank()) {
            appUser.setNumAdeli(Crypto.cryptService(request.getNumAdeli()));
        }
        appUserRepository.save(appUser);

        Map<String, String> result = new HashMap<>();
        result.put("message", "Compte créé");
        result.put("organisation", organisation.getNom());
        result.put("plan", plan.getCode());
        result.put("email", request.getEmail());
        return result;
    }

    @Override
    public OrganisationDto currentOrganisation() throws Exception {
        AppUser user = appUserRepository.findById(SecurityUtils.currentUserId())
                .orElseThrow(() -> new ResourceNotFoundException("Utilisateur non trouvé"));
        Organisation organisation = user.getOrganisation();
        if (organisation == null) {
            throw new ResourceNotFoundException("Aucune organisation associée");
        }
        return toOrganisationDto(organisation);
    }

    @Override
    @Transactional
    public OrganisationDto changePlan(String planCode) throws Exception {
        AppUser user = appUserRepository.findById(SecurityUtils.currentUserId())
                .orElseThrow(() -> new ResourceNotFoundException("Utilisateur non trouvé"));
        Organisation organisation = user.getOrganisation();
        if (organisation == null) {
            throw new ResourceNotFoundException("Aucune organisation associée");
        }
        SubscriptionPlan plan = planRepository.findByCode(planCode.toUpperCase(Locale.ROOT))
                .orElseThrow(() -> new ResourceNotFoundException("Offre introuvable"));
        Subscription subscription = subscriptionRepository.findByOrganisationIdOrganisation(organisation.getIdOrganisation())
                .orElseThrow(() -> new ResourceNotFoundException("Abonnement introuvable"));
        subscription.setPlan(plan);
        subscription.setStatus("ACTIVE");
        subscription.setCurrentPeriodEnd(Instant.now().plus(30, ChronoUnit.DAYS));
        subscriptionRepository.save(subscription);
        return toOrganisationDto(organisation);
    }

    public void assertCanCreatePatient(Organisation organisation) {
        if (organisation == null) {
            return;
        }
        Subscription subscription = subscriptionRepository.findByOrganisationIdOrganisation(organisation.getIdOrganisation())
                .orElse(null);
        if (subscription == null || !"ACTIVE".equalsIgnoreCase(subscription.getStatus())) {
            throw new ResourceNotFoundException("Abonnement inactif");
        }
        long count = patientRepository.countByOrganisationIdOrganisation(organisation.getIdOrganisation());
        if (count >= subscription.getPlan().getMaxPatients()) {
            throw new ResourceNotFoundException(
                    "Limite du plan atteinte (" + subscription.getPlan().getMaxPatients() + " patients). Passez à une offre supérieure."
            );
        }
    }

    private Lieu resolveLieu(String nomVille, String codePostal) {
        String ville = nomVille == null || nomVille.isBlank() ? "PARIS" : nomVille.toUpperCase(Locale.ROOT);
        String cp = codePostal == null || codePostal.isBlank() ? "75000" : codePostal;
        Lieu lieu = lieuRepository.findByNomVilleAndCodePostal(ville, cp);
        if (lieu == null) {
            lieu = new Lieu();
            lieu.setNomVille(ville);
            lieu.setCodePostal(cp);
            lieu = lieuRepository.save(lieu);
        }
        return lieu;
    }

    private String uniqueSlug(String nom) {
        String base = Normalizer.normalize(nom, Normalizer.Form.NFD)
                .replaceAll("\\p{M}", "")
                .toLowerCase(Locale.ROOT)
                .replaceAll("[^a-z0-9]+", "-")
                .replaceAll("(^-|-$)", "");
        if (base.isBlank()) {
            base = "cabinet";
        }
        String slug = base;
        int i = 1;
        while (organisationRepository.existsBySlug(slug)) {
            slug = base + "-" + i++;
        }
        return slug;
    }

    private SubscriptionPlanDto toPlanDto(SubscriptionPlan plan) {
        return new SubscriptionPlanDto(
                plan.getCode(),
                plan.getNom(),
                plan.getDescription(),
                plan.getPrixMensuelCentimes(),
                plan.getMaxPatients(),
                plan.getMaxPraticiens(),
                plan.getFeaturesJson()
        );
    }

    private OrganisationDto toOrganisationDto(Organisation organisation) {
        Subscription subscription = subscriptionRepository.findByOrganisationIdOrganisation(organisation.getIdOrganisation())
                .orElse(null);
        long patients = patientRepository.countByOrganisationIdOrganisation(organisation.getIdOrganisation());
        long praticiens = appUserRepository.countByOrganisationIdOrganisation(organisation.getIdOrganisation());
        String stripeCustomerId = subscription != null ? subscription.getStripeCustomerId() : null;
        boolean stripeLinked = stripeCustomerId != null && !stripeCustomerId.isBlank();
        return new OrganisationDto(
                organisation.getIdOrganisation(),
                organisation.getNom(),
                organisation.getSlug(),
                subscription != null ? subscription.getPlan().getCode() : null,
                subscription != null ? subscription.getPlan().getNom() : null,
                subscription != null ? subscription.getStatus() : "NONE",
                subscription != null ? subscription.getPlan().getMaxPatients() : 0,
                subscription != null ? subscription.getPlan().getMaxPraticiens() : 0,
                patients,
                praticiens,
                stripeCustomerId,
                stripeLinked
        );
    }
}
