package com.communicationcopilot.backend.service;

import com.communicationcopilot.backend.domain.AppUser;
import com.communicationcopilot.backend.exception.EmailAlreadyInUseException;
import com.communicationcopilot.backend.exception.InvalidCredentialsException;
import com.communicationcopilot.backend.repository.AppUserRepository;
import com.communicationcopilot.backend.security.JwtService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final AppUserRepository users;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public JwtService.TokenResult register(String email, String password) {
        String normalized = email.toLowerCase().trim();

        if (users.existsByEmail(normalized)) {
            throw new EmailAlreadyInUseException("Email already in use");
        }

        AppUser user = AppUser.builder()
                .email(normalized)
                .passwordHash(passwordEncoder.encode(password))
                .build();

        AppUser saved = users.save(user);
        return jwtService.createToken(saved.getId(), saved.getEmail());
    }

    public JwtService.TokenResult login(String email, String password) {
        String normalized = email.toLowerCase().trim();

        AppUser user = users.findByEmail(normalized)
                .orElseThrow(() -> new InvalidCredentialsException("Invalid credentials"));

        if (!passwordEncoder.matches(password, user.getPasswordHash())) {
            throw new InvalidCredentialsException("Invalid credentials");
        }

        return jwtService.createToken(user.getId(), user.getEmail());
    }
}
