package com.artvault.controller;

import com.artvault.dto.ArtworkForm;
import com.artvault.dto.ArtworkResponse;
import com.artvault.dto.ArtworkUpdateRequest;
import com.artvault.service.ArtworkService;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

/** Artist-only artwork management. Requires a Bearer JWT (see SecurityConfig). */
@RestController
@RequestMapping("/api/admin/artworks")
@SecurityRequirement(name = "bearerAuth")
public class AdminArtworkController {

    private final ArtworkService artworkService;

    public AdminArtworkController(ArtworkService artworkService) {
        this.artworkService = artworkService;
    }

    /** Upload a new artwork: multipart form with an "image" file plus title, medium, tags... */
    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @ResponseStatus(HttpStatus.CREATED)
    public ArtworkResponse create(@RequestPart("image") MultipartFile image, @Valid @ModelAttribute ArtworkForm form) {
        return artworkService.create(form, image);
    }

    @PutMapping("/{id}")
    public ArtworkResponse update(@PathVariable Long id, @Valid @RequestBody ArtworkUpdateRequest request) {
        return artworkService.update(id, request);
    }

    @PostMapping(value = "/{id}/image", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ArtworkResponse replaceImage(@PathVariable Long id, @RequestPart("image") MultipartFile image) {
        return artworkService.replaceImage(id, image);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) {
        artworkService.delete(id);
    }
}
