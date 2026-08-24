package com.example.studentmanagement.dto;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

/**
 * Consolidated response/request DTOs.
 */
public final class ApiDtos {

    private ApiDtos() {}

    // ---------- Auth ----------

    public static class RegisterRequest {
        public String username;
        public String email;
        public String password;
        public String fullName;
        public String role;
    }

    public static class LoginRequest {
        public String username;
        public String password;
    }

    public static class AuthResponse {
        public Long id;
        public String username;
        public String fullName;
        public String email;
        public String role;
        public int xp;
        public int level;
        public int coins;
        public String rankName;
        public String rankIcon;
        public String token;
    }

    public static class MessageResponse {
        public String message;
        public MessageResponse(String message) { this.message = message; }
    }

    public static class ProfileResponse {
        public Long id;
        public String username;
        public String fullName;
        public String email;
        public String role;
        public String avatar;
        public int xp;
        public int level;
        public int currentStreak;
        public int longestStreak;
        public int dailyGoal;
        public boolean publicProfile;
        public String country;
        public String school;
        public LocalDateTime createdAt;
    }

    public static class UpdateProfileRequest {
        public String fullName;
        public String avatar;
        public String country;
        public String school;
        public Integer dailyGoal;
        public Boolean publicProfile;
    }

    public static class ChangePasswordRequest {
        public String currentPassword;
        public String newPassword;
    }

    public static class NotificationInfo {
        public Long id;
        public String type;
        public String content;
        public boolean read;
        public LocalDateTime createdAt;
    }

    // ---------- Discovery ----------

    public static class QuizCard {
        public Long id;
        public String title;
        public String description;
        public String thumbnail;
        public String categoryName;
        public String categoryIcon;
        public String subjectName;
        public String difficulty;
        public String language;
        public int timeLimitMinutes;
        public int passingScore;
        public long questionCount;
        public int attemptCount;
        public double avgScore;
        public double avgRating;
        public long ratingCount;
        public String teacherName;
        public boolean featured;
        public String tags;
        public LocalDateTime createdAt;
    }

    public static class CategoryCard {
        public Long id;
        public String name;
        public String slug;
        public String icon;
        public String description;
        public long quizCount;
    }

    public static class SubjectCard {
        public Long id;
        public Long categoryId;
        public String name;
        public String slug;
    }

    // ---------- Quiz Play ----------

    public static class PlayOption {
        public Long id;
        public String text;
        public int position;
        public boolean correct;
    }

    public static class PlayQuestion {
        public Long id;
        public String text;
        public String type;
        public int points;
        public String difficulty;
        public String explanation;
        public List<PlayOption> options = new ArrayList<>();
    }

    public static class PlayQuizResponse {
        public Long quizId;
        public String title;
        public String description;
        public int timeLimitMinutes;
        public int passingScore;
        public String difficulty;
        public int totalQuestions;
        public int totalMarks;
        public List<PlayQuestion> questions = new ArrayList<>();
    }

    // ---------- Submit ----------

    public static class SubmitAnswer {
        public Long questionId;
        public Long optionId;
        public String answerText;
    }

    public static class SubmitRequest {
        public Long quizId;
        public int timeTakenSeconds;
        public List<SubmitAnswer> answers = new ArrayList<>();
    }

    public static class RatingRequest {
        public int rating;
    }

    public static class ReviewItem {
        public Long questionId;
        public String questionText;
        public String questionType;
        public String yourAnswer;
        public String correctAnswer;
        public boolean correct;
        public int pointsEarned;
        public int points;
        public String explanation;
    }

    public static class AttemptResult {
        public Long attemptId;
        public Long quizId;
        public String quizTitle;
        public int score;
        public int totalMarks;
        public double percentage;
        public int correctCount;
        public int incorrectCount;
        public int skippedCount;
        public double accuracy;
        public int timeTakenSeconds;
        public int xpEarned;
        public int coinsEarned;
        public boolean passed;
        public List<ReviewItem> review = new ArrayList<>();
        public List<String> newAchievements = new ArrayList<>();
    }

    public static class AttemptSummary {
        public Long attemptId;
        public Long quizId;
        public String quizTitle;
        public String categoryName;
        public int score;
        public int totalMarks;
        public double accuracy;
        public int xpEarned;
        public String status;
        public LocalDateTime submittedAt;
    }

    // ---------- Dashboard ----------

    public static class DashboardResponse {
        public String username;
        public String fullName;
        public int xp;
        public int level;
        public int coins;
        public String rankName;
        public String rankIcon;
        public RankInfo rank;
        public int currentStreak;
        public int longestStreak;
        public long quizzesCompleted;
        public long questionsAnswered;
        public double avgAccuracy;
        public int dailyGoal;
        public long todayQuizzesDone;
        public int xpToNextLevel;
        public int xpIntoLevel;
        public List<AttemptSummary> recentAttempts = new ArrayList<>();
        public List<TopicStat> weakTopics = new ArrayList<>();
        public List<TopicStat> strongTopics = new ArrayList<>();
        public List<AchievementInfo> achievements = new ArrayList<>();
        public List<XpInfo> xpHistory = new ArrayList<>();
    }

    public static class TopicStat {
        public String topic;
        public double avgAccuracy;
        public long attempts;
    }

    public static class AchievementInfo {
        public Long id;
        public String name;
        public String description;
        public String icon;
        public boolean unlocked;
        public LocalDateTime unlockedAt;
    }

    public static class XpInfo {
        public int amount;
        public String reason;
        public LocalDateTime createdAt;
    }

    // ---------- Gamification ----------

    public static class RankInfo {
        public String name;
        public String icon;
        public String color;
        public int minLevel;
        public int maxLevel;
        public String nextName;
        public String nextIcon;
        public int levelsToNext;
    }

    // ---------- Leaderboard ----------

    public static class LeaderboardEntry {
        public int rank;
        public String username;
        public String fullName;
        public int xp;
        public int level;
        public String rankName;
        public String rankIcon;
        public double accuracy;
        public long quizzesCompleted;
    }

    // ---------- Challenges & Tournaments ----------

    public static class WeeklyChallenge {
        public String weekId;
        public Long quizId;
        public String quizTitle;
        public int questionCount;
        public int timeLimitMinutes;
        public double targetAccuracy;
        public double myBestAccuracy;
        public boolean completed;
        public boolean claimed;
        public int xpReward;
        public int coinReward;
        public LocalDateTime endsAt;
        public List<TournamentEntry> leaderboard = new ArrayList<>();
    }

    public static class MonthlyTournament {
        public String monthLabel;
        public LocalDateTime endsAt;
        public int myRank;
        public long myXp;
        public int totalPlayers;
        public int prizeCoinsFirst;
        public int prizeCoinsSecond;
        public int prizeCoinsThird;
        public List<TournamentEntry> standings = new ArrayList<>();
    }

    public static class TournamentEntry {
        public int rank;
        public String username;
        public String fullName;
        public int xp;
        public int level;
        public String rankName;
        public String rankIcon;
        public double score;
    }

    // ---------- Quiz Creation ----------

    public static class OptionRequest {
        public String text;
        public boolean correct;
    }

    public static class QuestionRequest {
        public String text;
        public String type = "mcq";
        public String explanation;
        public String difficulty = "Easy";
        public int points = 1;
        public List<OptionRequest> options = new ArrayList<>();
    }

    public static class CreateQuizRequest {
        public String title;
        public String description;
        public Long categoryId;
        public Long subjectId;
        public Long topicId;
        public String difficulty = "Easy";
        public String language = "English";
        public int timeLimitMinutes = 10;
        public int passingScore = 50;
        public String visibility = "public";
        public String tags;
        public String status = "published";
        public List<QuestionRequest> questions = new ArrayList<>();
    }

    // ---------- Classes ----------

    public static class CreateClassRequest {
        public String name;
        public String description;
    }

    public static class ClassMemberRequest {
        public Long studentId;
    }

    public static class ClassInfo {
        public Long id;
        public String name;
        public String description;
        public String code;
        public long memberCount;
        public List<MemberInfo> members = new ArrayList<>();
    }

    public static class MemberInfo {
        public Long id;
        public String username;
        public String fullName;
        public int xp;
        public int level;
        public long quizzesCompleted;
        public double avgAccuracy;
    }

    // ---------- Admin ----------

    public static class AdminStats {
        public long totalUsers;
        public long totalStudents;
        public long totalQuizzes;
        public long totalAttempts;
        public double avgScore;
        public long totalBookmarks;
    }
}