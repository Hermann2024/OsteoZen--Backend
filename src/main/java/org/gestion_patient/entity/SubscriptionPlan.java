package org.gestion_patient.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@Entity
@AllArgsConstructor
@NoArgsConstructor
@Table(name = "subscription_plan")
public class SubscriptionPlan {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_plan")
    private int idPlan;

    @Column(name = "code", nullable = false, unique = true, length = 40)
    private String code;

    @Column(name = "nom", nullable = false, length = 80)
    private String nom;

    @Column(name = "description", length = 255)
    private String description;

    @Column(name = "prix_mensuel_centimes", nullable = false)
    private int prixMensuelCentimes;

    @Column(name = "max_patients", nullable = false)
    private int maxPatients;

    @Column(name = "max_praticiens", nullable = false)
    private int maxPraticiens;

    @Column(name = "features_json", length = 1000)
    private String featuresJson;
}
