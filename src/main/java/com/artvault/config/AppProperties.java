package com.artvault.config;

import org.springframework.boot.context.properties.ConfigurationProperties;

import java.util.List;

/**
 * Type-safe access to the "artvault:" section of application.yml.
 * Spring binds kebab-case keys (jwt-secret) to camelCase fields (jwtSecret).
 */
@ConfigurationProperties(prefix = "artvault")
public record AppProperties(Security security, Admin admin, Cors cors, Storage storage) {

    public record Security(String jwtSecret, int jwtExpiryHours) {}

    public record Admin(String email, String password) {}

    public record Cors(List<String> allowedOrigins) {}

    public record Storage(String provider, Local local, Cloudinary cloudinary) {

        public record Local(String directory, String publicBaseUrl) {}

        public record Cloudinary(String cloudName, String apiKey, String apiSecret, String folder) {}
    }
}
