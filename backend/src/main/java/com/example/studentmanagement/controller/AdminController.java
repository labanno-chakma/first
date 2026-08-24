package com.example.studentmanagement.controller;

import com.example.studentmanagement.dto.ApiDtos;
import com.example.studentmanagement.model.User;
import com.example.studentmanagement.repository.*;
import com.example.studentmanagement.service.AuthService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
@CrossOrigin(origins = {"http://localhost:3000", "http://127.0.0.1:3000"})
public class AdminController {

    private final AuthService authService;
    private final UserRepository userRepository;
    private final StudentRepository studentRepository;
    private final QuizRepository quizRepository;
    private final QuizAttemptRepository quizAttemptRepository;
    private final BookmarkRepository bookmarkRepository;

    public AdminController(AuthService authService, UserRepository userRepository,
                           StudentRepository studentRepository, QuizRepository quizRepository,
                           QuizAttemptRepository quizAttemptRepository,
                           BookmarkRepository bookmarkRepository) {
        this.authService = authService;
        this.userRepository = userRepository;
        this.studentRepository = studentRepository;
        this.quizRepository = quizRepository;
        this.quizAttemptRepository = quizAttemptRepository;
        this.bookmarkRepository = bookmarkRepository;
    }

    private User requireAdmin(String authorization) {
        return authService.requireRole(AuthController.extractToken(authorization), "ADMIN");
    }

    @GetMapping("/stats")
    public ApiDtos.AdminStats stats(
            @RequestHeader(value = "Authorization", required = false) String authorization) {
        requireAdmin(authorization);
        ApiDtos.AdminStats s = new ApiDtos.AdminStats();
        s.totalUsers = userRepository.count();
        s.totalStudents = studentRepository.count();
        s.totalQuizzes = quizRepository.count();
        s.totalAttempts = quizAttemptRepository.count();
        s.avgScore = quizAttemptRepository.findAll().stream()
                .filter(a -> a.getTotalMarks() > 0)
                .mapToDouble(a -> a.getScore() * 100.0 / a.getTotalMarks())
                .average().orElse(0);
        s.avgScore = Math.round(s.avgScore * 100.0) / 100.0;
        s.totalBookmarks = bookmarkRepository.count();
        return s;
    }

    @GetMapping("/users")
    public List<Map<String, Object>> users(
            @RequestHeader(value = "Authorization", required = false) String authorization) {
        requireAdmin(authorization);
        return userRepository.findAll().stream().map(u -> Map.<String, Object>of(
                "id", u.getId(),
                "username", u.getUsername(),
                "email", u.getEmail(),
                "fullName", u.getFullName(),
                "role", u.getRole(),
                "xp", u.getXp(),
                "level", u.getLevel(),
                "createdAt", String.valueOf(u.getCreatedAt())
        )).toList();
    }
}