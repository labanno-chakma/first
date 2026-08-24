package com.example.studentmanagement.service;

import com.example.studentmanagement.dto.ApiDtos;
import com.example.studentmanagement.model.*;
import com.example.studentmanagement.repository.*;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class DashboardService {

    private final QuizAttemptRepository quizAttemptRepository;
    private final QuestionRepository questionRepository;
    private final TopicRepository topicRepository;
    private final QuizRepository quizRepository;
    private final AchievementRepository achievementRepository;
    private final UserAchievementRepository userAchievementRepository;
    private final XpLogRepository xpLogRepository;

    public DashboardService(QuizAttemptRepository quizAttemptRepository, QuestionRepository questionRepository,
                            TopicRepository topicRepository, QuizRepository quizRepository,
                            AchievementRepository achievementRepository,
                            UserAchievementRepository userAchievementRepository,
                            XpLogRepository xpLogRepository) {
        this.quizAttemptRepository = quizAttemptRepository;
        this.questionRepository = questionRepository;
        this.topicRepository = topicRepository;
        this.quizRepository = quizRepository;
        this.achievementRepository = achievementRepository;
        this.userAchievementRepository = userAchievementRepository;
        this.xpLogRepository = xpLogRepository;
    }

    public ApiDtos.DashboardResponse build(User user) {
        ApiDtos.DashboardResponse res = new ApiDtos.DashboardResponse();
        res.username = user.getUsername();
        res.fullName = user.getFullName();
        res.xp = user.getXp();
        res.level = user.getLevel();
        res.currentStreak = user.getCurrentStreak();
        res.longestStreak = user.getLongestStreak();
        res.quizzesCompleted = quizAttemptRepository.countByUserIdAndStatus(user.getId(), "completed");
        res.questionsAnswered = quizAttemptRepository.sumAnsweredByUserId(user.getId());
        res.avgAccuracy = Math.round(quizAttemptRepository.avgAccuracyByUserId(user.getId()) * 100.0) / 100.0;
        res.dailyGoal = user.getDailyGoal();
        res.todayQuizzesDone = quizAttemptRepository
                .findByUserIdAndStatusOrderByStartedAtDesc(user.getId(), "completed").stream()
                .filter(a -> a.getStartedAt() != null
                        && a.getStartedAt().toLocalDate().equals(LocalDate.now()))
                .count();
        int levelBase = (user.getLevel() - 1) * 500;
        res.xpIntoLevel = user.getXp() - levelBase;
        res.xpToNextLevel = Math.max(0, 500 - res.xpIntoLevel);

        res.recentAttempts = recentAttempts(user.getId());
        res.achievements = achievements(user.getId());

        Map<Long, List<ApiDtos.TopicStat>> topicMap = topicStats(user.getId());
        List<ApiDtos.TopicStat> sorted = topicMap.values().stream()
                .flatMap(List::stream)
                .sorted(Comparator.comparingDouble((ApiDtos.TopicStat t) -> t.avgAccuracy))
                .collect(Collectors.toList());
        res.weakTopics = sorted.stream().filter(t -> t.avgAccuracy < 50).limit(4).collect(Collectors.toList());
        res.strongTopics = new ArrayList<>(sorted.stream().filter(t -> t.avgAccuracy >= 70)
                .sorted(Comparator.comparingDouble((ApiDtos.TopicStat t) -> t.avgAccuracy).reversed())
                .limit(4).collect(Collectors.toList()));

        res.xpHistory = xpLogRepository.findByUserIdOrderByCreatedAtDesc(user.getId()).stream()
                .limit(20).map(x -> {
                    ApiDtos.XpInfo info = new ApiDtos.XpInfo();
                    info.amount = x.getAmount();
                    info.reason = x.getReason();
                    info.createdAt = x.getCreatedAt();
                    return info;
                }).collect(Collectors.toList());

        return res;
    }

    private List<ApiDtos.AttemptSummary> recentAttempts(Long userId) {
        Map<Long, String> quizTitles = quizRepository.findAll().stream()
                .collect(Collectors.toMap(Quiz::getId, Quiz::getTitle));
        return quizAttemptRepository
                .findRecentByUserId(userId, PageRequest.of(0, 6)).stream()
                .map(a -> {
                    ApiDtos.AttemptSummary s = new ApiDtos.AttemptSummary();
                    s.attemptId = a.getId();
                    s.quizId = a.getQuizId();
                    s.quizTitle = quizTitles.getOrDefault(a.getQuizId(), "Deleted quiz");
                    s.score = a.getScore();
                    s.totalMarks = a.getTotalMarks();
                    s.accuracy = a.getAccuracy();
                    s.xpEarned = a.getXpEarned();
                    s.status = a.getStatus();
                    s.submittedAt = a.getStartedAt();
                    return s;
                }).collect(Collectors.toList());
    }

    private List<ApiDtos.AchievementInfo> achievements(Long userId) {
        Set<Long> unlockedIds = userAchievementRepository.findByUserIdOrderByUnlockedAtDesc(userId).stream()
                .map(UserAchievement::getAchievementId).collect(Collectors.toSet());
        Map<Long, LocalDateTime> unlockedAt = userAchievementRepository.findByUserIdOrderByUnlockedAtDesc(userId).stream()
                .collect(Collectors.toMap(UserAchievement::getAchievementId, UserAchievement::getUnlockedAt));
        return achievementRepository.findAllByOrderByIdAsc().stream().map(a -> {
            ApiDtos.AchievementInfo info = new ApiDtos.AchievementInfo();
            info.id = a.getId();
            info.name = a.getName();
            info.description = a.getDescription();
            info.icon = a.getIcon();
            info.unlocked = unlockedIds.contains(a.getId());
            info.unlockedAt = unlockedAt.get(a.getId());
            return info;
        }).collect(Collectors.toList());
    }

    private Map<Long, List<ApiDtos.TopicStat>> topicStats(Long userId) {
        Map<Long, Topic> topicById = topicRepository.findAll().stream()
                .collect(Collectors.toMap(Topic::getId, t -> t));
        Map<Long, List<ApiDtos.TopicStat>> map = new HashMap<>();
        for (Object[] row : quizAttemptRepository.topicStats(userId)) {
            Long topicId = (Long) row[0];
            long attempts = ((Number) row[1]).longValue();
            double avg = ((Number) row[2]).doubleValue();
            Topic topic = topicById.get(topicId);
            if (topic == null) continue;
            ApiDtos.TopicStat stat = new ApiDtos.TopicStat();
            stat.topic = topic.getName();
            stat.attempts = attempts;
            stat.avgAccuracy = Math.round(avg * 100.0) / 100.0;
            map.computeIfAbsent(topicId, k -> new ArrayList<>()).add(stat);
        }
        return map;
    }
}