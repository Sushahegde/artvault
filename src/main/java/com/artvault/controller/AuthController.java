package com.artvault.controller;

import com.artvault.dto.LoginRequest;
import com.artvault.dto.LoginResponse;
import com.artvault.security.AuthService;
import com.artvault.security.JwtService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @PostMapping("/login")
    public LoginResponse login(@Valid @RequestBody LoginRequest request) {
        JwtService.IssuedToken token = authService.login(request.email(), request.password());
        return new LoginResponse(token.value(), "Bearer", token.expiresAt());
    }
}
