package com.artvault.dto;

import com.artvault.model.CommissionStatus;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PositiveOrZero;
import jakarta.validation.constraints.Size;

/** Admin moves a commission forward, optionally with a price quote and a note the client will see. */
public record StatusUpdateRequest(
        @NotNull CommissionStatus status,
        @PositiveOrZero Integer quotedPrice,
        @Size(max = 1000) String artistNote) {
}
