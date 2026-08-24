package com.example.studentmanagement.controller;

import com.example.studentmanagement.dto.ApiDtos;
import com.example.studentmanagement.model.User;
import com.example.studentmanagement.service.AuthService;
import com.example.studentmanagement.service.DashboardService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/dashboard")
@CrossOrigin(origins = {"http://localhost:3000", "http://127.0.0.1:3000"})
public class DashboardController {

    private final DashboardService dashboardService;
    private final AuthService authService;

    public DashboardController(DashboardService dashboardService, AuthService authService) {
        this.dashboardService = dashboardService;
        this.authService = authService;
    }

    @GetMapping
    public ResponseEntity<ApiDtos.DashboardResponse> dashboard(
            @RequestHeader(value = "Authorization", required = false) String authorization) {
        User user = authService.getUserByToken(AuthController.extractToken(authorization));
        return ResponseEntity.ok(dashboardService.build(user));
    }
}