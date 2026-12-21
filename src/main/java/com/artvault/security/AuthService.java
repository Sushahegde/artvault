package com.artvault.security;

import com.artvault.exception.InvalidCredentialsException;
import com.artvault.model.User;
import com.artvault.repository.UserRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public AuthService(UserRepository userRepository, PasswordEncoder passwordEncoder, JwtService jwtService) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    @Transactional(readOnly = true)
    public JwtService.IssuedToken login(String email, String password) {
        User user = userRepository.findByEmailIgnoreCase(email.trim())
                .filter(u -> passwordEncoder.matches(password, u.getPasswordHash()))
                // Same message for "no such user" and "wrong password", so attackers can't probe emails.
                .orElseThrow(() -> new InvalidCredentialsException("Invalid email or password"));
        return jwtService.issue(user);
    }
}
