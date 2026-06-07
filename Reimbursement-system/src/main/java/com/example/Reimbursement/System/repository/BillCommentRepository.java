package com.example.Reimbursement.System.repository;

import com.example.Reimbursement.System.entity.Bill;
import com.example.Reimbursement.System.entity.BillComment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface BillCommentRepository extends JpaRepository<BillComment, Long> {
    List<BillComment> findByBillOrderByCreatedAtAsc(Bill bill);
}
