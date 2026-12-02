package org.gestion_patient.config;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.env.EnvironmentPostProcessor;
import org.springframework.core.env.ConfigurableEnvironment;
import org.springframework.core.env.MapPropertySource;

import java.net.URI;
import java.util.HashMap;
import java.util.Map;

/**
 * Convertit une URL Render/Neon (postgres://...) en JDBC Spring (jdbc:postgresql://...).
 */
public class DatasourceUrlNormalizer implements EnvironmentPostProcessor {

    @Override
    public void postProcessEnvironment(ConfigurableEnvironment environment, SpringApplication application) {
        String raw = firstNonBlank(
                environment.getProperty("DB_URL"),
                environment.getProperty("DATABASE_URL"),
                environment.getProperty("spring.datasource.url")
        );
        if (raw == null || raw.startsWith("jdbc:")) {
            return;
        }
        if (!raw.startsWith("postgres://") && !raw.startsWith("postgresql://")) {
            return;
        }
        try {
            URI uri = URI.create(raw.replace("postgres://", "postgresql://"));
            String userInfo = uri.getUserInfo();
            String user = null;
            String password = null;
            if (userInfo != null) {
                String[] parts = userInfo.split(":", 2);
                user = parts[0];
                if (parts.length > 1) {
                    password = parts[1];
                }
            }
            String host = uri.getHost();
            int port = uri.getPort() > 0 ? uri.getPort() : 5432;
            String path = uri.getPath() != null ? uri.getPath() : "";
            String query = uri.getQuery();
            if (query == null || query.isBlank()) {
                query = "sslmode=require";
            } else if (!query.contains("sslmode=")) {
                query = query + "&sslmode=require";
            }
            String jdbc = "jdbc:postgresql://" + host + ":" + port + path + "?" + query;

            Map<String, Object> props = new HashMap<>();
            props.put("spring.datasource.url", jdbc);
            props.put("DB_URL", jdbc);
            if (user != null && environment.getProperty("DB_USERNAME") == null
                    && environment.getProperty("spring.datasource.username") == null) {
                props.put("spring.datasource.username", user);
                props.put("DB_USERNAME", user);
            }
            if (password != null && environment.getProperty("DB_PASSWORD") == null
                    && environment.getProperty("spring.datasource.password") == null) {
                props.put("spring.datasource.password", password);
                props.put("DB_PASSWORD", password);
            }
            environment.getPropertySources().addFirst(new MapPropertySource("normalizedDatasource", props));
        } catch (Exception ignored) {
            // laisse Spring échouer avec l'URL d'origine si parsing impossible
        }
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
