package com.example.Reimbursement.System.repository;

import com.example.Reimbursement.System.entity.Bill;
import com.example.Reimbursement.System.entity.User;
import com.example.Reimbursement.System.enums.BillStatus;
import com.example.Reimbursement.System.enums.BillType;
import com.example.Reimbursement.System.enums.Role;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.orm.jpa.DataJpaTest;

import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;

@DataJpaTest
class BillRepositoryTest {

    @Autowired UserRepository userRepository;
    @Autowired BillRepository billRepository;

    @Test
    void findByAssignedToAndStatus_returnsMatchingBills() {
        User manager = userRepository.save(User.builder()
            .name("Mgr").email("m@t.com").password("p").department("IT").role(Role.MANAGER).build());
        User emp = userRepository.save(User.builder()
            .name("Emp").email("e@t.com").password("p").department("IT").role(Role.EMPLOYEE).manager(manager).build());
        billRepository.save(Bill.builder().title("T").amount(100.0).billType(BillType.FOOD)
            .status(BillStatus.SUBMITTED).createdBy(emp).assignedTo(manager).build());

        List<Bill> result = billRepository.findByAssignedToAndStatus(manager, BillStatus.SUBMITTED);

        assertThat(result).hasSize(1);
        assertThat(result.get(0).getTitle()).isEqualTo("T");
    }

    @Test
    void findByCreatedBy_returnsEmployeeBills() {
        User emp = userRepository.save(User.builder()
            .name("Emp").email("e2@t.com").password("p").department("IT").role(Role.EMPLOYEE).build());
        billRepository.save(Bill.builder().title("Lunch").amount(50.0).billType(BillType.FOOD)
            .status(BillStatus.SUBMITTED).createdBy(emp).build());

        assertThat(billRepository.findByCreatedBy(emp)).hasSize(1);
    }
}
