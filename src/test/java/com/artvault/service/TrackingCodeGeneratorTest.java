package com.artvault.service;

import org.junit.jupiter.api.Test;

import java.util.HashSet;
import java.util.Set;

import static org.junit.jupiter.api.Assertions.*;

class TrackingCodeGeneratorTest {

    private final TrackingCodeGenerator generator = new TrackingCodeGenerator();

    @Test
    void codeHasPrefixAndSixReadableCharacters() {
        String code = generator.next();
        assertTrue(code.matches("AV-[ABCDEFGHJKMNPQRSTUVWXYZ23456789]{6}"), code);
    }

    @Test
    void codesAreEffectivelyUnique() {
        Set<String> codes = new HashSet<>();
        for (int i = 0; i < 1000; i++) {
            codes.add(generator.next());
        }
        assertTrue(codes.size() > 995, "too many duplicates: " + (1000 - codes.size()));
    }
}
