package org.gestion_patient.repository;

import org.gestion_patient.entity.Subscription;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface SubscriptionRepository extends JpaRepository<Subscription, Integer> {
    Optional<Subscription> findByOrganisationIdOrganisation(int idOrganisation);
}
