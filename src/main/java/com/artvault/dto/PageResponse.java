package com.artvault.dto;

import org.springframework.data.domain.Page;

import java.util.List;

/** A small, stable JSON shape for paginated lists (better than serializing Spring's Page directly). */
public record PageResponse<T>(
        List<T> items,
        int page,
        int size,
        long totalItems,
        int totalPages) {

    public static <T> PageResponse<T> from(Page<T> page) {
        return new PageResponse<>(
                page.getContent(),
                page.getNumber(),
                page.getSize(),
                page.getTotalElements(),
                page.getTotalPages());
    }
}
