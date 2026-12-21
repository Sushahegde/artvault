package com.artvault.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import java.util.ArrayList;
import java.util.List;
import java.util.regex.Pattern;

/**
 * Stops the app from starting against a real (non-local) database while it still uses the
 * development defaults from application.yml. Without this, a deploy with a missing environment
 * variable would quietly run with a public admin password and a public JWT signing key.
 */
@Component
public class ProductionSafetyCheck {

    static final String DEV_JWT_SECRET = "dev-only-secret-change-me-0123456789abcdef";
    static final String DEV_ADMIN_PASSWORD = "admin12345";
    private static final Pattern LOCAL_DB = Pattern.compile("^jdbc:postgresql://(localhost|127\\.0\\.0\\.1|\\[::1])[:/].*");

    public ProductionSafetyCheck(AppProperties props, @Value("${spring.datasource.url}") String databaseUrl) {
        List<String> problems = problems(databaseUrl, props.security().jwtSecret(), props.admin().password());
        if (!problems.isEmpty()) {
            throw new IllegalStateException("Refusing to start with development defaults on a non-local database: "
                    + String.join("; ", problems));
        }
    }

    static List<String> problems(String databaseUrl, String jwtSecret, String adminPassword) {
        List<String> problems = new ArrayList<>();
        if (databaseUrl != null && LOCAL_DB.matcher(databaseUrl).matches()) {
            return problems; // local development and CI: defaults are fine
        }
        if (DEV_JWT_SECRET.equals(jwtSecret)) {
            problems.add("set JWT_SECRET");
        }
        if (DEV_ADMIN_PASSWORD.equals(adminPassword)) {
            problems.add("set ADMIN_PASSWORD");
        }
        return problems;
    }
}
