package com.artvault.dto;

import com.artvault.model.CommissionStatus;

import java.util.Map;

/** Numbers for the admin dashboard cards. */
public record AdminStatsResponse(long artworks, long featuredArtworks, long commissions,
                                 Map<CommissionStatus, Long> commissionsByStatus) {
}
