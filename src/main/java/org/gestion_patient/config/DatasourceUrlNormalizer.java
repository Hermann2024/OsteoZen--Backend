package org.gestion_patient.config;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.env.EnvironmentPostProcessor;
import org.springframework.core.env.ConfigurableEnvironment;
import org.springframework.core.env.MapPropertySource;

import java.net.URLDecoder;
import java.nio.charset.StandardCharsets;
import java.util.HashMap;
import java.util.Map;

/**
 * Convertit une URL Render/Neon (postgres://user:pass@host/db) en JDBC
 * jdbc:postgresql://host/db (credentials séparés — requis par le driver PG).
 */
public class DatasourceUrlNormalizer implements EnvironmentPostProcessor {

    @Override
    public void postProcessEnvironment(ConfigurableEnvironment environment, SpringApplication application) {
        String raw = firstNonBlank(
                environment.getProperty("SPRING_DATASOURCE_URL"),
                environment.getProperty("DB_URL"),
                environment.getProperty("DATABASE_URL"),
                environment.getProperty("spring.datasource.url")
        );
        if (raw == null || raw.isBlank()) {
            return;
        }

        try {
            String working = raw.trim();
            String user = environment.getProperty("DB_USERNAME");
            String password = environment.getProperty("DB_PASSWORD");

            if (working.startsWith("postgres://") || working.startsWith("postgresql://")) {
                working = working.replaceFirst("^postgres(?:ql)?://", "");
                int at = working.lastIndexOf('@');
                if (at >= 0) {
                    String userInfo = working.substring(0, at);
                    working = working.substring(at + 1);
                    int colon = userInfo.indexOf(':');
                    if (user == null || user.isBlank()) {
                        user = colon >= 0 ? decode(userInfo.substring(0, colon)) : decode(userInfo);
                    }
                    if ((password == null || password.isBlank()) && colon >= 0) {
                        password = decode(userInfo.substring(colon + 1));
                    }
                }
                working = "jdbc:postgresql://" + working;
            } else if (working.startsWith("jdbc:postgresql://") && working.contains("@")) {
                String rest = working.substring("jdbc:postgresql://".length());
                int at = rest.lastIndexOf('@');
                if (at >= 0) {
                    String userInfo = rest.substring(0, at);
                    String hostPart = rest.substring(at + 1);
                    int colon = userInfo.indexOf(':');
                    if (user == null || user.isBlank()) {
                        user = colon >= 0 ? decode(userInfo.substring(0, colon)) : decode(userInfo);
                    }
                    if ((password == null || password.isBlank()) && colon >= 0) {
                        password = decode(userInfo.substring(colon + 1));
                    }
                    working = "jdbc:postgresql://" + hostPart;
                }
            }

            if (!working.startsWith("jdbc:")) {
                return;
            }

            if (!working.contains("sslmode=")) {
                working = working.contains("?") ? working + "&sslmode=require" : working + "?sslmode=require";
            }

            Map<String, Object> props = new HashMap<>();
            props.put("spring.datasource.url", working);
            props.put("DB_URL", working);
            props.put("SPRING_DATASOURCE_URL", working);
            if (user != null && !user.isBlank()) {
                props.put("spring.datasource.username", user);
                props.put("DB_USERNAME", user);
            }
            if (password != null && !password.isBlank()) {
                props.put("spring.datasource.password", password);
                props.put("DB_PASSWORD", password);
            }
            environment.getPropertySources().addFirst(new MapPropertySource("normalizedDatasource", props));
        } catch (Exception e) {
            System.err.println("DatasourceUrlNormalizer failed: " + e.getMessage());
        }
    }

    private static String decode(String value) {
        return URLDecoder.decode(value, StandardCharsets.UTF_8);
    }

    private static String firstNonBlank(String... values) {
        for (String value : values) {
            if (value != null && !value.isBlank()) {
                return value.trim();
            }
        }
        return null;
    }
}
