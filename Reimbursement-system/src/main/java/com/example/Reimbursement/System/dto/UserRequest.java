package com.example.Reimbursement.System.dto;
import com.example.Reimbursement.System.enums.Role;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;
@Data
public class UserRequest {
    @NotBlank private String name;
    @NotBlank @Email private String email;
    private String password;   // null on create (auto-generated); optional on edit (blank = keep existing)
    private String department;
    @NotNull private Role role;
    private Long managerId;
}
