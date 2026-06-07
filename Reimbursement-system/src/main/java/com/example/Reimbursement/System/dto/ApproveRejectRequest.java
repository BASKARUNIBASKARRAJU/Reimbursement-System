package com.example.Reimbursement.System.dto;
import jakarta.validation.constraints.NotBlank;
import lombok.Data;
@Data
public class ApproveRejectRequest {
    @NotBlank private String comment;
}
