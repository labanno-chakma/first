package com.example.studentmanagement.controller;

import com.example.studentmanagement.dto.ApiDtos;
import com.example.studentmanagement.model.User;
import com.example.studentmanagement.service.AuthService;
import com.example.studentmanagement.service.ProfileService;
import com.example.studentmanagement.util.HashUtil;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/profile")
@CrossOrigin(origins = {"http://localhost:3000", "http://127.0.0.1:3000"})
public class ProfileController {

    private final AuthService authService;
    private final ProfileService profileService;

    public ProfileController(AuthService authService, ProfileService profileService) {
        this.authService = authService;
        this.profileService = profileService;
    }

    @GetMapping
    public ApiDtos.ProfileResponse profile(
            @RequestHeader(value = "Authorization", required = false) String authorization) {
        User user = authService.getUserByToken(AuthController.extractToken(authorization));
        return profileService.toProfile(user);
    }

    @PutMapping
    public ResponseEntity<ApiDtos.ProfileResponse> update(
            @RequestHeader(value = "Authorization", required = false) String authorization,
            @RequestBody ApiDtos.UpdateProfileRequest request) {
        User user = authService.getUserByToken(AuthController.extractToken(authorization));
        return ResponseEntity.ok(profileService.update(user, request));
    }

    @PutMapping("/password")
    public ResponseEntity<ApiDtos.MessageResponse> changePassword(
            @RequestHeader(value = "Authorization", required = false) String authorization,
            @RequestBody ApiDtos.ChangePasswordRequest request) {
        User user = authService.getUserByToken(AuthController.extractToken(authorization));
        if (request.currentPassword == null || request.newPassword == null
                || request.newPassword.length() < 6) {
            throw new IllegalArgumentException("New password must be at least 6 characters");
        }
        if (!HashUtil.sha256(request.currentPassword).equals(user.getPasswordHash())) {
            throw new IllegalArgumentException("Current password is incorrect");
        }
        user.setPasswordHash(HashUtil.sha256(request.newPassword));
        return ResponseEntity.ok(profileService.savePassword(user));
    }
}
