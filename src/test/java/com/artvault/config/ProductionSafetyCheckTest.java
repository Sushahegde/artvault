package com.artvault.config;

import org.junit.jupiter.api.Test;

import static com.artvault.config.ProductionSafetyCheck.DEV_ADMIN_PASSWORD;
import static com.artvault.config.ProductionSafetyCheck.DEV_JWT_SECRET;
import static com.artvault.config.ProductionSafetyCheck.problems;
import static org.assertj.core.api.Assertions.assertThat;

class ProductionSafetyCheckTest {

    private static final String REMOTE_DB = "jdbc:postgresql://ep-example.neon.tech/artvault?sslmode=require";

    @Test
    void localDatabaseAllowsDevDefaults() {
        assertThat(problems("jdbc:postgresql://localhost:5433/artvault", DEV_JWT_SECRET, DEV_ADMIN_PASSWORD)).isEmpty();
        assertThat(problems("jdbc:postgresql://127.0.0.1:5432/artvault", DEV_JWT_SECRET, DEV_ADMIN_PASSWORD)).isEmpty();
    }

    @Test
    void remoteDatabaseRejectsDevDefaults() {
        assertThat(problems(REMOTE_DB, DEV_JWT_SECRET, DEV_ADMIN_PASSWORD))
                .containsExactly("set JWT_SECRET", "set ADMIN_PASSWORD");
    }

    @Test
    void remoteDatabaseAcceptsRealValues() {
        assertThat(problems(REMOTE_DB, "a-real-secret-that-is-long-enough-1234567890", "a-strong-password")).isEmpty();
    }

    @Test
    void hostThatOnlyStartsWithLocalhostIsNotLocal() {
        assertThat(problems("jdbc:postgresql://localhost.evil.example/artvault", DEV_JWT_SECRET, "x")).hasSize(1);
    }
}
