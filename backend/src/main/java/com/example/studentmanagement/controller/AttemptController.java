package com.example.studentmanagement.controller;

import com.example.studentmanagement.dto.ApiDtos;
import com.example.studentmanagement.model.User;
import com.example.studentmanagement.service.AttemptService;
import com.example.studentmanagement.service.AuthService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/attempts")
@CrossOrigin(origins = {"http://localhost:3000", "http://127.0.0.1:3000"})
public class AttemptController {

    private final AttemptService attemptService;
    private final AuthService authService;

    public AttemptController(AttemptService attemptService, AuthService authService) {
        this.attemptService = attemptService;
        this.authService = authService;
    }

    @PostMapping("/submit")
    public ResponseEntity<ApiDtos.AttemptResult> submit(
            @RequestHeader(value = "Authorization", required = false) String authorization,
            @RequestBody ApiDtos.SubmitRequest request) {
        User user = authService.getUserByToken(AuthController.extractToken(authorization));
        return ResponseEntity.ok(attemptService.submit(user.getId(), request));
    }

    @GetMapping("/my")
    public List<ApiDtos.AttemptSummary> my(
            @RequestHeader(value = "Authorization", required = false) String authorization) {
        User user = authService.getUserByToken(AuthController.extractToken(authorization));
        return attemptService.myAttempts(user.getId());
    }

    @GetMapping("/{id}")
    public ApiDtos.AttemptResult detail(@PathVariable Long id) {
        return attemptService.getAttempt(id);
    }
}