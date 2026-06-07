package com.example.Reimbursement.System.controller;

import com.example.Reimbursement.System.entity.User;
import com.example.Reimbursement.System.enums.Role;
import com.example.Reimbursement.System.repository.UserRepository;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.http.MediaType;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.web.servlet.MockMvc;

import org.junit.jupiter.api.BeforeEach;

import java.util.Map;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
class AuthControllerTest {

    @Autowired MockMvc mockMvc;
    @Autowired UserRepository userRepository;
    @Autowired PasswordEncoder passwordEncoder;
    @Autowired ObjectMapper objectMapper;
    @MockBean JavaMailSender mailSender;

    @BeforeEach
    void cleanUp() {
        userRepository.findByEmail("test@auth.com").ifPresent(userRepository::delete);
    }

    @Test
    void login_withValidCredentials_returnsToken() throws Exception {
        userRepository.save(User.builder()
            .name("Test").email("test@auth.com")
            .password(passwordEncoder.encode("pass123"))
            .department("IT").role(Role.EMPLOYEE).build());

        mockMvc.perform(post("/api/auth/login")
            .contentType(MediaType.APPLICATION_JSON)
            .content(objectMapper.writeValueAsString(Map.of("email", "test@auth.com", "password", "pass123"))))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.token").isNotEmpty())
            .andExpect(jsonPath("$.role").value("EMPLOYEE"));
    }

    @Test
    void login_withWrongPassword_returns4xx() throws Exception {
        mockMvc.perform(post("/api/auth/login")
            .contentType(MediaType.APPLICATION_JSON)
            .content(objectMapper.writeValueAsString(Map.of("email", "test@auth.com", "password", "wrong"))))
            .andExpect(status().is4xxClientError());
    }
}
