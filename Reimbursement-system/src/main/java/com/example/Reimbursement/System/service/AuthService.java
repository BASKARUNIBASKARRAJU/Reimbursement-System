package com.example.Reimbursement.System.service;

import com.example.Reimbursement.System.dto.LoginRequest;
import com.example.Reimbursement.System.dto.LoginResponse;
import com.example.Reimbursement.System.entity.User;
import com.example.Reimbursement.System.repository.UserRepository;
import com.example.Reimbursement.System.security.JwtUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final AuthenticationManager authManager;
    private final UserDetailsService userDetailsService;
    private final JwtUtil jwtUtil;
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @Transactional
    public LoginResponse login(LoginRequest request) {
        authManager.authenticate(
            new UsernamePasswordAuthenticationToken(request.getEmail(), request.getPassword()));
        UserDetails ud = userDetailsService.loadUserByUsername(request.getEmail());
        String accessToken = jwtUtil.generateToken(ud);
        User user = userRepository.findByEmail(request.getEmail()).orElseThrow();
        String rawRefresh = issueRefreshToken(user);
        return new LoginResponse(accessToken, rawRefresh, user.getName(), user.getEmail(),
            user.getRole().name(), user.isMustResetPassword());
    }

    @Transactional
    public LoginResponse refresh(String rawRefreshToken) {
        User user = userRepository.findAll().stream()
            .filter(u -> u.getRefreshTokenHash() != null
                && passwordEncoder.matches(rawRefreshToken, u.getRefreshTokenHash())
                && u.getRefreshTokenExpiry() != null
                && u.getRefreshTokenExpiry().isAfter(Instant.now()))
            .findFirst()
            .orElseThrow(() -> new RuntimeException("Invalid or expired refresh token"));
        UserDetails ud = userDetailsService.loadUserByUsername(user.getEmail());
        String newAccessToken = jwtUtil.generateToken(ud);
        String newRawRefresh = issueRefreshToken(user);
        return new LoginResponse(newAccessToken, newRawRefresh, user.getName(), user.getEmail(),
            user.getRole().name(), user.isMustResetPassword());
    }

    @Transactional
    public void logout(String rawRefreshToken) {
        if (rawRefreshToken == null || rawRefreshToken.isBlank()) return;
        userRepository.findAll().stream()
            .filter(u -> u.getRefreshTokenHash() != null
                && passwordEncoder.matches(rawRefreshToken, u.getRefreshTokenHash()))
            .findFirst()
            .ifPresent(u -> {
                u.setRefreshTokenHash(null);
                u.setRefreshTokenExpiry(null);
                userRepository.save(u);
            });
    }

    public LoginResponse me(String email) {
        User user = userRepository.findByEmail(email).orElseThrow();
        return new LoginResponse(null, null, user.getName(), user.getEmail(),
            user.getRole().name(), user.isMustResetPassword());
    }

    @Transactional
    public void resetPassword(String email, String newPassword) {
        User user = userRepository.findByEmail(email).orElseThrow();
        user.setPassword(passwordEncoder.encode(newPassword));
        user.setMustResetPassword(false);
        userRepository.save(user);
    }

    private String issueRefreshToken(User user) {
        String raw = jwtUtil.generateRefreshToken();
        user.setRefreshTokenHash(passwordEncoder.encode(raw));
        user.setRefreshTokenExpiry(Instant.now().plusMillis(jwtUtil.getRefreshExpirationMs()));
        userRepository.save(user);
        return raw;
    }
}
