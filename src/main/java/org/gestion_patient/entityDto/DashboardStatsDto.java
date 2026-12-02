package org.gestion_patient.entityDto;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.util.List;

@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
public class DashboardStatsDto {
    private long totalPatients;
    private long consultationsMois;
    private long consultationsSemaine;
    private long honorairesMoisCentimes;
    private long honorairesImpayesCentimes;
    private List<AgendaItemDto> prochainsRendezVous;
}
