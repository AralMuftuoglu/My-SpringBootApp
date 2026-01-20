package com.communicationcopilot.backend.dto;

public class UserDtos {
    public record MeResponse(Long userId, String email) {}
}
