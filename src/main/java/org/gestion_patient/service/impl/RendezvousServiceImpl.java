package org.gestion_patient.service.impl;

import lombok.AllArgsConstructor;
import org.gestion_patient.crypto.Crypto;
import org.gestion_patient.entity.Patient;
import org.gestion_patient.entity.Rendezvous;
import org.gestion_patient.entityDto.RendezvousDto;
import org.gestion_patient.exception.ResourceNotFoundException;
import org.gestion_patient.mapper.RendezvousMapper;
import org.gestion_patient.repository.RendezvousRepository;
import org.gestion_patient.service.PatientOwnershipService;
import org.gestion_patient.service.RendezvousService;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@AllArgsConstructor
public class RendezvousServiceImpl implements RendezvousService {
    private RendezvousRepository rendezvousRepository;
    private PatientOwnershipService patientOwnershipService;

    @Override
    public List<RendezvousDto> findAllByPatient(int idPatient) {
        patientOwnershipService.requireOwnedPatient(idPatient);
        List<Rendezvous> rendezvousList = rendezvousRepository.findAllByPatientIdPatient(idPatient);
        return rendezvousList.stream().map(rendezvous -> {
            try {
                return RendezvousMapper.mapToRendezvousDto(rendezvous);
            } catch (Exception e) {
                throw new RuntimeException(e);
            }
        }).toList();
    }

    @Override
    public RendezvousDto findById(int id) throws Exception {
        Rendezvous rendezvous = rendezvousRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("RendezVous not found"));
        patientOwnershipService.assertOwns(rendezvous.getPatient());
        return RendezvousMapper.mapToRendezvousDto(rendezvous);
    }

    @Override
    public RendezvousDto createRendezVousByPatient(RendezvousDto rendezvousDto, int idPatient) throws Exception {
        Patient patient = patientOwnershipService.requireOwnedPatient(idPatient);
        Rendezvous rendezvous = RendezvousMapper.maptoRendezvous(rendezvousDto, patient);
        return RendezvousMapper.mapToRendezvousDto(rendezvousRepository.save(rendezvous));
    }

    @Override
    public void deleteRendezvous(int id) {
        Rendezvous rendezvous = rendezvousRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("RendezVous not found"));
        patientOwnershipService.assertOwns(rendezvous.getPatient());
        rendezvousRepository.deleteById(id);
    }

    @Override
    public RendezvousDto update(int id, RendezvousDto rendezvousDto) throws Exception {
        Rendezvous rendezvous = rendezvousRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("RendezVous not found"));
        patientOwnershipService.assertOwns(rendezvous.getPatient());
        if (rendezvousDto.getDateRendeVous() != null) {
            rendezvous.setDateRendeVous(rendezvousDto.getDateRendeVous());
        }
        if (rendezvousDto.getSyntheseRendezVous() != null) {
            rendezvous.setSyntheseRendezVous(Crypto.cryptService(rendezvousDto.getSyntheseRendezVous()));
        }
        if (rendezvousDto.getSchemaRendezVous() != null) {
            rendezvous.setSchemaRendezVous(rendezvousDto.getSchemaRendezVous());
        }
        if (rendezvousDto.getMontantCentimes() != null) {
            rendezvous.setMontantCentimes(rendezvousDto.getMontantCentimes());
        }
        if (rendezvousDto.getPaye() != null) {
            rendezvous.setPaye(rendezvousDto.getPaye());
        }
        return RendezvousMapper.mapToRendezvousDto(rendezvousRepository.save(rendezvous));
    }
}
