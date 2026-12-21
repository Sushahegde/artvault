package com.artvault.service;

import com.artvault.dto.*;
import com.artvault.exception.ConflictException;
import com.artvault.exception.NotFoundException;
import com.artvault.model.Commission;
import com.artvault.model.CommissionStatus;
import com.artvault.repository.CommissionRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Locale;

@Service
public class CommissionService {

    private static final int MAX_CODE_ATTEMPTS = 5;

    private final CommissionRepository commissionRepository;
    private final TrackingCodeGenerator codeGenerator;

    public CommissionService(CommissionRepository commissionRepository, TrackingCodeGenerator codeGenerator) {
        this.commissionRepository = commissionRepository;
        this.codeGenerator = codeGenerator;
    }

    @Transactional
    public CommissionCreatedResponse create(CommissionRequest request) {
        Commission commission = new Commission(
                uniqueTrackingCode(),
                request.clientName().trim(),
                normaliseEmail(request.clientEmail()),
                request.commissionType().trim(),
                request.description().trim(),
                request.budget(),
                request.deadline(),
                blankToNull(request.referenceUrl()));
        Commission saved = commissionRepository.save(commission);
        return new CommissionCreatedResponse(saved.getTrackingCode(), saved.getStatus(), saved.getCreatedAt());
    }

    /**
     * Public lookup. Needs BOTH the code and the email that submitted it.
     * A wrong pair gives the same 404 as an unknown code, so nobody can discover which codes exist.
     */
    @Transactional(readOnly = true)
    public CommissionTrackingResponse track(String code, String email) {
        return commissionRepository.findByTrackingCode(code.trim().toUpperCase(Locale.ROOT))
                .filter(c -> c.getClientEmail().equals(normaliseEmail(email)))
                .map(CommissionTrackingResponse::from)
                .orElseThrow(() -> new NotFoundException("No commission found for that code and email"));
    }

    @Transactional(readOnly = true)
    public PageResponse<CommissionAdminResponse> list(CommissionStatus status, Pageable pageable) {
        Page<Commission> page = status == null
                ? commissionRepository.findAll(pageable)
                : commissionRepository.findByStatus(status, pageable);
        return PageResponse.from(page.map(CommissionAdminResponse::from));
    }

    @Transactional(readOnly = true)
    public CommissionAdminResponse get(Long id) {
        return CommissionAdminResponse.from(find(id));
    }

    @Transactional
    public CommissionAdminResponse updateStatus(Long id, StatusUpdateRequest request) {
        Commission commission = find(id);
        CommissionStatus current = commission.getStatus();
        CommissionStatus next = request.status();
        if (current != next && !current.canMoveTo(next)) {
            throw new ConflictException("Can't move a commission from " + current + " to " + next);
        }
        if (current == next && current.isFinal()) {
            throw new ConflictException("This commission is already " + current + " and can't be changed");
        }
        commission.setStatus(next);
        if (request.quotedPrice() != null) {
            commission.setQuotedPrice(request.quotedPrice());
        }
        if (request.artistNote() != null) {
            commission.setArtistNote(blankToNull(request.artistNote()));
        }
        return CommissionAdminResponse.from(commission);
    }

    private Commission find(Long id) {
        return commissionRepository.findById(id)
                .orElseThrow(() -> new NotFoundException("Commission " + id + " not found"));
    }

    /** Collisions are astronomically rare, but we still check instead of hoping. */
    private String uniqueTrackingCode() {
        for (int i = 0; i < MAX_CODE_ATTEMPTS; i++) {
            String code = codeGenerator.next();
            if (!commissionRepository.existsByTrackingCode(code)) {
                return code;
            }
        }
        throw new IllegalStateException("Could not generate a unique tracking code");
    }

    private static String normaliseEmail(String email) {
        return email.trim().toLowerCase(Locale.ROOT);
    }

    private static String blankToNull(String s) {
        return s == null || s.isBlank() ? null : s.trim();
    }
}
