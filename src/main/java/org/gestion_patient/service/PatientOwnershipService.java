package org.gestion_patient.service;

import lombok.AllArgsConstructor;
import org.gestion_patient.entity.Organisation;
import org.gestion_patient.entity.Patient;
import org.gestion_patient.exception.ResourceNotFoundException;
import org.gestion_patient.repository.AppUserRepository;
import org.gestion_patient.repository.PatientRepository;
import org.gestion_patient.security.SecurityUtils;
import org.springframework.stereotype.Service;

@Service
@AllArgsConstructor
public class PatientOwnershipService {

    private final PatientRepository patientRepository;
    private final AppUserRepository appUserRepository;

    public Patient requireOwnedPatient(int idPatient) {
        Patient patient = patientRepository.findById(idPatient)
                .orElseThrow(() -> new ResourceNotFoundException("Patient not found with given id " + idPatient));
        assertOwns(patient);
        return patient;
    }

    public void assertOwns(Patient patient) {
        if (SecurityUtils.isAdmin()) {
            return;
        }
        int currentUserId = SecurityUtils.currentUserId();
        var currentUser = appUserRepository.findById(currentUserId)
                .orElseThrow(() -> new ResourceNotFoundException("Utilisateur non trouvé"));

        Organisation userOrg = currentUser.getOrganisation();
        Organisation patientOrg = patient.getOrganisation();

        boolean sameOrg = userOrg != null && patientOrg != null
                && userOrg.getIdOrganisation() == patientOrg.getIdOrganisation();
        boolean samePraticien = patient.getAppUser() != null
                && patient.getAppUser().getIdAppUser() == currentUserId;

        if (!sameOrg && !samePraticien) {
            throw new ResourceNotFoundException("Accès non autorisé à ce patient");
        }
    }
}
