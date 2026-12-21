package com.artvault.controller;

import com.artvault.dto.ArtworkResponse;
import com.artvault.dto.PageResponse;
import com.artvault.service.ArtworkService;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.web.bind.annotation.*;

/** Public, read-only gallery endpoints. */
@RestController
@RequestMapping("/api/artworks")
public class ArtworkController {

    private final ArtworkService artworkService;

    public ArtworkController(ArtworkService artworkService) {
        this.artworkService = artworkService;
    }

    // Examples:
    //   GET /api/artworks
    //   GET /api/artworks?tag=ink&page=0&size=12
    //   GET /api/artworks?featured=true
    //   GET /api/artworks?sort=title,asc
    @GetMapping
    public PageResponse<ArtworkResponse> list(
            @RequestParam(required = false) String tag,
            @RequestParam(defaultValue = "false") boolean featured,
            @PageableDefault(size = 12, sort = "createdAt", direction = Sort.Direction.DESC) Pageable pageable) {
        return artworkService.list(tag, featured, pageable);
    }

    @GetMapping("/{id}")
    public ArtworkResponse get(@PathVariable Long id) {
        return artworkService.get(id);
    }
}
