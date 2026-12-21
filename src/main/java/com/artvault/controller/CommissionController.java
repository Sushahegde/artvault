package com.artvault.controller;

import com.artvault.dto.CommissionCreatedResponse;
import com.artvault.dto.CommissionRequest;
import com.artvault.dto.CommissionTrackingResponse;
import com.artvault.service.CommissionService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

/** Public: submit a commission request and track it. */
@RestController
@RequestMapping("/api/commissions")
public class CommissionController {

    private final CommissionService commissionService;

    public CommissionController(CommissionService commissionService) {
        this.commissionService = commissionService;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public CommissionCreatedResponse create(@Valid @RequestBody CommissionRequest request) {
        return commissionService.create(request);
    }

    // GET /api/commissions/track?code=AV-7K2Q9X&email=client@example.com
    @GetMapping("/track")
    public CommissionTrackingResponse track(@RequestParam String code, @RequestParam String email) {
        return commissionService.track(code, email);
    }
}
