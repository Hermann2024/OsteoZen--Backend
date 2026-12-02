package org.gestion_patient.entityDto;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
public class OrganisationDto {
    private int idOrganisation;
    private String nom;
    private String slug;
    private String planCode;
    private String planNom;
    private String subscriptionStatus;
    private int maxPatients;
    private int maxPraticiens;
    private long patientsCount;
    private long praticiensCount;
    private String stripeCustomerId;
    private boolean stripeLinked;
}
