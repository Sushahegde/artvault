package com.artvault.dto;

import com.artvault.model.CommissionStatus;

import java.time.Instant;

/** Shown on the confirmation screen right after submitting. */
public record CommissionCreatedResponse(String trackingCode, CommissionStatus status, Instant createdAt) {
}
