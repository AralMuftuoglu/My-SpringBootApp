package com.communicationcopilot.backend.controller;

import com.communicationcopilot.backend.domain.InteractionLog;
import com.communicationcopilot.backend.dto.InteractionDtos;
import com.communicationcopilot.backend.repository.AppUserRepository;
import com.communicationcopilot.backend.repository.InteractionLogRepository;
import com.communicationcopilot.backend.security.UserPrincipal;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import jakarta.validation.Valid;


import java.util.List;

@RestController
@RequestMapping("/api/interactions")
@RequiredArgsConstructor
public class InteractionLogController {

    private final InteractionLogRepository repository;
    private final AppUserRepository users;

    @GetMapping
    public List<InteractionDtos.InteractionResponse> list(@AuthenticationPrincipal UserPrincipal principal) {
        return repository.findByOwnerIdOrderByCreatedAtDesc(principal.userId())
                .stream()
                .map(this::toDto)
                .toList();
    }

    @PostMapping
    public InteractionDtos.InteractionResponse create(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody InteractionDtos.CreateInteractionRequest req
    ) {
        var owner = users.findById(principal.userId()).orElseThrow();

        InteractionLog log = InteractionLog.builder()
                .contactName(req.contactName())
                .channel(req.channel())     // enum
                .owner(owner)
                .build();

        return toDto(repository.save(log));
    }

    private InteractionDtos.InteractionResponse toDto(InteractionLog log) {
        return new InteractionDtos.InteractionResponse(
                log.getId(),
                log.getContactName(),
                log.getChannel(),
                log.getCreatedAt()
        );
    }
}
