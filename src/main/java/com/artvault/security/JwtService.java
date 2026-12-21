package com.artvault.security;

import com.artvault.config.AppProperties;
import com.artvault.model.User;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.JwsHeader;
import org.springframework.security.oauth2.jwt.JwtClaimsSet;
import org.springframework.security.oauth2.jwt.JwtEncoder;
import org.springframework.security.oauth2.jwt.JwtEncoderParameters;
import org.springframework.stereotype.Service;

import java.time.Duration;
import java.time.Instant;

/** Creates signed JWTs after a successful login. */
@Service
public class JwtService {

    public record IssuedToken(String value, Instant expiresAt) {}

    private final JwtEncoder jwtEncoder;
    private final Duration expiry;

    public JwtService(JwtEncoder jwtEncoder, AppProperties props) {
        this.jwtEncoder = jwtEncoder;
        this.expiry = Duration.ofHours(props.security().jwtExpiryHours());
    }

    public IssuedToken issue(User user) {
        Instant now = Instant.now();
        Instant expiresAt = now.plus(expiry);
        JwtClaimsSet claims = JwtClaimsSet.builder()
                .issuer("artvault")
                .subject(user.getEmail())
                .issuedAt(now)
                .expiresAt(expiresAt)
                .claim("scope", user.getRole())   // becomes authority SCOPE_ADMIN
                .build();
        JwsHeader header = JwsHeader.with(MacAlgorithm.HS256).build();
        String token = jwtEncoder.encode(JwtEncoderParameters.from(header, claims)).getTokenValue();
        return new IssuedToken(token, expiresAt);
    }
}
