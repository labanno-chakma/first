package com.example.studentmanagement.controller;

import com.example.studentmanagement.dto.ApiDtos;
import com.example.studentmanagement.model.User;
import com.example.studentmanagement.service.AuthService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = {"http://localhost:3000", "http://127.0.0.1:3000"})
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @PostMapping("/register")
    public ResponseEntity<ApiDtos.AuthResponse> register(@RequestBody ApiDtos.RegisterRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(authService.register(request));
    }

    @PostMapping("/login")
    public ResponseEntity<ApiDtos.AuthResponse> login(@RequestBody ApiDtos.LoginRequest request) {
        return ResponseEntity.ok(authService.login(request));
    }

    @PostMapping("/logout")
    public ResponseEntity<ApiDtos.MessageResponse> logout(
            @RequestHeader(value = "Authorization", required = false) String authorization) {
        String token = extractToken(authorization);
        authService.logout(token);
        return ResponseEntity.ok(new ApiDtos.MessageResponse("Logged out"));
    }

    @GetMapping("/me")
    public ResponseEntity<ApiDtos.AuthResponse> me(
            @RequestHeader(value = "Authorization", required = false) String authorization) {
        User user = authService.getUserByToken(extractToken(authorization));
        ApiDtos.AuthResponse res = new ApiDtos.AuthResponse();
        res.id = user.getId();
        res.username = user.getUsername();
        res.fullName = user.getFullName();
        res.email = user.getEmail();
        res.role = user.getRole();
        res.xp = user.getXp();
        res.level = user.getLevel();
        res.token = user.getAuthToken();
        return ResponseEntity.ok(res);
    }

    static String extractToken(String authorization) {
        if (authorization != null && authorization.startsWith("Bearer ")) {
            return authorization.substring(7);
        }
        return authorization;
    }
}