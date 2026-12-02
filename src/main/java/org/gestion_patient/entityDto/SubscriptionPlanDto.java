package org.gestion_patient.entityDto;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
public class SubscriptionPlanDto {
    private String code;
    private String nom;
    private String description;
    private int prixMensuelCentimes;
    private int maxPatients;
    private int maxPraticiens;
    private String featuresJson;
}
