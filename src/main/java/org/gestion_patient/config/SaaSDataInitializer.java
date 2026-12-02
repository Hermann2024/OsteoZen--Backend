package org.gestion_patient.config;

import lombok.AllArgsConstructor;
import org.gestion_patient.crypto.Crypto;
import org.gestion_patient.entity.*;
import org.gestion_patient.repository.*;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.List;

@Component
@AllArgsConstructor
public class SaaSDataInitializer implements ApplicationRunner {

    private final SubscriptionPlanRepository planRepository;
    private final AppUserRepository appUserRepository;
    private final OrganisationRepository organisationRepository;
    private final SubscriptionRepository subscriptionRepository;
    private final PatientRepository patientRepository;
    private final GenreRepository genreRepository;
    private final TypePatientRepository typePatientRepository;

    @Override
    @Transactional
    public void run(ApplicationArguments args) throws Exception {
        seedPlans();
        seedReferenceData();
        backfillOrganisations();
    }

    private void seedReferenceData() {
        for (String nom : List.of("Homme", "Femme", "Sans")) {
            if (genreRepository.findByNomGenre(nom) == null) {
                Genre genre = new Genre();
                genre.setNomGenre(nom);
                genreRepository.save(genre);
            }
        }
        for (String nom : List.of("adulte", "enfant", "bebe")) {
            if (typePatientRepository.findByNomTypePatient(nom) == null) {
                TypePatient type = new TypePatient();
                type.setNomTypePatient(nom);
                typePatientRepository.save(type);
            }
        }
    }

    private void seedPlans() {
        upsertPlan(
                "STARTER",
                "Starter",
                "Cabinet solo, pour démarrer sereinement",
                4900,
                50,
                1,
                "[\"Dossier patient complet\",\"Schéma corporel\",\"1 praticien\",\"Support email\"]"
        );
        upsertPlan(
                "PRO",
                "Pro",
                "Pour les cabinets en développement",
                11900,
                300,
                5,
                "[\"Tout Starter\",\"300 patients\",\"5 praticiens\",\"Support prioritaire\",\"Exports PDF\"]"
        );
        upsertPlan(
                "CLINIC",
                "Clinic",
                "Structures multi-praticiens",
                24900,
                5000,
                25,
                "[\"Tout Pro\",\"5000 patients\",\"25 praticiens\",\"Onboarding dédié\",\"Accès API\"]"
        );
    }

    private void upsertPlan(
            String code,
            String nom,
            String description,
            int price,
            int maxPatients,
            int maxPraticiens,
            String features
    ) {
        SubscriptionPlan plan = planRepository.findByCode(code).orElseGet(SubscriptionPlan::new);
        plan.setCode(code);
        plan.setNom(nom);
        plan.setDescription(description);
        plan.setPrixMensuelCentimes(price);
        plan.setMaxPatients(maxPatients);
        plan.setMaxPraticiens(maxPraticiens);
        plan.setFeaturesJson(features);
        planRepository.save(plan);
    }

    private void backfillOrganisations() throws Exception {
        SubscriptionPlan starter = planRepository.findByCode("STARTER").orElse(null);
        if (starter == null) {
            return;
        }
        List<AppUser> orphans = appUserRepository.findAllByOrganisationIsNull();
        for (AppUser user : orphans) {
            String label;
            try {
                label = Crypto.decryptService(user.getIdentite().getNom());
            } catch (Exception e) {
                label = "Cabinet-" + user.getIdAppUser();
            }
            Organisation organisation = new Organisation();
            organisation.setNom("Cabinet " + label);
            organisation.setSlug("legacy-" + user.getIdAppUser());
            organisation.setCreatedAt(Instant.now());
            organisation.setActive(true);
            organisation = organisationRepository.save(organisation);

            Subscription subscription = new Subscription();
            subscription.setOrganisation(organisation);
            subscription.setPlan(starter);
            subscription.setStatus("ACTIVE");
            subscription.setStartedAt(Instant.now());
            subscription.setCurrentPeriodEnd(Instant.now().plus(365, ChronoUnit.DAYS));
            subscriptionRepository.save(subscription);

            user.setOrganisation(organisation);
            appUserRepository.save(user);

            List<Patient> patients = patientRepository.findAllByAppUser(user);
            for (Patient patient : patients) {
                if (patient.getOrganisation() == null) {
                    patient.setOrganisation(organisation);
                    patientRepository.save(patient);
                }
            }
        }
    }
}
