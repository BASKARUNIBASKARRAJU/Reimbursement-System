package com.example.Reimbursement.System.dto;
import lombok.AllArgsConstructor;
import lombok.Data;
@Data @AllArgsConstructor
public class LoginResponse {
    private String token;
    private String refreshToken;
    private String name;
    private String email;
    private String role;
    private boolean mustResetPassword;
}
