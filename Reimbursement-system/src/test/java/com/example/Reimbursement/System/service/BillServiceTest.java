package com.example.Reimbursement.System.service;

import com.example.Reimbursement.System.dto.ApproveRejectRequest;
import com.example.Reimbursement.System.dto.BillRequest;
import com.example.Reimbursement.System.dto.BillResponse;
import com.example.Reimbursement.System.entity.Bill;
import com.example.Reimbursement.System.entity.User;
import com.example.Reimbursement.System.enums.BillStatus;
import com.example.Reimbursement.System.enums.BillType;
import com.example.Reimbursement.System.enums.Role;
import com.example.Reimbursement.System.repository.BillCommentRepository;
import com.example.Reimbursement.System.repository.BillRepository;
import com.example.Reimbursement.System.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class BillServiceTest {

    @Mock BillRepository billRepository;
    @Mock BillCommentRepository commentRepository;
    @Mock UserRepository userRepository;
    @Mock EmailService emailService;
    @InjectMocks BillService billService;

    private User manager;
    private User employee;

    @BeforeEach
    void setUp() {
        manager = User.builder().id(1L).name("Mgr").email("mgr@t.com")
            .role(Role.MANAGER).department("IT").password("p").build();
        employee = User.builder().id(2L).name("Emp").email("emp@t.com")
            .role(Role.EMPLOYEE).department("IT").password("p").manager(manager).build();
    }

    @Test
    void createBill_setsStatusSubmittedAndAssignsManager() {
        BillRequest req = new BillRequest();
        req.setTitle("Flight"); req.setAmount(5000.0); req.setBillType(BillType.TRAVEL);

        Bill savedBill = Bill.builder().id(1L).title("Flight").amount(5000.0)
            .billType(BillType.TRAVEL).status(BillStatus.SUBMITTED)
            .createdBy(employee).assignedTo(manager)
            .createdAt(LocalDateTime.now()).updatedAt(LocalDateTime.now()).build();

        when(userRepository.findByEmail("emp@t.com")).thenReturn(Optional.of(employee));
        when(billRepository.save(any())).thenReturn(savedBill);

        BillResponse response = billService.createBill(req, "emp@t.com");

        assertThat(response.getStatus()).isEqualTo("SUBMITTED");
        assertThat(response.getAssignedToName()).isEqualTo("Mgr");
        verify(emailService).sendBillSubmitted(eq("mgr@t.com"), eq("Mgr"), eq("Emp"), eq("Flight"));
    }

    @Test
    void approveBill_changesStatusToManagerApproved() {
        Bill bill = Bill.builder().id(1L).title("Food").amount(200.0)
            .billType(BillType.FOOD).status(BillStatus.SUBMITTED)
            .createdBy(employee).assignedTo(manager)
            .createdAt(LocalDateTime.now()).updatedAt(LocalDateTime.now()).build();

        User finance = User.builder().id(3L).name("Fin").email("fin@t.com")
            .role(Role.FINANCE_MANAGER).department("Finance").password("p").build();

        ApproveRejectRequest req = new ApproveRejectRequest();
        req.setComment("Looks good");

        when(billRepository.findById(1L)).thenReturn(Optional.of(bill));
        when(userRepository.findByEmail("mgr@t.com")).thenReturn(Optional.of(manager));
        when(userRepository.findByRole(Role.FINANCE_MANAGER)).thenReturn(List.of(finance));
        when(billRepository.save(any())).thenAnswer(inv -> inv.getArgument(0));
        when(commentRepository.save(any())).thenReturn(null);

        BillResponse response = billService.approveBill(1L, req, "mgr@t.com");

        assertThat(response.getStatus()).isEqualTo("MANAGER_APPROVED");
        verify(emailService).sendBillApprovedToFinance(any(), any(), any(), any());
    }
}
