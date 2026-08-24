package com.example.studentmanagement.service;

import com.example.studentmanagement.dto.ApiDtos;
import com.example.studentmanagement.model.QuizAttempt;
import com.example.studentmanagement.model.User;
import com.example.studentmanagement.repository.QuizAttemptRepository;
import com.example.studentmanagement.repository.UserRepository;
import com.example.studentmanagement.repository.XpLogRepository;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class LeaderboardService {

    private final UserRepository userRepository;
    private final XpLogRepository xpLogRepository;
    private final QuizAttemptRepository quizAttemptRepository;

    public LeaderboardService(UserRepository userRepository, XpLogRepository xpLogRepository,
                              QuizAttemptRepository quizAttemptRepository) {
        this.userRepository = userRepository;
        this.xpLogRepository = xpLogRepository;
        this.quizAttemptRepository = quizAttemptRepository;
    }

    public List<ApiDtos.LeaderboardEntry> getLeaderboard(String period, int limit) {
        List<User> students = userRepository.findByRole("STUDENT");
        Map<Long, Integer> xpByUser = new HashMap<>();
        if ("week".equalsIgnoreCase(period) || "month".equalsIgnoreCase(period)) {
            LocalDateTime since = "week".equalsIgnoreCase(period)
                    ? LocalDateTime.now().minusDays(7)
                    : LocalDateTime.now().minusDays(30);
            for (Object[] row : xpLogRepository.sumGroupByUserSince(since)) {
                Long userId = (Long) row[0];
                long sum = ((Number) row[1]).longValue();
                xpByUser.put(userId, (int) sum);
            }
        } else {
            for (User u : students) {
                xpByUser.put(u.getId(), u.getXp());
            }
        }

        List<ApiDtos.LeaderboardEntry> entries = students.stream()
                .filter(u -> xpByUser.containsKey(u.getId()))
                .map(u -> {
                    ApiDtos.LeaderboardEntry e = new ApiDtos.LeaderboardEntry();
                    e.username = u.getUsername();
                    e.fullName = u.getFullName();
                    e.xp = xpByUser.getOrDefault(u.getId(), 0);
                    e.level = u.getLevel();
                    e.accuracy = Math.round(quizAttemptRepository.avgAccuracyByUserId(u.getId()) * 100.0) / 100.0;
                    e.quizzesCompleted = quizAttemptRepository.countByUserIdAndStatus(u.getId(), "completed");
                    return e;
                })
                .sorted(Comparator.comparingInt((ApiDtos.LeaderboardEntry e) -> e.xp).reversed())
                .collect(Collectors.toList());

        for (int i = 0; i < entries.size(); i++) {
            entries.get(i).rank = i + 1;
        }
        return entries.subList(0, Math.min(limit, entries.size()));
    }
}