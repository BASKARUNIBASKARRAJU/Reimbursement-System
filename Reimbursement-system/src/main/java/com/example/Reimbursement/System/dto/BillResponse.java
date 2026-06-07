package com.example.Reimbursement.System.dto;
import lombok.Builder;
import lombok.Data;
import java.time.LocalDateTime;
import java.util.List;
@Data @Builder
public class BillResponse {
    private Long id;
    private String title;
    private Double amount;
    private String description;
    private String billType;
    private String status;
    private String createdByName;
    private String assignedToName;
    private String receiptFileName;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    private List<CommentResponse> comments;
}
