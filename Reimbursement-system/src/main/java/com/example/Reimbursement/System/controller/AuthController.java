package com.example.Reimbursement.System.controller;

import com.example.Reimbursement.System.dto.LoginRequest;
import com.example.Reimbursement.System.dto.LoginResponse;
import com.example.Reimbursement.System.dto.ResetPasswordRequest;
import com.example.Reimbursement.System.security.JwtUtil;
import com.example.Reimbursement.System.service.AuthService;
import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;
    private final JwtUtil jwtUtil;

    @PostMapping("/login")
    public ResponseEntity<Map<String, Object>> login(@Valid @RequestBody LoginRequest request,
                                                     HttpServletResponse response) {
        LoginResponse lr = authService.login(request);
        setRefreshCookie(response, lr.getRefreshToken());
        return ResponseEntity.ok(Map.of(
            "token",            lr.getToken(),
            "name",             lr.getName(),
            "email",            lr.getEmail(),
            "role",             lr.getRole(),
            "mustResetPassword", lr.isMustResetPassword()
        ));
    }

    @PostMapping("/refresh")
    public ResponseEntity<Map<String, Object>> refresh(HttpServletRequest request,
                                                       HttpServletResponse response) {
        String raw = extractRefreshCookie(request);
        if (raw == null)
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        try {
            LoginResponse lr = authService.refresh(raw);
            setRefreshCookie(response, lr.getRefreshToken());
            return ResponseEntity.ok(Map.of("token", lr.getToken()));
        } catch (Exception e) {
            clearRefreshCookie(response);
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }
    }

    @GetMapping("/me")
    public ResponseEntity<LoginResponse> me(Authentication auth) {
        return ResponseEntity.ok(authService.me(auth.getName()));
    }

    @PutMapping("/reset-password")
    public ResponseEntity<Void> resetPassword(@Valid @RequestBody ResetPasswordRequest request,
                                              Authentication auth) {
        authService.resetPassword(auth.getName(), request.getNewPassword());
        return ResponseEntity.ok().build();
    }

    @PostMapping("/logout")
    public ResponseEntity<Void> logout(HttpServletRequest request, HttpServletResponse response) {
        String raw = extractRefreshCookie(request);
        authService.logout(raw);
        clearRefreshCookie(response);
        return ResponseEntity.ok().build();
    }

    private void setRefreshCookie(HttpServletResponse response, String value) {
        Cookie c = new Cookie("refresh_token", value);
        c.setHttpOnly(true);
        c.setPath("/api/auth");
        c.setMaxAge((int) (jwtUtil.getRefreshExpirationMs() / 1000));
        c.setAttribute("SameSite", "Strict");
        response.addCookie(c);
    }

    private void clearRefreshCookie(HttpServletResponse response) {
        Cookie c = new Cookie("refresh_token", "");
        c.setHttpOnly(true);
        c.setPath("/api/auth");
        c.setMaxAge(0);
        response.addCookie(c);
    }

    private String extractRefreshCookie(HttpServletRequest request) {
        if (request.getCookies() == null) return null;
        for (Cookie c : request.getCookies()) {
            if ("refresh_token".equals(c.getName())) return c.getValue();
        }
        return null;
    }
}
