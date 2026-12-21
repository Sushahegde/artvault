package com.artvault.dto;

import com.artvault.model.Artwork;
import com.artvault.model.Tag;

import java.time.Instant;
import java.util.List;

/**
 * What the API sends to the frontend. We never return JPA entities directly:
 * a DTO controls exactly which fields are public and avoids lazy-loading errors.
 */
public record ArtworkResponse(
        Long id,
        String title,
        String description,
        String medium,
        String imageUrl,
        boolean featured,
        Instant createdAt,
        List<String> tags) {

    public static ArtworkResponse from(Artwork a) {
        return new ArtworkResponse(
                a.getId(),
                a.getTitle(),
                a.getDescription(),
                a.getMedium(),
                a.getImageUrl(),
                a.isFeatured(),
                a.getCreatedAt(),
                a.getTags().stream().map(Tag::getName).sorted().toList());
    }
}
