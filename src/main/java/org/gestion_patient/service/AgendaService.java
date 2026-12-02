package org.gestion_patient.service;

import lombok.AllArgsConstructor;
import org.gestion_patient.crypto.Crypto;
import org.gestion_patient.entity.Rendezvous;
import org.gestion_patient.entityDto.AgendaItemDto;
import org.gestion_patient.repository.RendezvousRepository;
import org.gestion_patient.security.SecurityUtils;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.Comparator;
import java.util.List;

@Service
@AllArgsConstructor
public class AgendaService {

    private final RendezvousRepository rendezvousRepository;

    @Transactional(readOnly = true)
    public List<AgendaItemDto> listForCurrentUser(LocalDate from, LocalDate to) {
        int userId = SecurityUtils.currentUserId();
        List<Rendezvous> all = rendezvousRepository.findByPatient_AppUser_IdAppUser(userId);

        return all.stream()
                .map(rdv -> {
                    LocalDate date = DashboardService.parseDate(rdv.getDateRendeVous());
                    if (date == null) {
                        return null;
                    }
                    if (from != null && date.isBefore(from)) {
                        return null;
                    }
                    if (to != null && date.isAfter(to)) {
                        return null;
                    }
                    return toItem(rdv);
                })
                .filter(item -> item != null)
                .sorted(Comparator.comparing(item -> {
                    LocalDate d = DashboardService.parseDate(item.getDateRendeVous());
                    return d == null ? LocalDate.MAX : d;
                }))
                .toList();
    }

    private AgendaItemDto toItem(Rendezvous rdv) {
        String nom = "";
        String prenom = "";
        try {
            if (rdv.getPatient() != null && rdv.getPatient().getIdentite() != null) {
                nom = Crypto.decryptService(rdv.getPatient().getIdentite().getNom());
                prenom = Crypto.decryptService(rdv.getPatient().getIdentite().getPrenom());
            }
        } catch (Exception ignored) {
            // keep empty
        }
        String extrait = null;
        try {
            String synth = rdv.getSyntheseRendezVous() == null
                    ? null
                    : Crypto.decryptService(rdv.getSyntheseRendezVous());
            if (synth != null && !synth.isBlank()) {
                extrait = synth.length() > 160 ? synth.substring(0, 157) + "…" : synth;
            }
        } catch (Exception ignored) {
            // ignore
        }
        return new AgendaItemDto(
                rdv.getIdRendezVous(),
                rdv.getDateRendeVous(),
                rdv.getPatient().getIdPatient(),
                nom,
                prenom,
                extrait,
                rdv.getMontantCentimes(),
                rdv.getPaye()
        );
    }
}
