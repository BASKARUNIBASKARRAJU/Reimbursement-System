package com.example.Reimbursement.System.dto;
import lombok.Builder;
import lombok.Data;
import java.time.LocalDateTime;
@Data @Builder
public class CommentResponse {
    private Long id;
    private String comment;
    private String action;
    private String commentedByName;
    private LocalDateTime createdAt;
}
