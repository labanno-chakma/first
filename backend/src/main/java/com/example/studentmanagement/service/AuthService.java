package com.example.studentmanagement.service;

import com.example.studentmanagement.dto.ApiDtos;
import com.example.studentmanagement.exception.ResourceNotFoundException;
import com.example.studentmanagement.model.Achievement;
import com.example.studentmanagement.model.CoinLog;
import com.example.studentmanagement.model.User;
import com.example.studentmanagement.model.UserAchievement;
import com.example.studentmanagement.model.XpLog;
import com.example.studentmanagement.repository.*;
import com.example.studentmanagement.util.HashUtil;
import com.example.studentmanagement.util.Rank;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final XpLogRepository xpLogRepository;
    private final CoinLogRepository coinLogRepository;
    private final AchievementRepository achievementRepository;
    private final UserAchievementRepository userAchievementRepository;
    private final QuizAttemptRepository quizAttemptRepository;
    private final NotificationRepository notificationRepository;

    public AuthService(UserRepository userRepository, XpLogRepository xpLogRepository,
                       CoinLogRepository coinLogRepository,
                       AchievementRepository achievementRepository,
                       UserAchievementRepository userAchievementRepository,
                       QuizAttemptRepository quizAttemptRepository,
                       NotificationRepository notificationRepository) {
        this.userRepository = userRepository;
        this.xpLogRepository = xpLogRepository;
        this.coinLogRepository = coinLogRepository;
        this.achievementRepository = achievementRepository;
        this.userAchievementRepository = userAchievementRepository;
        this.quizAttemptRepository = quizAttemptRepository;
        this.notificationRepository = notificationRepository;
    }

    public ApiDtos.AuthResponse register(ApiDtos.RegisterRequest req) {
        if (req.username == null || req.username.isBlank()
                || req.email == null || req.email.isBlank()
                || req.password == null || req.password.isBlank()
                || req.fullName == null || req.fullName.isBlank()) {
            throw new IllegalArgumentException("Username, email, password and full name are required");
        }
        if (userRepository.existsByUsername(req.username.trim())) {
            throw new IllegalArgumentException("Username already taken");
        }
        if (userRepository.existsByEmail(req.email.trim().toLowerCase())) {
            throw new IllegalArgumentException("Email already registered");
        }
        String role = req.role != null ? req.role.toUpperCase() : "STUDENT";
        if (!role.equals("STUDENT") && !role.equals("TEACHER")) {
            role = "STUDENT";
        }
        User user = new User();
        user.setUsername(req.username.trim());
        user.setEmail(req.email.trim().toLowerCase());
        user.setPasswordHash(HashUtil.sha256(req.password));
        user.setFullName(req.fullName.trim());
        user.setRole(role);
        user.setXp(0);
        user.setLevel(1);
        user.setCoins(25);
        user.setAuthToken(UUID.randomUUID().toString().replace("-", ""));
        user = userRepository.save(user);

        CoinLog welcome = new CoinLog();
        welcome.setUserId(user.getId());
        welcome.setAmount(25);
        welcome.setReason("Welcome bonus");
        coinLogRepository.save(welcome);

        return toAuthResponse(user);
    }

    public ApiDtos.AuthResponse login(ApiDtos.LoginRequest req) {
        User user = userRepository.findByUsername(req.username)
                .or(() -> userRepository.findByEmail(req.username))
                .orElseThrow(() -> new ResourceNotFoundException("Invalid username or password"));
        if (!HashUtil.sha256(req.password).equals(user.getPasswordHash())) {
            throw new ResourceNotFoundException("Invalid username or password");
        }
        user.setAuthToken(UUID.randomUUID().toString().replace("-", ""));
        user = userRepository.save(user);
        return toAuthResponse(user);
    }

    public void logout(String token) {
        User user = getUserByToken(token);
        user.setAuthToken(null);
        userRepository.save(user);
    }

    public User getUserByToken(String token) {
        if (token == null || token.isBlank()) {
            throw new IllegalArgumentException("Authentication required");
        }
        return userRepository.findByAuthToken(token)
                .orElseThrow(() -> new ResourceNotFoundException("Invalid or expired session"));
    }

    public User getUserById(Long id) {
        return userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + id));
    }

    public User requireRole(String token, String role) {
        User user = getUserByToken(token);
        if (!role.equalsIgnoreCase(user.getRole())) {
            throw new IllegalArgumentException("Access denied: " + role + " role required");
        }
        return user;
    }

    private ApiDtos.AuthResponse toAuthResponse(User user) {
        ApiDtos.AuthResponse res = new ApiDtos.AuthResponse();
        res.id = user.getId();
        res.username = user.getUsername();
        res.fullName = user.getFullName();
        res.email = user.getEmail();
        res.role = user.getRole();
        res.xp = user.getXp();
        res.level = user.getLevel();
        res.coins = user.getCoins();
        Rank.Tier tier = Rank.forLevel(user.getLevel());
        res.rankName = tier.name;
        res.rankIcon = tier.icon;
        res.token = user.getAuthToken();
        return res;
    }

    // ---------- Gamification helpers ----------

    public int levelFromXp(int xp) {
        return xp / 500 + 1;
    }

    public int addXp(Long userId, int amount, String reason) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + userId));
        user.setXp(user.getXp() + amount);
        user.setLevel(levelFromXp(user.getXp()));
        userRepository.save(user);

        XpLog log = new XpLog();
        log.setUserId(userId);
        log.setAmount(amount);
        log.setReason(reason);
        xpLogRepository.save(log);
        return user.getLevel();
    }

    public void addCoins(Long userId, int amount, String reason) {
        if (amount <= 0) return;
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + userId));
        user.setCoins(user.getCoins() + amount);
        userRepository.save(user);

        CoinLog log = new CoinLog();
        log.setUserId(userId);
        log.setAmount(amount);
        log.setReason(reason);
        coinLogRepository.save(log);
    }

    /**
     * Updates the daily streak. Returns true when this is a new active day
     * (first activity today), so callers can award a one-time daily bonus.
     */
    public boolean updateStreak(User user) {
        LocalDate today = LocalDate.now();
        if (user.getLastQuizDate() != null && user.getLastQuizDate().equals(today)) {
            return false;
        }
        if (user.getLastQuizDate() != null && user.getLastQuizDate().equals(today.minusDays(1))) {
            user.setCurrentStreak(user.getCurrentStreak() + 1);
        } else {
            user.setCurrentStreak(1);
        }
        if (user.getCurrentStreak() > user.getLongestStreak()) {
            user.setLongestStreak(user.getCurrentStreak());
        }
        user.setLastQuizDate(today);
        userRepository.save(user);
        return true;
    }

    public List<String> checkAchievements(Long userId) {
        List<String> unlocked = new ArrayList<>();
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + userId));
        for (Achievement achievement : achievementRepository.findAllByOrderByIdAsc()) {
            if (userAchievementRepository.existsByUserIdAndAchievementId(userId, achievement.getId())) {
                continue;
            }
            if (isConditionMet(user, achievement)) {
                UserAchievement ua = new UserAchievement();
                ua.setUserId(userId);
                ua.setAchievementId(achievement.getId());
                userAchievementRepository.save(ua);
                addXp(userId, achievement.getXpReward(), "Achievement: " + achievement.getName());
                addCoins(userId, 25, "Badge unlocked: " + achievement.getName());

                com.example.studentmanagement.model.Notification notification =
                        new com.example.studentmanagement.model.Notification();
                notification.setUserId(userId);
                notification.setType("achievement");
                notification.setContent("Achievement unlocked: " + achievement.getName()
                        + " (+" + achievement.getXpReward() + " XP)");
                notificationRepository.save(notification);
                unlocked.add(achievement.getName());
            }
        }
        return unlocked;
    }

    private boolean isConditionMet(User user, Achievement achievement) {
        switch (achievement.getConditionType()) {
            case "quizzes_completed":
                return quizAttemptRepository.countByUserIdAndStatus(user.getId(), "completed") >= achievement.getConditionValue();
            case "questions_answered":
                return quizAttemptRepository.sumAnsweredByUserId(user.getId()) >= achievement.getConditionValue();
            case "streak_days":
                return user.getCurrentStreak() >= achievement.getConditionValue();
            case "perfect_score":
                return quizAttemptRepository.countPerfectByUserId(user.getId()) >= achievement.getConditionValue();
            case "fast_solver":
                return quizAttemptRepository.countFastByUserId(user.getId()) >= achievement.getConditionValue();
            case "category_quizzes":
                return quizAttemptRepository.countCompletedInCategory(user.getId(), (long) achievement.getConditionValue()) >= 3;
            default:
                return false;
        }
    }
}