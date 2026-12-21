package com.artvault.repository;

import com.artvault.model.Tag;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;
import java.util.Optional;

public interface TagRepository extends JpaRepository<Tag, Long> {

    Optional<Tag> findByNameIgnoreCase(String name);

    /** Names of tags used by at least one artwork, A to Z. Tags left over after deletes or edits are skipped. */
    @Query("select distinct t.name from Artwork a join a.tags t order by t.name")
    List<String> findUsedTagNames();
}
