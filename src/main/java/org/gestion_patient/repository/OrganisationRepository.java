package org.gestion_patient.repository;

import org.gestion_patient.entity.Organisation;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface OrganisationRepository extends JpaRepository<Organisation, Integer> {
    Optional<Organisation> findBySlug(String slug);
    boolean existsBySlug(String slug);
}
