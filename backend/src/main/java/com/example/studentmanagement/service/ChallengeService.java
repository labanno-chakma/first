package com.example.studentmanagement.service;

import com.example.studentmanagement.dto.ApiDtos;
import com.example.studentmanagement.model.Quiz;
import com.example.studentmanagement.model.QuizAttempt;
import com.example.studentmanagement.model.User;
import com.example.studentmanagement.repository.*;
import org.springframework.stereotype.Service;

import java.time.DayOfWeek;
import java.time.LocalDateTime;
import java.time.LocalDate;
import java.time.Month;
import java.time.temporal.TemporalAdjusters;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class ChallengeService {

    public static final double WEEKLY_TARGET_ACCURACY = 60.0;
    public static final int WEEKLY_XP_REWARD = 150;
    public static final int WEEKLY_COIN_REWARD = 75;

    private final QuizRepository quizRepository;
    private final QuizAttemptRepository quizAttemptRepository;
    private final UserRepository userRepository;
    private final XpLogRepository xpLogRepository;
    private final AuthService authService;

    public ChallengeService(QuizRepository quizRepository,
                            QuizAttemptRepository quizAttemptRepository,
                            UserRepository userRepository,
                            XpLogRepository xpLogRepository,
                            AuthService authService) {
        this.quizRepository = quizRepository;
        this.quizAttemptRepository = quizAttemptRepository;
        this.userRepository = userRepository;
        this.xpLogRepository = xpLogRepository;
        this.authService = authService;
    }

    // ---------- Weekly challenge ----------

    public ApiDtos.WeeklyChallenge weeklyChallenge(User me) {
        LocalDateTime weekStart = LocalDate.now()
                .with(TemporalAdjusters.previousOrSame(DayOfWeek.MONDAY)).atStartOfDay();
        String weekId = weekStart.toLocalDate().toString();

        Quiz weeklyQuiz = pickWeeklyQuiz();
        ApiDtos.WeeklyChallenge res = new ApiDtos.WeeklyChallenge();
        res.weekId = weekId;
        res.targetAccuracy = WEEKLY_TARGET_ACCURACY;
        res.xpReward = WEEKLY_XP_REWARD;
        res.coinReward = WEEKLY_COIN_REWARD;
        res.endsAt = weekStart.plusDays(7).minusNanos(1);
        res.claimed = me != null && xpLogRepository.existsByUserIdAndReason(me.getId(), claimKey(weekId));

        if (weeklyQuiz != null) {
            res.quizId = weeklyQuiz.getId();
            res.quizTitle = weeklyQuiz.getTitle();
            List<QuizAttempt> attempts = quizAttemptRepository
                    .findByQuizIdAndStatusAndSubmittedAtGreaterThanEqual(weeklyQuiz.getId(), "completed", weekStart);

            double best = 0;
            Map<Long, Double> bestByUser = new HashMap<>();
            for (QuizAttempt a : attempts) {
                bestByUser.merge(a.getUserId(), a.getAccuracy(), Math::max);
                if (me != null && a.getUserId().equals(me.getId()) && a.getAccuracy() > best) {
                    best = a.getAccuracy();
                }
            }
            res.myBestAccuracy = Math.round(best * 100.0) / 100.0;
            res.completed = res.myBestAccuracy >= WEEKLY_TARGET_ACCURACY;

            Map<Long, User> usersById = userRepository.findAllById(bestByUser.keySet()).stream()
                    .collect(Collectors.toMap(User::getId, u -> u));
            res.leaderboard = bestByUser.entrySet().stream()
                    .map(e -> {
                        User u = usersById.get(e.getKey());
                        if (u == null || !u.isPublicProfile()) return null;
                        return entry(e.getValue(), u);
                    })
                    .filter(Objects::nonNull)
                    .sorted(Comparator.comparingDouble((ApiDtos.TournamentEntry t) -> t.score).reversed())
                    .limit(10)
                    .collect(Collectors.toList());
            for (int i = 0; i < res.leaderboard.size(); i++) {
                res.leaderboard.get(i).rank = i + 1;
            }
        }
        return res;
    }

    public ApiDtos.MessageResponse claimWeekly(User user) {
        ApiDtos.WeeklyChallenge wc = weeklyChallenge(user);
        if (wc.claimed) {
            throw new IllegalArgumentException("This week's reward is already claimed");
        }
        if (!wc.completed) {
            throw new IllegalArgumentException("Score at least " + (int) WEEKLY_TARGET_ACCURACY
                    + "% on this week's challenge quiz first");
        }
        authService.addXp(user.getId(), WEEKLY_XP_REWARD, claimKey(wc.weekId));
        authService.addCoins(user.getId(), WEEKLY_COIN_REWARD, "Weekly challenge reward");
        return new ApiDtos.MessageResponse("+" + WEEKLY_XP_REWARD + " XP and +" + WEEKLY_COIN_REWARD + " coins claimed!");
    }

    private String claimKey(String weekId) {
        return "Weekly challenge reward " + weekId;
    }

    /** Deterministic quiz of the week: featured first, then most attempted, then newest. */
    private Quiz pickWeeklyQuiz() {
        List<Quiz> quizzes = quizRepository.findByStatusAndVisibilityOrderByFeaturedDescCreatedAtDesc("published", "public");
        if (quizzes.isEmpty()) return null;
        int index = Math.floorMod(LocalDate.now().getDayOfYear() / 7, quizzes.size());
        quizzes.sort(Comparator.comparingInt(Quiz::getAttemptCount).reversed());
        return quizzes.get(index % quizzes.size());
    }

    // ---------- Monthly tournament ----------

    public ApiDtos.MonthlyTournament monthlyTournament(User me) {
        LocalDate today = LocalDate.now();
        LocalDateTime monthStart = today.withDayOfMonth(1).atStartOfDay();
        LocalDateTime monthEnd = monthStart.plusMonths(1).minusNanos(1);

        Map<Long, Long> xpByUser = new HashMap<>();
        for (Object[] row : xpLogRepository.sumGroupByUserSince(monthStart)) {
            xpByUser.put((Long) row[0], ((Number) row[1]).longValue());
        }

        Map<Long, User> usersById = userRepository.findAll().stream()
                .filter(u -> u.getRole() == null || !"TEACHER".equalsIgnoreCase(u.getRole()))
                .collect(Collectors.toMap(User::getId, u -> u));

        List<ApiDtos.TournamentEntry> ranked = xpByUser.entrySet().stream()
                .map(e -> {
                    User u = usersById.get(e.getKey());
                    if (u == null) return null;
                    if (!u.isPublicProfile()) return null;
                    return entry(e.getValue().doubleValue(), u);
                })
                .filter(Objects::nonNull)
                .sorted(Comparator.comparingDouble((ApiDtos.TournamentEntry t) -> t.score).reversed())
                .collect(Collectors.toList());

        ApiDtos.MonthlyTournament res = new ApiDtos.MonthlyTournament();
        res.monthLabel = Month.from(today).name().charAt(0)
                + Month.from(today).name().substring(1).toLowerCase() + " " + today.getYear();
        res.endsAt = monthEnd;
        res.totalPlayers = ranked.size();
        res.prizeCoinsFirst = 300;
        res.prizeCoinsSecond = 200;
        res.prizeCoinsThird = 100;

        int myRank = 0;
        long myXp = 0;
        for (int i = 0; i < ranked.size(); i++) {
            ApiDtos.TournamentEntry entry = ranked.get(i);
            entry.rank = i + 1;
            if (i < 20) res.standings.add(entry);
            if (me != null && me.getUsername().equals(entry.username)) {
                myRank = entry.rank;
                myXp = (long) entry.score;
            }
        }
        res.myRank = myRank;
        res.myXp = myXp;
        return res;
    }

    private ApiDtos.TournamentEntry entry(double score, User u, Integer rankPlaceholder) {
        ApiDtos.TournamentEntry e = new ApiDtos.TournamentEntry();
        e.username = u.getUsername();
        e.fullName = u.getFullName();
        e.xp = u.getXp();
        e.level = u.getLevel();
        com.example.studentmanagement.util.Rank.Tier tier =
                com.example.studentmanagement.util.Rank.forLevel(u.getLevel());
        e.rankName = tier.name;
        e.rankIcon = tier.icon;
        e.score = Math.round(score * 100.0) / 100.0;
        return e;
    }
}
