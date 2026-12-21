package com.artvault.controller;

import com.artvault.dto.CommissionAdminResponse;
import com.artvault.dto.PageResponse;
import com.artvault.dto.StatusUpdateRequest;
import com.artvault.model.CommissionStatus;
import com.artvault.service.CommissionService;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import jakarta.validation.Valid;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.web.bind.annotation.*;

/** Artist-only commission inbox and workflow. */
@RestController
@RequestMapping("/api/admin/commissions")
@SecurityRequirement(name = "bearerAuth")
public class AdminCommissionController {

    private final CommissionService commissionService;

    public AdminCommissionController(CommissionService commissionService) {
        this.commissionService = commissionService;
    }

    // GET /api/admin/commissions?status=REQUESTED
    @GetMapping
    public PageResponse<CommissionAdminResponse> list(
            @RequestParam(required = false) CommissionStatus status,
            @PageableDefault(size = 20, sort = "createdAt", direction = Sort.Direction.DESC) Pageable pageable) {
        return commissionService.list(status, pageable);
    }

    @GetMapping("/{id}")
    public CommissionAdminResponse get(@PathVariable Long id) {
        return commissionService.get(id);
    }

    @PatchMapping("/{id}/status")
    public CommissionAdminResponse updateStatus(@PathVariable Long id, @Valid @RequestBody StatusUpdateRequest request) {
        return commissionService.updateStatus(id, request);
    }
}
