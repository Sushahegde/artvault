package com.artvault;

import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;

/**
 * Starts the whole app against a real PostgreSQL: checks that all beans wire up,
 * Flyway migrations run, and every JPA entity matches its table (ddl-auto: validate).
 * Locally: run `docker compose up -d` first. In CI: GitHub Actions provides Postgres.
 */
@SpringBootTest
class ArtvaultApplicationTests {

	@Test
	void contextLoads() {
	}

}
