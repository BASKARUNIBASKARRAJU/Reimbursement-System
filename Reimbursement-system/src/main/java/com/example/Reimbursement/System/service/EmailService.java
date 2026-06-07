package com.example.Reimbursement.System.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

@Service
public class EmailService {

    private static final Logger log = LoggerFactory.getLogger(EmailService.class);

    private final JavaMailSender mailSender;

    @Value("${app.mail.from}")
    private String fromEmail;

    public EmailService(JavaMailSender mailSender) {
        this.mailSender = mailSender;
    }

    @Async
    public void sendEmail(String to, String subject, String body) {
        try {
            log.info("Sending email to: {}", to);
            SimpleMailMessage message = new SimpleMailMessage();
            message.setFrom(fromEmail);
            message.setTo(to);
            message.setSubject(subject);
            message.setText(body);
            mailSender.send(message);
            log.info("Email sent successfully to: {}", to);
        } catch (Exception e) {
            log.error("Failed to send email to {}: {}", to, e.getMessage());
        }
    }


@Async
public void sendBillSubmitted(String managerEmail, String managerName,
String empName, String title) {


String subject = "New Reimbursement Request Submitted";

String body =
        "Dear " + managerName + ",\n\n"
        + "A new reimbursement request has been submitted by "
        + empName + ".\n\n"
        + "Request Title: " + title + "\n\n"
        + "Please log in to the Reimbursement Portal to review and take the necessary action.\n\n"
        + "Regards,\n"
        + "Reimbursement Management System";

sendEmail(managerEmail, subject, body);


}


@Async
public void sendBillApprovedToFinance(String financeEmail, String financeName,
String empName, String title) {


String subject = "Approved Reimbursement Request Pending Processing";

String body =
        "Dear " + financeName + ",\n\n"
        + "The following reimbursement request has been approved by the reporting manager and is ready for finance processing.\n\n"
        + "Employee Name: " + empName + "\n"
        + "Request Title: " + title + "\n\n"
        + "Please log in to the Reimbursement Portal to process the reimbursement and complete the request.\n\n"
        + "Regards,\n"
        + "Reimbursement Management System";

sendEmail(financeEmail, subject, body);


}


@Async
public void sendBillRejected(String empEmail, String empName,
String title, String comment) {


String subject = "Reimbursement Request Rejected";

String body =
        "Dear " + empName + ",\n\n"
        + "Your reimbursement request has been reviewed and was not approved.\n\n"
        + "Request Title: " + title + "\n"
        + "Manager Comments: " + comment + "\n\n"
        + "For further clarification, please contact your reporting manager.\n\n"
        + "Regards,\n"
        + "Reimbursement Management System";

sendEmail(empEmail, subject, body);


}


@Async
public void sendBillClosed(String empEmail, String empName,
String title, Double amount) {


String subject = "Reimbursement Successfully Processed";

String body =
        "Dear " + empName + ",\n\n"
        + "Your reimbursement request has been successfully processed.\n\n"
        + "Request Title: " + title + "\n"
        + "Amount Credited: Rs. " + amount + "\n\n"
        + "The reimbursement amount has been credited successfully.\n\n"
        + "Regards,\n"
        + "Reimbursement Management System";

sendEmail(empEmail, subject, body);

}


@Async
public void sendWelcomeEmail(String email, String name, String tempPassword) {

String subject = "Welcome to the Reimbursement System — Your Account Details";

String body =
        "Dear " + name + ",\n\n"
        + "Your account has been created on the Reimbursement Management System.\n\n"
        + "Your login credentials are:\n"
        + "  Username (Email): " + email + "\n"
        + "  Temporary Password: " + tempPassword + "\n\n"
        + "For security reasons, you will be prompted to set a new password the first time you log in.\n\n"
        + "Please do not share these credentials with anyone.\n\n"
        + "Regards,\n"
        + "Reimbursement Management System";

sendEmail(email, subject, body);

}

}

