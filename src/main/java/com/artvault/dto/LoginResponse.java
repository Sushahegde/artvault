package com.artvault.dto;

import java.time.Instant;

/** The frontend stores accessToken and sends it as "Authorization: Bearer <accessToken>". */
public record LoginResponse(String accessToken, String tokenType, Instant expiresAt) {
}
