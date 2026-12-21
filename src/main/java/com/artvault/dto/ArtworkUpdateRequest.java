package com.artvault.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.util.List;

/** JSON body for editing an artwork's details (the image is replaced separately). */
public record ArtworkUpdateRequest(
        @NotBlank @Size(max = 150) String title,
        @Size(max = 2000) String description,
        @Size(max = 50) String medium,
        boolean featured,
        List<String> tags) {
}
