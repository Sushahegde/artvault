package com.artvault.exception;

/** The request conflicts with the current state, e.g. an invalid status change (409). */
public class ConflictException extends RuntimeException {

    public ConflictException(String message) {
        super(message);
    }

    public ConflictException(String message, Throwable cause) {
        super(message, cause);
    }
}
