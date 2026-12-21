package com.artvault.controller;

import com.artvault.dto.AdminStatsResponse;
import com.artvault.model.CommissionStatus;
import com.artvault.repository.ArtworkRepository;
import com.artvault.repository.CommissionRepository;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.EnumMap;
import java.util.Map;

/** Counts for the admin dashboard. */
@RestController
@RequestMapping("/api/admin/stats")
@SecurityRequirement(name = "bearerAuth")
public class AdminStatsController {

    private final ArtworkRepository artworkRepository;
    private final CommissionRepository commissionRepository;

    public AdminStatsController(ArtworkRepository artworkRepository, CommissionRepository commissionRepository) {
        this.artworkRepository = artworkRepository;
        this.commissionRepository = commissionRepository;
    }

    @GetMapping
    @Transactional(readOnly = true)
    public AdminStatsResponse stats() {
        Map<CommissionStatus, Long> byStatus = new EnumMap<>(CommissionStatus.class);
        for (CommissionStatus status : CommissionStatus.values()) {
            byStatus.put(status, commissionRepository.countByStatus(status));
        }
        return new AdminStatsResponse(artworkRepository.count(), artworkRepository.countByFeaturedTrue(),
                commissionRepository.count(), byStatus);
    }
}
