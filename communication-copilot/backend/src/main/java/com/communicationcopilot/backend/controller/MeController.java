package com.communicationcopilot.backend.controller;

import com.communicationcopilot.backend.dto.UserDtos;
import com.communicationcopilot.backend.security.UserPrincipal;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api")
public class MeController {

    @GetMapping("/me")
    public UserDtos.MeResponse me(@AuthenticationPrincipal UserPrincipal principal) {
        return new UserDtos.MeResponse(principal.userId(), principal.email());
    }
}
