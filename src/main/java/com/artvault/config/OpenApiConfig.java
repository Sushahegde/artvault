package com.artvault.config;

import io.swagger.v3.oas.annotations.OpenAPIDefinition;
import io.swagger.v3.oas.annotations.enums.SecuritySchemeType;
import io.swagger.v3.oas.annotations.info.Info;
import io.swagger.v3.oas.annotations.security.SecurityScheme;
import org.springframework.context.annotation.Configuration;

/** Swagger UI title, plus the "Authorize" button for pasting the admin JWT. */
@Configuration
@OpenAPIDefinition(info = @Info(
        title = "ArtVault API",
        version = "1.0",
        description = "Portfolio and commissions platform for artists. "
                + "Log in with POST /api/auth/login, then click Authorize and paste the token."))
@SecurityScheme(name = "bearerAuth", type = SecuritySchemeType.HTTP, scheme = "bearer", bearerFormat = "JWT")
public class OpenApiConfig {
}
