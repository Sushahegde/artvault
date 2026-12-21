package com.artvault.model;

/**
 * The commission workflow:
 *
 * REQUESTED ─► ACCEPTED ─► IN_PROGRESS ─► COMPLETED ─► DELIVERED
 *     │            │
 *     └─► DECLINED ◄┘
 *
 * The rules live here, in one place, so they can't be bypassed and are easy to unit test.
 */
public enum CommissionStatus {
    REQUESTED,
    ACCEPTED,
    IN_PROGRESS,
    COMPLETED,
    DELIVERED,
    DECLINED;

    public boolean canMoveTo(CommissionStatus next) {
        return switch (this) {
            case REQUESTED -> next == ACCEPTED || next == DECLINED;
            case ACCEPTED -> next == IN_PROGRESS || next == DECLINED;
            case IN_PROGRESS -> next == COMPLETED;
            case COMPLETED -> next == DELIVERED;
            case DELIVERED, DECLINED -> false;
        };
    }

    public boolean isFinal() {
        return this == DELIVERED || this == DECLINED;
    }
}
