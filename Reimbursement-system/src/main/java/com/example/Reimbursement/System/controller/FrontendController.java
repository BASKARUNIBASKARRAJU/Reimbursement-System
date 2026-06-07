package com.example.Reimbursement.System.controller;

import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.RequestMapping;

@Controller
public class FrontendController {

    // Forward all non-API routes to index.html so React Router handles them
    @RequestMapping(value = {
        "/login", "/dashboard", "/manager", "/finance", "/admin",
        "/bills/**", "/create-bill"
    })
    public String forward() {
        return "forward:/index.html";
    }
}
