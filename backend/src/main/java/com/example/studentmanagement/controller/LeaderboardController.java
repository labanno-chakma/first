package com.example.studentmanagement.controller;

import com.example.studentmanagement.dto.ApiDtos;
import com.example.studentmanagement.service.LeaderboardService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/leaderboard")
@CrossOrigin(origins = {"http://localhost:3000", "http://127.0.0.1:3000"})
public class LeaderboardController {

    private final LeaderboardService leaderboardService;

    public LeaderboardController(LeaderboardService leaderboardService) {
        this.leaderboardService = leaderboardService;
    }

    @GetMapping
    public List<ApiDtos.LeaderboardEntry> leaderboard(
            @RequestParam(defaultValue = "all") String period,
            @RequestParam(defaultValue = "50") int limit) {
        return leaderboardService.getLeaderboard(period, Math.min(Math.max(limit, 1), 200));
    }
}