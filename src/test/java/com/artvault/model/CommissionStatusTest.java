package com.artvault.model;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.EnumSource;

import static com.artvault.model.CommissionStatus.*;
import static org.junit.jupiter.api.Assertions.*;

class CommissionStatusTest {

    @Test
    void happyPathMovesForwardOneStepAtATime() {
        assertTrue(REQUESTED.canMoveTo(ACCEPTED));
        assertTrue(ACCEPTED.canMoveTo(IN_PROGRESS));
        assertTrue(IN_PROGRESS.canMoveTo(COMPLETED));
        assertTrue(COMPLETED.canMoveTo(DELIVERED));
    }

    @Test
    void canDeclineBeforeWorkStarts() {
        assertTrue(REQUESTED.canMoveTo(DECLINED));
        assertTrue(ACCEPTED.canMoveTo(DECLINED));
        assertFalse(IN_PROGRESS.canMoveTo(DECLINED));
    }

    @Test
    void cannotSkipStepsOrGoBackwards() {
        assertFalse(REQUESTED.canMoveTo(DELIVERED));
        assertFalse(REQUESTED.canMoveTo(IN_PROGRESS));
        assertFalse(COMPLETED.canMoveTo(IN_PROGRESS));
        assertFalse(ACCEPTED.canMoveTo(REQUESTED));
    }

    @ParameterizedTest
    @EnumSource(CommissionStatus.class)
    void finalStatusesCannotMoveAnywhere(CommissionStatus next) {
        assertFalse(DELIVERED.canMoveTo(next));
        assertFalse(DECLINED.canMoveTo(next));
    }

    @Test
    void onlyDeliveredAndDeclinedAreFinal() {
        assertTrue(DELIVERED.isFinal());
        assertTrue(DECLINED.isFinal());
        assertFalse(IN_PROGRESS.isFinal());
    }
}
