package com.example.Reimbursement.System.service;

import com.example.Reimbursement.System.dto.UserRequest;
import com.example.Reimbursement.System.dto.UserResponse;
import com.example.Reimbursement.System.entity.User;
import com.example.Reimbursement.System.enums.Role;
import com.example.Reimbursement.System.repository.BillRepository;
import com.example.Reimbursement.System.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class AdminService {

    private final UserRepository userRepository;
    private final BillRepository billRepository;
    private final PasswordEncoder passwordEncoder;
    private final EmailService emailService;

    @Transactional
    public UserResponse createUser(UserRequest req) {
        if (userRepository.findByEmail(req.getEmail()).isPresent()) {
            throw new RuntimeException("A user with this email already exists");
        }

        User manager = req.getManagerId() != null
            ? userRepository.findById(req.getManagerId()).orElse(null) : null;

        String tempPassword = UUID.randomUUID().toString().replace("-", "").substring(0, 12);

        User user = User.builder()
            .name(req.getName()).email(req.getEmail())
            .password(passwordEncoder.encode(tempPassword))
            .department(req.getDepartment()).role(req.getRole())
            .manager(manager).mustResetPassword(true).build();

        userRepository.save(user);
        emailService.sendWelcomeEmail(req.getEmail(), req.getName(), tempPassword);
        return toResponse(user);
    }

    public List<UserResponse> getAllUsers(String callerEmail) {
        return userRepository.findAll().stream()
            .filter(u -> !u.getEmail().equals(callerEmail))
            .map(this::toResponse).toList();
    }

    @Transactional
    public UserResponse updateUser(Long id, UserRequest req) {
        User user = userRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("User not found: " + id));

        boolean emailChanging = !user.getEmail().equals(req.getEmail());
        if (emailChanging && userRepository.findByEmail(req.getEmail()).isPresent()) {
            throw new RuntimeException("A user with this email already exists");
        }

        boolean roleChanging = user.getRole() != req.getRole();
        if (emailChanging || roleChanging) {
            boolean hasSubmittedBills = !billRepository.findByCreatedBy(user).isEmpty();
            boolean hasAssignedBills  = !billRepository.findByAssignedTo(user).isEmpty();
            if (hasSubmittedBills || hasAssignedBills) {
                throw new RuntimeException(
                    "Cannot change email or role for " + user.getName() +
                    " — they have existing bills in the system. " +
                    "Other fields (name, department, password, manager) can still be updated.");
            }
        }

        user.setName(req.getName());
        user.setEmail(req.getEmail());
        user.setDepartment(req.getDepartment());
        user.setRole(req.getRole());

        if (req.getPassword() != null && !req.getPassword().isBlank()) {
            user.setPassword(passwordEncoder.encode(req.getPassword()));
            user.setMustResetPassword(true);
        }
        if (req.getRole() == Role.EMPLOYEE) {
            user.setManager(req.getManagerId() != null
                ? userRepository.findById(req.getManagerId()).orElse(null) : null);
        }
        return toResponse(userRepository.save(user));
    }

    @Transactional
    public void deleteUser(Long id) {
        User user = userRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("User not found"));

        boolean hasSubmittedBills = !billRepository.findByCreatedBy(user).isEmpty();
        boolean hasAssignedBills  = !billRepository.findByAssignedTo(user).isEmpty();
        if (hasSubmittedBills || hasAssignedBills) {
            throw new RuntimeException(
                "Cannot delete " + user.getName() + " — they have existing bills in the system. " +
                "Reassign or delete their bills first.");
        }

        userRepository.deleteById(id);
    }

    public List<UserResponse> getManagers() {
        return userRepository.findByRole(Role.MANAGER).stream().map(this::toResponse).toList();
    }

    private UserResponse toResponse(User u) {
        return UserResponse.builder()
            .id(u.getId()).name(u.getName()).email(u.getEmail())
            .department(u.getDepartment()).role(u.getRole().name())
            .managerName(u.getManager() != null ? u.getManager().getName() : null)
            .managerId(u.getManager() != null ? u.getManager().getId() : null)
            .build();
    }
}
