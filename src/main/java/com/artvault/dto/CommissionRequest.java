package com.artvault.dto;

import jakarta.validation.constraints.*;

import java.time.LocalDate;

/** What a visitor fills in on the commission form. */
public record CommissionRequest(
        @NotBlank @Size(max = 100) String clientName,
        @NotBlank @Email @Size(max = 255) String clientEmail,
        @NotBlank @Size(max = 50) String commissionType,
        @NotBlank @Size(min = 20, max = 2000, message = "please describe what you'd like in 20 to 2000 characters")
        String description,
        @Positive(message = "budget must be a positive amount in rupees") Integer budget,
        @FutureOrPresent(message = "deadline can't be in the past") LocalDate deadline,
        @Size(max = 500) @Pattern(regexp = "^https?://.*", message = "must be a link starting with http:// or https://")
        String referenceUrl) {
}
