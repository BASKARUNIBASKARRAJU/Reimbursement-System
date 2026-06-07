package com.example.Reimbursement.System.entity;

import com.example.Reimbursement.System.enums.BillStatus;
import com.example.Reimbursement.System.enums.BillType;
import com.example.Reimbursement.System.enums.Role;
import com.example.Reimbursement.System.repository.BillRepository;
import com.example.Reimbursement.System.repository.UserRepository;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.orm.jpa.DataJpaTest;

import static org.assertj.core.api.Assertions.assertThat;

@DataJpaTest
class EntityPersistenceTest {

    @Autowired UserRepository userRepository;
    @Autowired BillRepository billRepository;

    @Test
    void savesUserAndBill() {
        User manager = userRepository.save(User.builder()
            .name("Manager").email("mgr@test.com").password("pass")
            .department("IT").role(Role.MANAGER).build());

        User employee = userRepository.save(User.builder()
            .name("Employee").email("emp@test.com").password("pass")
            .department("IT").role(Role.EMPLOYEE).manager(manager).build());

        Bill bill = billRepository.save(Bill.builder()
            .title("Travel").amount(1000.0).description("Flight")
            .billType(BillType.TRAVEL).status(BillStatus.SUBMITTED)
            .createdBy(employee).assignedTo(manager).build());

        assertThat(bill.getId()).isNotNull();
        assertThat(bill.getCreatedBy().getEmail()).isEqualTo("emp@test.com");
        assertThat(bill.getAssignedTo().getEmail()).isEqualTo("mgr@test.com");
    }
}
