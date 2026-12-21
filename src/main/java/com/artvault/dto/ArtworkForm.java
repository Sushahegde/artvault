package com.artvault.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.util.List;

/**
 * Text fields sent alongside the image when uploading (multipart/form-data).
 * Tags can be sent as repeated fields (tags=ink&tags=portrait) or comma-separated ("ink, portrait").
 */
public record ArtworkForm(
        @NotBlank @Size(max = 150) String title,
        @Size(max = 2000) String description,
        @Size(max = 50) String medium,
        Boolean featured,
        List<String> tags) {
}
