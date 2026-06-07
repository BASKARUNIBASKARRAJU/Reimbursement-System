package com.example.Reimbursement.System.service;

import com.example.Reimbursement.System.dto.*;
import com.example.Reimbursement.System.entity.Bill;
import com.example.Reimbursement.System.entity.BillComment;
import com.example.Reimbursement.System.entity.User;
import com.example.Reimbursement.System.enums.BillStatus;
import com.example.Reimbursement.System.enums.Role;
import com.example.Reimbursement.System.repository.BillCommentRepository;
import com.example.Reimbursement.System.repository.BillRepository;
import com.example.Reimbursement.System.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.List;
import java.util.Map;
import java.util.Set;

@Service
@RequiredArgsConstructor
public class BillService {

    private final BillRepository billRepository;
    private final BillCommentRepository commentRepository;
    private final UserRepository userRepository;
    private final EmailService emailService;

    private static final String UPLOAD_DIR = "./uploads/receipts/";
    private static final Set<String> ALLOWED_TYPES = Set.of(
        "application/pdf", "image/jpeg", "image/png"
    );

    @Transactional
    public BillResponse createBill(BillRequest req, String email) {
        User employee = userRepository.findByEmail(email).orElseThrow();
        if (employee.getManager() == null)
            throw new RuntimeException("No manager assigned to this employee");
        Bill bill = Bill.builder()
            .title(req.getTitle()).amount(req.getAmount()).description(req.getDescription())
            .billType(req.getBillType()).status(BillStatus.SUBMITTED)
            .createdBy(employee).assignedTo(employee.getManager()).build();
        Bill saved = billRepository.save(bill);
        emailService.sendBillSubmitted(
            employee.getManager().getEmail(), employee.getManager().getName(),
            employee.getName(), saved.getTitle());
        return toResponse(saved);
    }

    @Transactional
    public BillResponse uploadReceipt(Long billId, MultipartFile file) throws IOException {
        String contentType = file.getContentType();
        if (contentType == null || !ALLOWED_TYPES.contains(contentType))
            throw new RuntimeException("Invalid file type. Only PDF, JPG, and PNG are allowed.");
        if (file.getSize() > 10L * 1024 * 1024)
            throw new RuntimeException("File size must not exceed 10 MB.");
        Bill bill = billRepository.findById(billId).orElseThrow();
        Files.createDirectories(Paths.get(UPLOAD_DIR));
        String originalName = StringUtils.cleanPath(file.getOriginalFilename());
        String storedName = billId + "_" + System.currentTimeMillis() + "_" + originalName;
        Path target = Paths.get(UPLOAD_DIR + storedName);
        Files.copy(file.getInputStream(), target, StandardCopyOption.REPLACE_EXISTING);
        bill.setReceiptPath(target.toString());
        bill.setReceiptFileName(originalName);
        billRepository.save(bill);
        return toResponse(bill);
    }

    public Map.Entry<Resource, String> getReceipt(Long billId) throws IOException {
        Bill bill = billRepository.findById(billId).orElseThrow();
        if (bill.getReceiptPath() == null)
            throw new RuntimeException("No receipt attached to this bill");
        Path filePath = Paths.get(bill.getReceiptPath());
        Resource resource = new UrlResource(filePath.toUri());
        if (!resource.exists())
            throw new RuntimeException("Receipt file not found on server");
        String fileName = bill.getReceiptFileName() != null ? bill.getReceiptFileName() : "receipt";
        return Map.entry(resource, fileName);
    }

    public List<BillResponse> getMyBills(String email) {
        User user = userRepository.findByEmail(email).orElseThrow();
        return billRepository.findByCreatedBy(user).stream().map(this::toResponse).toList();
    }

    public BillResponse getBillById(Long id, String requesterEmail) {
        Bill bill = billRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Bill not found"));
        User requester = userRepository.findByEmail(requesterEmail).orElseThrow();
        boolean isOwner   = bill.getCreatedBy().getId().equals(requester.getId());
        boolean isManager = bill.getAssignedTo() != null && bill.getAssignedTo().getId().equals(requester.getId());
        boolean isFinanceOrAdmin = requester.getRole() == Role.FINANCE_MANAGER || requester.getRole() == Role.ADMIN;
        if (!isOwner && !isManager && !isFinanceOrAdmin)
            throw new RuntimeException("You are not authorized to view this bill");
        return toResponseWithComments(bill);
    }

    public List<BillResponse> getTeamBills(String email) {
        User manager = userRepository.findByEmail(email).orElseThrow();
        return billRepository.findByAssignedToAndStatus(manager, BillStatus.SUBMITTED)
            .stream().map(this::toResponse).toList();
    }

    @Transactional
    public BillResponse approveBill(Long id, ApproveRejectRequest req, String managerEmail) {
        Bill bill = billRepository.findById(id).orElseThrow();
        User manager = userRepository.findByEmail(managerEmail).orElseThrow();
        if (!bill.getAssignedTo().getId().equals(manager.getId()))
            throw new RuntimeException("You are not authorized to approve this bill");
        if (bill.getStatus() != BillStatus.SUBMITTED)
            throw new RuntimeException("Only submitted bills can be approved");
        bill.setStatus(BillStatus.MANAGER_APPROVED);
        saveComment(bill, manager, req.getComment(), "APPROVED");
        userRepository.findByRole(Role.FINANCE_MANAGER).forEach(fm ->
            emailService.sendBillApprovedToFinance(fm.getEmail(), fm.getName(),
                bill.getCreatedBy().getName(), bill.getTitle()));
        return toResponse(bill);
    }

    @Transactional
    public BillResponse rejectBill(Long id, ApproveRejectRequest req, String managerEmail) {
        Bill bill = billRepository.findById(id).orElseThrow();
        User manager = userRepository.findByEmail(managerEmail).orElseThrow();
        if (!bill.getAssignedTo().getId().equals(manager.getId()))
            throw new RuntimeException("You are not authorized to reject this bill");
        if (bill.getStatus() != BillStatus.SUBMITTED)
            throw new RuntimeException("Only submitted bills can be rejected");
        bill.setStatus(BillStatus.REJECTED);
        saveComment(bill, manager, req.getComment(), "REJECTED");
        emailService.sendBillRejected(bill.getCreatedBy().getEmail(),
            bill.getCreatedBy().getName(), bill.getTitle(), req.getComment());
        return toResponse(bill);
    }

    public List<BillResponse> getFinanceBills() {
        return billRepository.findByStatus(BillStatus.MANAGER_APPROVED)
            .stream().map(this::toResponse).toList();
    }

    @Transactional
    public BillResponse closeBill(Long id, ApproveRejectRequest req, String financeEmail) {
        Bill bill = billRepository.findById(id).orElseThrow();
        bill.setStatus(BillStatus.CLOSED);
        billRepository.save(bill);
        User finance = userRepository.findByEmail(financeEmail).orElseThrow();
        saveComment(bill, finance, req.getComment(), "CREDITED");
        emailService.sendBillClosed(bill.getCreatedBy().getEmail(),
            bill.getCreatedBy().getName(), bill.getTitle(), bill.getAmount());
        return toResponse(bill);
    }

    @Transactional
    public BillResponse resubmitBill(Long id, String employeeEmail) {
        Bill bill = billRepository.findById(id).orElseThrow();
        if (!bill.getCreatedBy().getEmail().equals(employeeEmail))
            throw new RuntimeException("You are not authorized to resubmit this bill");
        if (bill.getStatus() != BillStatus.REJECTED)
            throw new RuntimeException("Only rejected bills can be resubmitted");
        bill.setStatus(BillStatus.SUBMITTED);
        billRepository.save(bill);
        saveComment(bill, bill.getCreatedBy(), "Bill resubmitted by employee", "RESUBMITTED");
        emailService.sendBillSubmitted(
            bill.getAssignedTo().getEmail(), bill.getAssignedTo().getName(),
            bill.getCreatedBy().getName(), bill.getTitle());
        return toResponse(bill);
    }

    private void saveComment(Bill bill, User user, String comment, String action) {
        commentRepository.save(BillComment.builder()
            .bill(bill).commentedBy(user).comment(comment).action(action).build());
    }

    private BillResponse toResponse(Bill b) {
        return BillResponse.builder()
            .id(b.getId()).title(b.getTitle()).amount(b.getAmount())
            .description(b.getDescription()).billType(b.getBillType().name())
            .status(b.getStatus().name())
            .createdByName(b.getCreatedBy().getName())
            .assignedToName(b.getAssignedTo() != null ? b.getAssignedTo().getName() : null)
            .receiptFileName(b.getReceiptFileName())
            .createdAt(b.getCreatedAt()).updatedAt(b.getUpdatedAt()).build();
    }

    private BillResponse toResponseWithComments(Bill b) {
        BillResponse r = toResponse(b);
        r.setComments(commentRepository.findByBillOrderByCreatedAtAsc(b).stream()
            .map(c -> CommentResponse.builder()
                .id(c.getId()).comment(c.getComment()).action(c.getAction())
                .commentedByName(c.getCommentedBy().getName()).createdAt(c.getCreatedAt()).build())
            .toList());
        return r;
    }
}
