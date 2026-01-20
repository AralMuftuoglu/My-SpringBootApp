package com.communicationcopilot.backend.dto;

import com.communicationcopilot.backend.domain.ContactCategory;
import com.communicationcopilot.backend.domain.Gender;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.time.Instant;
import java.util.List;

public class ContactDtos {

    public record CreateContactRequest(
            @NotBlank String firstName,
            String lastName,
            @NotBlank String phoneNumber,
            Gender gender,
            Integer age,
            @NotNull ContactCategory category
    ) {}

    public record UpdateContactRequest(
            @NotBlank String firstName,
            String lastName,
            @NotBlank String phoneNumber,
            Gender gender,
            Integer age,
            @NotNull ContactCategory category
    ) {}

    public record ContactResponse(
            Long id,
            String firstName,
            String lastName,
            String phoneNumber,
            Gender gender,
            Integer age,
            ContactCategory category,
            Instant createdAt
    ) {}

    public record BulkImportRequest(
            @NotNull @Valid List<CreateContactRequest> contacts,
            Boolean skipDuplicates
    ) {}

    public record BulkImportResponse(
            int inserted,
            int skippedDuplicates,
            int invalid
    ) {}
}
