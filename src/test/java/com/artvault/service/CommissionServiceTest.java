package com.artvault.service;

import com.artvault.dto.CommissionAdminResponse;
import com.artvault.dto.CommissionCreatedResponse;
import com.artvault.dto.CommissionRequest;
import com.artvault.dto.StatusUpdateRequest;
import com.artvault.exception.ConflictException;
import com.artvault.exception.NotFoundException;
import com.artvault.model.Commission;
import com.artvault.model.CommissionStatus;
import com.artvault.repository.CommissionRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

/** Unit tests: the repository and code generator are mocks, so no database is needed. */
class CommissionServiceTest {

    private CommissionRepository repository;
    private TrackingCodeGenerator codeGenerator;
    private CommissionService service;

    @BeforeEach
    void setUp() {
        repository = mock(CommissionRepository.class);
        codeGenerator = mock(TrackingCodeGenerator.class);
        service = new CommissionService(repository, codeGenerator);
    }

    @Test
    void createAssignsTrackingCodeAndNormalisesEmail() {
        when(codeGenerator.next()).thenReturn("AV-ABC234");
        when(repository.existsByTrackingCode("AV-ABC234")).thenReturn(false);
        when(repository.save(any(Commission.class))).thenAnswer(inv -> inv.getArgument(0));

        CommissionCreatedResponse response = service.create(new CommissionRequest(
                "Asha", "  Asha@Example.COM ", "portrait",
                "A pencil portrait of my grandmother from a photo", 2500, null, null));

        assertEquals("AV-ABC234", response.trackingCode());
        assertEquals(CommissionStatus.REQUESTED, response.status());
        verify(repository).save(argThat((Commission c) -> c.getClientEmail().equals("asha@example.com")));
    }

    @Test
    void createRetriesWhenCodeAlreadyExists() {
        when(codeGenerator.next()).thenReturn("AV-TAKEN2", "AV-FREE23");
        when(repository.existsByTrackingCode("AV-TAKEN2")).thenReturn(true);
        when(repository.existsByTrackingCode("AV-FREE23")).thenReturn(false);
        when(repository.save(any(Commission.class))).thenAnswer(inv -> inv.getArgument(0));

        CommissionCreatedResponse response = service.create(new CommissionRequest(
                "Ravi", "ravi@example.com", "pet", "Ink drawing of my dog Bruno sitting", null, null, null));

        assertEquals("AV-FREE23", response.trackingCode());
    }

    @Test
    void trackRequiresMatchingEmail() {
        Commission commission = commission(CommissionStatus.ACCEPTED);
        when(repository.findByTrackingCode("AV-ABC234")).thenReturn(Optional.of(commission));

        assertEquals(CommissionStatus.ACCEPTED, service.track(" av-abc234 ", "ASHA@example.com").status());
        assertThrows(NotFoundException.class, () -> service.track("AV-ABC234", "someone-else@example.com"));
    }

    @Test
    void updateStatusAppliesValidMoveWithPriceAndNote() {
        Commission commission = commission(CommissionStatus.REQUESTED);
        when(repository.findById(1L)).thenReturn(Optional.of(commission));

        CommissionAdminResponse response = service.updateStatus(1L,
                new StatusUpdateRequest(CommissionStatus.ACCEPTED, 3000, "Happy to do this!"));

        assertEquals(CommissionStatus.ACCEPTED, response.status());
        assertEquals(3000, response.quotedPrice());
        assertEquals("Happy to do this!", response.artistNote());
    }

    @Test
    void updateStatusRejectsSkippingSteps() {
        Commission commission = commission(CommissionStatus.REQUESTED);
        when(repository.findById(1L)).thenReturn(Optional.of(commission));

        assertThrows(ConflictException.class, () -> service.updateStatus(1L,
                new StatusUpdateRequest(CommissionStatus.DELIVERED, null, null)));
        assertEquals(CommissionStatus.REQUESTED, commission.getStatus());
    }

    @Test
    void finalCommissionCannotBeEdited() {
        Commission commission = commission(CommissionStatus.DELIVERED);
        when(repository.findById(1L)).thenReturn(Optional.of(commission));

        assertThrows(ConflictException.class, () -> service.updateStatus(1L,
                new StatusUpdateRequest(CommissionStatus.DELIVERED, null, "late note")));
    }

    private static Commission commission(CommissionStatus status) {
        Commission c = new Commission("AV-ABC234", "Asha", "asha@example.com", "portrait",
                "A pencil portrait of my grandmother", 2500, null, null);
        c.setStatus(status);
        return c;
    }
}
