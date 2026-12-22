package com.namastey.common;

import java.util.Collections;
import java.util.List;

public class ApiException extends RuntimeException {
    private final int statusCode;
    private final List<String> errors;

    public ApiException(int statusCode, String message) {
        this(statusCode, message, Collections.emptyList());
    }

    public ApiException(int statusCode, String message, List<String> errors) {
        super(message);
        this.statusCode = statusCode;
        this.errors = errors != null ? errors : Collections.emptyList();
    }

    public int getStatusCode() { return statusCode; }
    public List<String> getErrors() { return errors; }
}

