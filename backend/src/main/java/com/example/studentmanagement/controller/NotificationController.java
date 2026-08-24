package com.example.studentmanagement.controller;

import com.example.studentmanagement.dto.ApiDtos;
import com.example.studentmanagement.model.Notification;
import com.example.studentmanagement.model.User;
import com.example.studentmanagement.repository.NotificationRepository;
import com.example.studentmanagement.service.AuthService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/notifications")
@CrossOrigin(origins = {"http://localhost:3000", "http://127.0.0.1:3000"})
public class NotificationController {

    private final NotificationRepository notificationRepository;
    private final AuthService authService;

    public NotificationController(NotificationRepository notificationRepository, AuthService authService) {
        this.notificationRepository = notificationRepository;
        this.authService = authService;
    }

    @GetMapping
    public List<ApiDtos.NotificationInfo> list(
            @RequestHeader(value = "Authorization", required = false) String authorization) {
        User user = authService.getUserByToken(AuthController.extractToken(authorization));
        return notificationRepository.findByUserIdOrderByCreatedAtDesc(user.getId()).stream()
                .map(this::toInfo).collect(Collectors.toList());
    }

    @PostMapping("/read-all")
    public ResponseEntity<ApiDtos.MessageResponse> readAll(
            @RequestHeader(value = "Authorization", required = false) String authorization) {
        User user = authService.getUserByToken(AuthController.extractToken(authorization));
        notificationRepository.markAllRead(user.getId());
        return ResponseEntity.ok(new ApiDtos.MessageResponse("All notifications marked as read"));
    }

    @PostMapping("/{id}/read")
    public ResponseEntity<ApiDtos.MessageResponse> read(
            @PathVariable Long id,
            @RequestHeader(value = "Authorization", required = false) String authorization) {
        User user = authService.getUserByToken(AuthController.extractToken(authorization));
        Notification notification = notificationRepository.findById(id)
                .orElseThrow(() -> new com.example.studentmanagement.exception.ResourceNotFoundException("Notification not found"));
        if (!notification.getUserId().equals(user.getId())) {
            throw new IllegalArgumentException("Access denied");
        }
        notification.setRead(true);
        notificationRepository.save(notification);
        return ResponseEntity.ok(new ApiDtos.MessageResponse("Notification marked as read"));
    }

    private ApiDtos.NotificationInfo toInfo(Notification n) {
        ApiDtos.NotificationInfo info = new ApiDtos.NotificationInfo();
        info.id = n.getId();
        info.type = n.getType();
        info.content = n.getContent();
        info.read = n.isRead();
        info.createdAt = n.getCreatedAt();
        return info;
    }
}
