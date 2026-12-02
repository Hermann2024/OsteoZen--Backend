package org.gestion_patient.security;

import jakarta.annotation.PostConstruct;
import lombok.Getter;
import org.gestion_patient.crypto.Crypto;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

@Getter
@Component
public class AppSecrets {

    @Value("${app.crypto.key}")
    private String cryptoKey;

    @Value("${app.crypto.iv}")
    private String cryptoIv;

    @Value("${app.jwt.secret}")
    private String jwtSecret;

    private static String jwtSecretStatic;

    @PostConstruct
    public void init() {
        Crypto.init(cryptoKey, cryptoIv);
        jwtSecretStatic = jwtSecret;
    }

    public static String jwtSecret() {
        if (jwtSecretStatic == null || jwtSecretStatic.isBlank()) {
            return System.getenv().getOrDefault(
                    "APP_JWT_SECRET",
                    "OsteoZenJwtSecret_ChangeMe_32b_Min!"
            );
        }
        return jwtSecretStatic;
    }
}
