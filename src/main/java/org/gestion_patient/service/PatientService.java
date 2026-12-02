package org.gestion_patient.service;


import org.gestion_patient.entityDto.PatientDto;
import java.util.List;


public interface PatientService {
    PatientDto createPatient(PatientDto patientDto, int idPraticienConnecte) throws Exception;

    List<PatientDto> getAllPatientByAppUser(int idPraticien);

    void delete(int id);

    void deleteForCurrentUser(int id, int currentUserId, boolean isAdmin);

    PatientDto getById(int id) throws Exception;

    PatientDto getByIdForCurrentUser(int id, int currentUserId, boolean isAdmin) throws Exception;

    PatientDto updatePatient(int id, PatientDto upadtedPatientDto) throws Exception;

    PatientDto updatePatientForCurrentUser(int id, PatientDto updatedPatientDto, int currentUserId, boolean isAdmin) throws Exception;

    PatientDto getByIdAndIdAppUser(int id, int idPraticien) throws Exception;
}
