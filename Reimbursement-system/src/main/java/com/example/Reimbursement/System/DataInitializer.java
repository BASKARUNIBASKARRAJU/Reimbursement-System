package com.example.Reimbursement.System;

import com.example.Reimbursement.System.entity.User;
import com.example.Reimbursement.System.enums.Role;
import com.example.Reimbursement.System.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class DataInitializer implements CommandLineRunner {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @Value("${SEED_ADMIN_EMAIL}")
    private String adminEmail;

    @Value("${SEED_ADMIN_PASSWORD}")
    private String adminPassword;

    @Override
    public void run(String... args) {
        if (userRepository.count() > 0) return;

        userRepository.save(User.builder()
            .name("Admin")
            .email(adminEmail)
            .password(passwordEncoder.encode(adminPassword))
            .department("IT")
            .role(Role.ADMIN)
            .build());
    }
}
