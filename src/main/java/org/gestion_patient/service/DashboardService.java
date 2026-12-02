package org.gestion_patient.service;

import lombok.AllArgsConstructor;
import org.gestion_patient.crypto.Crypto;
import org.gestion_patient.entity.Rendezvous;
import org.gestion_patient.entityDto.AgendaItemDto;
import org.gestion_patient.entityDto.DashboardStatsDto;
import org.gestion_patient.repository.PatientRepository;
import org.gestion_patient.repository.RendezvousRepository;
import org.gestion_patient.security.SecurityUtils;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.time.format.DateTimeParseException;
import java.time.temporal.TemporalAdjusters;
import java.util.ArrayList;
import java.util.List;

@Service
@AllArgsConstructor
public class DashboardService {

    private static final DateTimeFormatter DATE_FMT = DateTimeFormatter.ofPattern("dd/MM/yyyy");

    private final PatientRepository patientRepository;
    private final RendezvousRepository rendezvousRepository;

    @Transactional(readOnly = true)
    public DashboardStatsDto getStats() {
        int userId = SecurityUtils.currentUserId();
        List<Rendezvous> all = rendezvousRepository.findByPatient_AppUser_IdAppUser(userId);

        LocalDate today = LocalDate.now();
        LocalDate startMonth = today.with(TemporalAdjusters.firstDayOfMonth());
        LocalDate endMonth = today.with(TemporalAdjusters.lastDayOfMonth());
        LocalDate startWeek = today.minusDays(today.getDayOfWeek().getValue() - 1L);
        LocalDate endWeek = startWeek.plusDays(6);

        long consultationsMois = 0;
        long consultationsSemaine = 0;
        long honorairesMois = 0;
        long honorairesImpayes = 0;
        List<AgendaItemDto> upcoming = new ArrayList<>();

        for (Rendezvous rdv : all) {
            LocalDate date = parseDate(rdv.getDateRendeVous());
            Integer montant = rdv.getMontantCentimes();
            boolean paye = Boolean.TRUE.equals(rdv.getPaye());

            if (date != null) {
                if (!date.isBefore(startMonth) && !date.isAfter(endMonth)) {
                    consultationsMois++;
                    if (montant != null && paye) {
                        honorairesMois += montant;
                    }
                }
                if (!date.isBefore(startWeek) && !date.isAfter(endWeek)) {
                    consultationsSemaine++;
                }
                if (!date.isBefore(today)) {
                    upcoming.add(toAgendaItem(rdv, date));
                }
            }

            if (montant != null && !paye) {
                honorairesImpayes += montant;
            }
        }

        upcoming.sort((a, b) -> {
            LocalDate da = parseDate(a.getDateRendeVous());
            LocalDate db = parseDate(b.getDateRendeVous());
            if (da == null && db == null) return 0;
            if (da == null) return 1;
            if (db == null) return -1;
            return da.compareTo(db);
        });

        if (upcoming.size() > 8) {
            upcoming = upcoming.subList(0, 8);
        }

        return new DashboardStatsDto(
                patientRepository.countByAppUserIdAppUser(userId),
                consultationsMois,
                consultationsSemaine,
                honorairesMois,
                honorairesImpayes,
                upcoming
        );
    }

    private AgendaItemDto toAgendaItem(Rendezvous rdv, LocalDate ignored) {
        String nom = "";
        String prenom = "";
        try {
            if (rdv.getPatient() != null && rdv.getPatient().getIdentite() != null) {
                nom = Crypto.decryptService(rdv.getPatient().getIdentite().getNom());
                prenom = Crypto.decryptService(rdv.getPatient().getIdentite().getPrenom());
            }
        } catch (Exception ignoredEx) {
            // keep empty names
        }
        String extrait = null;
        try {
            String synth = rdv.getSyntheseRendezVous() == null
                    ? null
                    : Crypto.decryptService(rdv.getSyntheseRendezVous());
            if (synth != null && !synth.isBlank()) {
                extrait = synth.length() > 120 ? synth.substring(0, 117) + "…" : synth;
            }
        } catch (Exception ignoredEx) {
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

    static LocalDate parseDate(String raw) {
        if (raw == null || raw.isBlank()) {
            return null;
        }
        try {
            return LocalDate.parse(raw.trim(), DATE_FMT);
        } catch (DateTimeParseException e) {
            try {
                return LocalDate.parse(raw.trim());
            } catch (DateTimeParseException e2) {
                return null;
            }
        }
    }
}
