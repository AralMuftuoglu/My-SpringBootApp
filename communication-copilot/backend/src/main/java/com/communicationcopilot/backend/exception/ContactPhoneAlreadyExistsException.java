package com.communicationcopilot.backend.exception;

public class ContactPhoneAlreadyExistsException extends RuntimeException {
    public ContactPhoneAlreadyExistsException(String message) { super(message); }
}
