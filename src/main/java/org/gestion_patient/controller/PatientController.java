package org.gestion_patient.controller;

import lombok.AllArgsConstructor;
import org.gestion_patient.entityDto.PatientDto;
import org.gestion_patient.exception.ResourceNotFoundException;
import org.gestion_patient.security.SecurityUtils;
import org.gestion_patient.service.PatientService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@CrossOrigin(origins = {"http://localhost:5173", "http://127.0.0.1:5173", "http://localhost:5174", "http://127.0.0.1:5174"})
@AllArgsConstructor
@RequestMapping("api/patient")
public class PatientController {
    private PatientService patientService;

    @PostMapping("/{idAppUser}")
    public ResponseEntity<PatientDto> createPatient(@RequestBody PatientDto patientDto, @PathVariable("idAppUser") int idAppUser) throws Exception {
        int currentUserId = SecurityUtils.currentUserId();
        if (!SecurityUtils.isAdmin() && currentUserId != idAppUser) {
            throw new ResourceNotFoundException("Accès non autorisé");
        }
        PatientDto patientSaved = patientService.createPatient(patientDto, currentUserId);
        return new ResponseEntity<>(patientSaved, HttpStatus.CREATED);
    }

    @GetMapping("/all/{idAppUser}")
    public ResponseEntity<List<PatientDto>> getAllPatientByIdAppUser(@PathVariable("idAppUser") int idAppUser) {
        int currentUserId = SecurityUtils.currentUserId();
        if (!SecurityUtils.isAdmin() && currentUserId != idAppUser) {
            throw new ResourceNotFoundException("Accès non autorisé");
        }
        List<PatientDto> patients = patientService.getAllPatientByAppUser(currentUserId);
        return new ResponseEntity<>(patients, HttpStatus.OK);
    }

    @GetMapping("/{idAppUser}/{id}")
    public ResponseEntity<PatientDto> getPatientById(@PathVariable("id") int id, @PathVariable("idAppUser") int idAppUser) throws Exception {
        int currentUserId = SecurityUtils.currentUserId();
        if (!SecurityUtils.isAdmin() && currentUserId != idAppUser) {
            throw new ResourceNotFoundException("Accès non autorisé");
        }
        PatientDto patientDto = patientService.getByIdAndIdAppUser(id, currentUserId);
        return new ResponseEntity<>(patientDto, HttpStatus.OK);
    }

    @GetMapping("/{id}")
    public ResponseEntity<PatientDto> getById(@PathVariable("id") int id) throws Exception {
        PatientDto patientDto = patientService.getByIdForCurrentUser(id, SecurityUtils.currentUserId(), SecurityUtils.isAdmin());
        return new ResponseEntity<>(patientDto, HttpStatus.OK);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<String> deletePatient(@PathVariable("id") int id) throws Exception {
        patientService.deleteForCurrentUser(id, SecurityUtils.currentUserId(), SecurityUtils.isAdmin());
        return new ResponseEntity<>("patient deleted with success", HttpStatus.OK);
    }

    @PutMapping("/{id}")
    public ResponseEntity<PatientDto> updatePatient(@PathVariable("id") int id, @RequestBody PatientDto patientDto) throws Exception {
        PatientDto patientDtoUpdated = patientService.updatePatientForCurrentUser(id, patientDto, SecurityUtils.currentUserId(), SecurityUtils.isAdmin());
        return new ResponseEntity<>(patientDtoUpdated, HttpStatus.OK);
    }
}
