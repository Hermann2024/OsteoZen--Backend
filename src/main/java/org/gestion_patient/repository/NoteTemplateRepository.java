package org.gestion_patient.repository;

import org.gestion_patient.entity.NoteTemplate;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface NoteTemplateRepository extends JpaRepository<NoteTemplate, Integer> {
    List<NoteTemplate> findByAppUserIdAppUserOrderByTitreAsc(int idAppUser);
    long countByAppUserIdAppUser(int idAppUser);
}
