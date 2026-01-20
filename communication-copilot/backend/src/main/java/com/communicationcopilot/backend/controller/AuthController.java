package com.communicationcopilot.backend.controller;

import com.communicationcopilot.backend.dto.AuthDtos;
import com.communicationcopilot.backend.repository.AppUserRepository;
import com.communicationcopilot.backend.security.JwtService;
import com.communicationcopilot.backend.service.AuthService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;
    private final AppUserRepository users;

    @PostMapping("/register")
    public AuthDtos.AuthResponse register(@Valid @RequestBody AuthDtos.RegisterRequest req) {
        JwtService.TokenResult tr = authService.register(req.email(), req.password());
        var user = users.findByEmail(req.email().toLowerCase().trim()).orElseThrow(); // kayıt oldu çünkü

        return new AuthDtos.AuthResponse(tr.token(), tr.expiresAt(), user.getId(), user.getEmail());
    }

    @PostMapping("/login")
    public AuthDtos.AuthResponse login(@Valid @RequestBody AuthDtos.LoginRequest req) {
        JwtService.TokenResult tr = authService.login(req.email(), req.password());
        var user = users.findByEmail(req.email().toLowerCase().trim()).orElseThrow();

        return new AuthDtos.AuthResponse(tr.token(), tr.expiresAt(), user.getId(), user.getEmail());
    }
}
