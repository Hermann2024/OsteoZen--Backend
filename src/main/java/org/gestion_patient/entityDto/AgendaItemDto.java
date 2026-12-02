package org.gestion_patient.entityDto;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
public class AgendaItemDto {
    private int idRendezVous;
    private String dateRendeVous;
    private int idPatient;
    private String nomPatient;
    private String prenomPatient;
    private String syntheseExtrait;
    private Integer montantCentimes;
    private Boolean paye;
}
