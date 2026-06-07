package com.example.Reimbursement.System.dto;
import com.example.Reimbursement.System.enums.BillType;
import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import lombok.Data;
@Data
public class BillRequest {
    @NotBlank private String title;
    @NotNull @Positive(message = "Amount must be greater than zero")
    @DecimalMax(value = "1000000", message = "Amount cannot exceed ₹10,00,000")
    private Double amount;
    private String description;
    @NotNull  private BillType billType;
}
