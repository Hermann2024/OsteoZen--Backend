package org.gestion_patient.entityDto;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
public class SignupRequest {
    private String nomCabinet;
    private String nom;
    private String prenom;
    private String email;
    private String tel;
    private String password;
    private String nomVille;
    private String codePostal;
    private String numAdeli;
    private String planCode;
}
