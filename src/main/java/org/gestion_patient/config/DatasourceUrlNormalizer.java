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
            String withoutScheme = raw.replaceFirst("^postgres(?:ql)?://", "");
            String user = null;
            String password = null;
            String hostPortDb = withoutScheme;

            int at = withoutScheme.lastIndexOf('@');
            if (at >= 0) {
                String userInfo = withoutScheme.substring(0, at);
                hostPortDb = withoutScheme.substring(at + 1);
                int colon = userInfo.indexOf(':');
                if (colon >= 0) {
                    user = decode(userInfo.substring(0, colon));
                    password = decode(userInfo.substring(colon + 1));
                } else {
                    user = decode(userInfo);
                }
            }

            String query = "sslmode=require";
            int q = hostPortDb.indexOf('?');
            if (q >= 0) {
                String existing = hostPortDb.substring(q + 1);
                hostPortDb = hostPortDb.substring(0, q);
                query = existing.contains("sslmode=") ? existing : existing + "&sslmode=require";
            }

            String host = hostPortDb;
            String path = "/";
            int slash = hostPortDb.indexOf('/');
            if (slash >= 0) {
                host = hostPortDb.substring(0, slash);
                path = hostPortDb.substring(slash);
            }

            if (!host.contains(":")) {
                host = host + ":5432";
            }

            String jdbc = "jdbc:postgresql://" + host + path + "?" + query;

            Map<String, Object> props = new HashMap<>();
            props.put("spring.datasource.url", jdbc);
            props.put("DB_URL", jdbc);
            if (user != null) {
                props.put("spring.datasource.username", user);
                props.put("DB_USERNAME", user);
            }
            if (password != null) {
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
