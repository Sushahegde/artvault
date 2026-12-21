package com.artvault.repository;

import com.artvault.model.Artwork;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ArtworkRepository extends JpaRepository<Artwork, Long> {

    // Spring Data writes the SQL from the method names.
    Page<Artwork> findByTags_NameIgnoreCase(String tagName, Pageable pageable);

    Page<Artwork> findByFeaturedTrue(Pageable pageable);

    Page<Artwork> findByTags_NameIgnoreCaseAndFeaturedTrue(String tagName, Pageable pageable);

    long countByFeaturedTrue();
}
