package com.artvault.dto;

import com.artvault.model.Commission;
import com.artvault.model.CommissionStatus;

import java.time.Instant;
import java.time.LocalDate;

/** Full commission details for the artist's admin panel. */
public record CommissionAdminResponse(
        Long id,
        String trackingCode,
        String clientName,
        String clientEmail,
        String commissionType,
        String description,
        Integer budget,
        LocalDate deadline,
        String referenceUrl,
        CommissionStatus status,
        Integer quotedPrice,
        String artistNote,
        Instant createdAt,
        Instant updatedAt) {

    public static CommissionAdminResponse from(Commission c) {
        return new CommissionAdminResponse(c.getId(), c.getTrackingCode(), c.getClientName(), c.getClientEmail(),
                c.getCommissionType(), c.getDescription(), c.getBudget(), c.getDeadline(), c.getReferenceUrl(),
                c.getStatus(), c.getQuotedPrice(), c.getArtistNote(), c.getCreatedAt(), c.getUpdatedAt());
    }
}
