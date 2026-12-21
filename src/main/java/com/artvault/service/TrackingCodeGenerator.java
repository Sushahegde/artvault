package com.artvault.service;

import org.springframework.stereotype.Component;

import java.security.SecureRandom;

/**
 * Makes public codes like "AV-7K2Q9X".
 * No 0/O or 1/I/L, so clients can't misread them. 31^6 ≈ 887 million combinations,
 * and SecureRandom makes them unguessable.
 */
@Component
public class TrackingCodeGenerator {

    static final String PREFIX = "AV-";
    static final String ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
    static final int LENGTH = 6;

    private final SecureRandom random = new SecureRandom();

    public String next() {
        StringBuilder code = new StringBuilder(PREFIX);
        for (int i = 0; i < LENGTH; i++) {
            code.append(ALPHABET.charAt(random.nextInt(ALPHABET.length())));
        }
        return code.toString();
    }
}
