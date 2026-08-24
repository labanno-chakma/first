package com.example.studentmanagement.controller;

import com.example.studentmanagement.dto.ApiDtos;
import com.example.studentmanagement.model.User;
import com.example.studentmanagement.service.AuthService;
import com.example.studentmanagement.service.QuizService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = {"http://localhost:3000", "http://127.0.0.1:3000"})
public class QuizController {

    private final QuizService quizService;
    private final AuthService authService;

    public QuizController(QuizService quizService, AuthService authService) {
        this.quizService = quizService;
        this.authService = authService;
    }

    @GetMapping("/quizzes")
    public List<ApiDtos.QuizCard> list(@RequestParam(required = false) String search,
                                       @RequestParam(required = false) Long categoryId,
                                       @RequestParam(required = false) Long subjectId,
                                       @RequestParam(required = false) String difficulty,
                                       @RequestParam(required = false) String language,
                                       @RequestParam(required = false) String sort) {
        return quizService.listQuizzes(search, categoryId, subjectId, difficulty, language, sort);
    }

    @GetMapping("/quizzes/mine")
    public List<ApiDtos.QuizCard> mine(@RequestHeader(value = "Authorization", required = false) String authorization) {
        User user = authService.requireRole(AuthController.extractToken(authorization), "TEACHER");
        return quizService.listMine(user.getId());
    }

    @GetMapping("/quizzes/{id}")
    public ApiDtos.QuizCard detail(@PathVariable Long id) {
        return quizService.getQuiz(id);
    }

    @GetMapping("/quizzes/{id}/play")
    public ApiDtos.PlayQuizResponse play(@PathVariable Long id) {
        return quizService.getPlayData(id);
    }

    @GetMapping("/quizzes/{id}/practice")
    public ApiDtos.PlayQuizResponse practice(@PathVariable Long id) {
        return quizService.getPracticeData(id);
    }

    @PostMapping("/quizzes")
    public ResponseEntity<ApiDtos.MessageResponse> create(
            @RequestHeader(value = "Authorization", required = false) String authorization,
            @RequestBody ApiDtos.CreateQuizRequest request) {
        User user = authService.requireRole(AuthController.extractToken(authorization), "TEACHER");
        return ResponseEntity.ok(quizService.createQuiz(user.getId(), request));
    }

    @PutMapping("/quizzes/{id}")
    public ResponseEntity<ApiDtos.MessageResponse> update(
            @PathVariable Long id,
            @RequestHeader(value = "Authorization", required = false) String authorization,
            @RequestBody ApiDtos.CreateQuizRequest request) {
        User user = authService.requireRole(AuthController.extractToken(authorization), "TEACHER");
        return ResponseEntity.ok(quizService.updateQuiz(id, user.getId(), request));
    }

    @DeleteMapping("/quizzes/{id}")
    public ResponseEntity<ApiDtos.MessageResponse> delete(
            @PathVariable Long id,
            @RequestHeader(value = "Authorization", required = false) String authorization) {
        User user = authService.getUserByToken(AuthController.extractToken(authorization));
        boolean isAdmin = "ADMIN".equalsIgnoreCase(user.getRole());
        return ResponseEntity.ok(quizService.deleteQuiz(id, user.getId(), isAdmin));
    }

    @PostMapping("/quizzes/{id}/bookmark")
    public ResponseEntity<ApiDtos.MessageResponse> bookmark(
            @PathVariable Long id,
            @RequestHeader(value = "Authorization", required = false) String authorization) {
        User user = authService.getUserByToken(AuthController.extractToken(authorization));
        return ResponseEntity.ok(quizService.toggleBookmark(user.getId(), id));
    }

    @GetMapping("/bookmarks/mine")
    public List<ApiDtos.QuizCard> myBookmarks(
            @RequestHeader(value = "Authorization", required = false) String authorization) {
        User user = authService.getUserByToken(AuthController.extractToken(authorization));
        return quizService.myBookmarks(user.getId());
    }

    @PostMapping("/quizzes/{id}/rate")
    public ResponseEntity<ApiDtos.MessageResponse> rate(
            @PathVariable Long id,
            @RequestHeader(value = "Authorization", required = false) String authorization,
            @RequestBody ApiDtos.RatingRequest request) {
        User user = authService.getUserByToken(AuthController.extractToken(authorization));
        return ResponseEntity.ok(quizService.rate(user.getId(), id, request.rating));
    }
}