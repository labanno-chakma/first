package com.example.studentmanagement.controller;

import com.example.studentmanagement.dto.ApiDtos;
import com.example.studentmanagement.model.User;
import com.example.studentmanagement.service.AuthService;
import com.example.studentmanagement.service.ClassService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/classes")
@CrossOrigin(origins = {"http://localhost:3000", "http://127.0.0.1:3000"})
public class ClassController {

    private final ClassService classService;
    private final AuthService authService;

    public ClassController(ClassService classService, AuthService authService) {
        this.classService = classService;
        this.authService = authService;
    }

    @GetMapping
    public List<ApiDtos.ClassInfo> myClasses(
            @RequestHeader(value = "Authorization", required = false) String authorization) {
        User user = authService.requireRole(AuthController.extractToken(authorization), "TEACHER");
        return classService.myClasses(user.getId());
    }

    @GetMapping("/{id}")
    public ApiDtos.ClassInfo detail(@PathVariable Long id,
                                    @RequestHeader(value = "Authorization", required = false) String authorization) {
        User user = authService.requireRole(AuthController.extractToken(authorization), "TEACHER");
        return classService.getClassInfo(id, user.getId());
    }

    @PostMapping
    public ResponseEntity<ApiDtos.MessageResponse> create(
            @RequestHeader(value = "Authorization", required = false) String authorization,
            @RequestBody ApiDtos.CreateClassRequest request) {
        User user = authService.requireRole(AuthController.extractToken(authorization), "TEACHER");
        return ResponseEntity.ok(classService.createClass(user.getId(), request));
    }

    @PostMapping("/{id}/members")
    public ResponseEntity<ApiDtos.MessageResponse> addMember(
            @PathVariable Long id,
            @RequestHeader(value = "Authorization", required = false) String authorization,
            @RequestBody ApiDtos.ClassMemberRequest request) {
        User user = authService.requireRole(AuthController.extractToken(authorization), "TEACHER");
        return ResponseEntity.ok(classService.addMember(id, user.getId(), request.studentId));
    }
}