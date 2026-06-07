package com.example.Reimbursement.System.dto;
import lombok.Builder;
import lombok.Data;
@Data @Builder
public class UserResponse {
    private Long id;
    private String name;
    private String email;
    private String department;
    private String role;
    private String managerName;
    private Long managerId;
}
