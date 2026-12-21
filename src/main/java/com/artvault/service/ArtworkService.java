package com.artvault.service;

import com.artvault.dto.ArtworkForm;
import com.artvault.dto.ArtworkResponse;
import com.artvault.dto.ArtworkUpdateRequest;
import com.artvault.dto.PageResponse;
import com.artvault.exception.BadRequestException;
import com.artvault.exception.NotFoundException;
import com.artvault.model.Artwork;
import com.artvault.model.Tag;
import com.artvault.repository.ArtworkRepository;
import com.artvault.repository.TagRepository;
import com.artvault.storage.ImageStorage;
import com.artvault.storage.StoredImage;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.util.Arrays;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Locale;
import java.util.Set;
import java.util.stream.Collectors;

@Service
public class ArtworkService {

    private static final Logger log = LoggerFactory.getLogger(ArtworkService.class);
    static final int MAX_TAGS = 10;
    static final int MAX_TAG_LENGTH = 50;

    private final ArtworkRepository artworkRepository;
    private final TagRepository tagRepository;
    private final ImageStorage imageStorage;

    public ArtworkService(ArtworkRepository artworkRepository, TagRepository tagRepository, ImageStorage imageStorage) {
        this.artworkRepository = artworkRepository;
        this.tagRepository = tagRepository;
        this.imageStorage = imageStorage;
    }

    // ---------- public reads ----------

    // readOnly transaction keeps the DB session open while we map entities to DTOs,
    // so the lazily-loaded tags can be read safely.
    @Transactional(readOnly = true)
    public PageResponse<ArtworkResponse> list(String tag, boolean featuredOnly, Pageable pageable) {
        boolean byTag = tag != null && !tag.isBlank();
        Page<Artwork> page;
        if (byTag && featuredOnly) {
            page = artworkRepository.findByTags_NameIgnoreCaseAndFeaturedTrue(tag.trim(), pageable);
        } else if (byTag) {
            page = artworkRepository.findByTags_NameIgnoreCase(tag.trim(), pageable);
        } else if (featuredOnly) {
            page = artworkRepository.findByFeaturedTrue(pageable);
        } else {
            page = artworkRepository.findAll(pageable);
        }
        return PageResponse.from(page.map(ArtworkResponse::from));
    }

    @Transactional(readOnly = true)
    public ArtworkResponse get(Long id) {
        return ArtworkResponse.from(find(id));
    }

    // ---------- admin writes ----------

    @Transactional
    public ArtworkResponse create(ArtworkForm form, MultipartFile image) {
        StoredImage stored = imageStorage.store(image);
        Artwork artwork = new Artwork(form.title().trim(), blankToNull(form.description()),
                blankToNull(form.medium()), stored.url(), Boolean.TRUE.equals(form.featured()));
        artwork.setImagePublicId(stored.publicId());
        artwork.replaceTags(resolveTags(form.tags()));
        return ArtworkResponse.from(artworkRepository.save(artwork));
    }

    @Transactional
    public ArtworkResponse update(Long id, ArtworkUpdateRequest request) {
        Artwork artwork = find(id);
        artwork.setTitle(request.title().trim());
        artwork.setDescription(blankToNull(request.description()));
        artwork.setMedium(blankToNull(request.medium()));
        artwork.setFeatured(request.featured());
        artwork.replaceTags(resolveTags(request.tags()));
        return ArtworkResponse.from(artwork); // changes are saved automatically when the transaction commits
    }

    @Transactional
    public ArtworkResponse replaceImage(Long id, MultipartFile image) {
        Artwork artwork = find(id);
        String oldPublicId = artwork.getImagePublicId();
        StoredImage stored = imageStorage.store(image);
        artwork.setImageUrl(stored.url());
        artwork.setImagePublicId(stored.publicId());
        deleteImageQuietly(oldPublicId);
        return ArtworkResponse.from(artwork);
    }

    @Transactional
    public void delete(Long id) {
        Artwork artwork = find(id);
        artworkRepository.delete(artwork);
        deleteImageQuietly(artwork.getImagePublicId());
    }

    // ---------- helpers ----------

    private Artwork find(Long id) {
        return artworkRepository.findById(id)
                .orElseThrow(() -> new NotFoundException("Artwork " + id + " not found"));
    }

    /** Finds existing tags or creates new ones. "Ink", " ink " and "INK" are all the same tag. */
    private Set<Tag> resolveTags(List<String> rawTags) {
        Set<String> names = normaliseTags(rawTags);
        Set<Tag> tags = new LinkedHashSet<>();
        for (String name : names) {
            tags.add(tagRepository.findByNameIgnoreCase(name).orElseGet(() -> tagRepository.save(new Tag(name))));
        }
        return tags;
    }

    /** Splits comma-separated values, trims, lowercases and removes duplicates/blanks. */
    static Set<String> normaliseTags(List<String> rawTags) {
        if (rawTags == null) {
            return Set.of();
        }
        Set<String> names = rawTags.stream()
                .filter(t -> t != null)
                .flatMap(t -> Arrays.stream(t.split(",")))
                .map(t -> t.trim().toLowerCase(Locale.ROOT))
                .filter(t -> !t.isEmpty())
                .collect(Collectors.toCollection(LinkedHashSet::new));
        if (names.size() > MAX_TAGS) {
            throw new BadRequestException("An artwork can have at most " + MAX_TAGS + " tags");
        }
        names.stream().filter(t -> t.length() > MAX_TAG_LENGTH).findFirst().ifPresent(t -> {
            throw new BadRequestException("Tag '" + t + "' is longer than " + MAX_TAG_LENGTH + " characters");
        });
        return names;
    }

    /** A failed image cleanup shouldn't fail the whole request: log it and move on. */
    private void deleteImageQuietly(String publicId) {
        try {
            imageStorage.delete(publicId);
        } catch (RuntimeException e) {
            log.warn("Could not delete image {}: {}", publicId, e.getMessage());
        }
    }

    private static String blankToNull(String s) {
        return s == null || s.isBlank() ? null : s.trim();
    }
}
