package com.artvault.dto;

import com.artvault.model.Commission;
import com.artvault.model.CommissionStatus;

import java.time.Instant;

/** What a client sees on the public tracking page. No other clients' data, no internal ids. */
public record CommissionTrackingResponse(
        String trackingCode,
        String commissionType,
        CommissionStatus status,
        Integer quotedPrice,
        String artistNote,
        Instant createdAt,
        Instant updatedAt) {

    public static CommissionTrackingResponse from(Commission c) {
        return new CommissionTrackingResponse(c.getTrackingCode(), c.getCommissionType(), c.getStatus(),
                c.getQuotedPrice(), c.getArtistNote(), c.getCreatedAt(), c.getUpdatedAt());
    }
}
