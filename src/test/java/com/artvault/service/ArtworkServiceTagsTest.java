package com.artvault.service;

import com.artvault.exception.BadRequestException;
import org.junit.jupiter.api.Test;

import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.Set;

import static org.junit.jupiter.api.Assertions.*;

class ArtworkServiceTagsTest {

    @Test
    void normalisesCaseWhitespaceDuplicatesAndCommas() {
        Set<String> tags = ArtworkService.normaliseTags(List.of(" Ink ", "portrait, INK", "", "pencil"));
        assertEquals(List.of("ink", "portrait", "pencil"), new ArrayList<>(tags));
    }

    @Test
    void nullMeansNoTags() {
        assertTrue(ArtworkService.normaliseTags(null).isEmpty());
    }

    @Test
    void rejectsTooManyTags() {
        List<String> eleven = new ArrayList<>();
        for (int i = 0; i < 11; i++) {
            eleven.add("tag" + i);
        }
        assertThrows(BadRequestException.class, () -> ArtworkService.normaliseTags(eleven));
    }

    @Test
    void rejectsVeryLongTag() {
        String longTag = String.join("", Collections.nCopies(51, "a"));
        assertThrows(BadRequestException.class, () -> ArtworkService.normaliseTags(List.of(longTag)));
    }
}
