package com.example.Reimbursement.System.repository;

import com.example.Reimbursement.System.entity.Bill;
import com.example.Reimbursement.System.entity.User;
import com.example.Reimbursement.System.enums.BillStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface BillRepository extends JpaRepository<Bill, Long> {
    List<Bill> findByCreatedBy(User user);
    List<Bill> findByAssignedToAndStatus(User manager, BillStatus status);
    List<Bill> findByAssignedTo(User manager);
    List<Bill> findByStatus(BillStatus status);
}
