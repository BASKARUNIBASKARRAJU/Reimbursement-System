package com.example.Reimbursement.System.controller;

import com.example.Reimbursement.System.dto.*;
import com.example.Reimbursement.System.service.BillService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/bills")
@RequiredArgsConstructor
public class BillController {

    private final BillService billService;

    @PostMapping
    @PreAuthorize("hasRole('EMPLOYEE')")
    public ResponseEntity<BillResponse> createBill(@Valid @RequestBody BillRequest req, Authentication auth) {
        return ResponseEntity.status(HttpStatus.CREATED).body(billService.createBill(req, auth.getName()));
    }

    @PostMapping("/{id}/receipt")
    @PreAuthorize("hasRole('EMPLOYEE')")
    public ResponseEntity<BillResponse> uploadReceipt(@PathVariable Long id,
            @RequestParam("file") MultipartFile file) throws IOException {
        return ResponseEntity.ok(billService.uploadReceipt(id, file));
    }

    @GetMapping("/{id}/receipt")
    public ResponseEntity<Resource> downloadReceipt(@PathVariable Long id) throws IOException {
        Map.Entry<Resource, String> receipt = billService.getReceipt(id);
        String fileName = receipt.getValue();
        String contentType = resolveContentType(fileName);
        return ResponseEntity.ok()
            .header(HttpHeaders.CONTENT_DISPOSITION, "inline; filename=\"" + fileName + "\"")
            .contentType(MediaType.parseMediaType(contentType))
            .body(receipt.getKey());
    }

    @GetMapping("/my")
    @PreAuthorize("hasRole('EMPLOYEE')")
    public ResponseEntity<List<BillResponse>> getMyBills(Authentication auth) {
        return ResponseEntity.ok(billService.getMyBills(auth.getName()));
    }

    @GetMapping("/{id}")
    public ResponseEntity<BillResponse> getBill(@PathVariable Long id, Authentication auth) {
        return ResponseEntity.ok(billService.getBillById(id, auth.getName()));
    }

    @GetMapping("/team")
    @PreAuthorize("hasRole('MANAGER')")
    public ResponseEntity<List<BillResponse>> getTeamBills(Authentication auth) {
        return ResponseEntity.ok(billService.getTeamBills(auth.getName()));
    }

    @PutMapping("/{id}/approve")
    @PreAuthorize("hasRole('MANAGER')")
    public ResponseEntity<BillResponse> approve(@PathVariable Long id,
            @Valid @RequestBody ApproveRejectRequest req, Authentication auth) {
        return ResponseEntity.ok(billService.approveBill(id, req, auth.getName()));
    }

    @PutMapping("/{id}/reject")
    @PreAuthorize("hasRole('MANAGER')")
    public ResponseEntity<BillResponse> reject(@PathVariable Long id,
            @Valid @RequestBody ApproveRejectRequest req, Authentication auth) {
        return ResponseEntity.ok(billService.rejectBill(id, req, auth.getName()));
    }

    @GetMapping("/finance")
    @PreAuthorize("hasRole('FINANCE_MANAGER')")
    public ResponseEntity<List<BillResponse>> getFinanceBills() {
        return ResponseEntity.ok(billService.getFinanceBills());
    }

    @PutMapping("/{id}/close")
    @PreAuthorize("hasRole('FINANCE_MANAGER')")
    public ResponseEntity<BillResponse> closeBill(@PathVariable Long id,
            @Valid @RequestBody ApproveRejectRequest req, Authentication auth) {
        return ResponseEntity.ok(billService.closeBill(id, req, auth.getName()));
    }

    @PutMapping("/{id}/resubmit")
    @PreAuthorize("hasRole('EMPLOYEE')")
    public ResponseEntity<BillResponse> resubmit(@PathVariable Long id, Authentication auth) {
        return ResponseEntity.ok(billService.resubmitBill(id, auth.getName()));
    }

    private String resolveContentType(String filename) {
        if (filename == null) return "application/octet-stream";
        String lower = filename.toLowerCase();
        if (lower.endsWith(".pdf"))  return "application/pdf";
        if (lower.endsWith(".png"))  return "image/png";
        if (lower.endsWith(".jpg") || lower.endsWith(".jpeg")) return "image/jpeg";
        return "application/octet-stream";
    }
}
