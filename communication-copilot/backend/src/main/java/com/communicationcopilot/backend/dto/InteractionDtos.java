package com.communicationcopilot.backend.dto;

import com.communicationcopilot.backend.domain.Channel;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.time.Instant;

public class InteractionDtos {

    public record InteractionResponse(
            Long id,
            String contactName,
            Channel channel,
            Instant createdAt
    ) {}

    public record CreateInteractionRequest(
            @NotBlank String contactName,
            @NotNull Channel channel
    ) {}
}
