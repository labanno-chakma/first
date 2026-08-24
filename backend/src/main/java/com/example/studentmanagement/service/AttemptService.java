package com.example.studentmanagement.service;

import com.example.studentmanagement.dto.ApiDtos;
import com.example.studentmanagement.exception.ResourceNotFoundException;
import com.example.studentmanagement.model.*;
import com.example.studentmanagement.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class AttemptService {

    private final QuizRepository quizRepository;
    private final QuestionRepository questionRepository;
    private final QuestionOptionRepository questionOptionRepository;
    private final QuizAttemptRepository quizAttemptRepository;
    private final AttemptAnswerRepository attemptAnswerRepository;
    private final CategoryRepository categoryRepository;
    private final NotificationRepository notificationRepository;
    private final AuthService authService;

    public AttemptService(QuizRepository quizRepository, QuestionRepository questionRepository,
                          QuestionOptionRepository questionOptionRepository,
                          QuizAttemptRepository quizAttemptRepository,
                          AttemptAnswerRepository attemptAnswerRepository,
                          CategoryRepository categoryRepository,
                          NotificationRepository notificationRepository,
                          AuthService authService) {
        this.quizRepository = quizRepository;
        this.questionRepository = questionRepository;
        this.questionOptionRepository = questionOptionRepository;
        this.quizAttemptRepository = quizAttemptRepository;
        this.attemptAnswerRepository = attemptAnswerRepository;
        this.categoryRepository = categoryRepository;
        this.notificationRepository = notificationRepository;
        this.authService = authService;
    }

    @Transactional
    public ApiDtos.AttemptResult submit(Long userId, ApiDtos.SubmitRequest req) {
        Quiz quiz = quizRepository.findById(req.quizId)
                .orElseThrow(() -> new ResourceNotFoundException("Quiz not found: " + req.quizId));
        List<Question> questions = questionRepository.findByQuizIdOrderByPositionAsc(quiz.getId());
        if (questions.isEmpty()) {
            throw new IllegalArgumentException("This quiz has no questions");
        }

        List<Long> questionIds = questions.stream().map(Question::getId).collect(Collectors.toList());
        Map<Long, QuestionOption> correctByQuestion = new HashMap<>();
        for (QuestionOption o : questionOptionRepository.findByQuestionIdInOrderByPositionAsc(questionIds)) {
            if (o.isCorrect()) {
                correctByQuestion.putIfAbsent(o.getQuestionId(), o);
            }
        }
        Map<Long, List<QuestionOption>> allOptionsByQuestion = questionOptionRepository
                .findByQuestionIdInOrderByPositionAsc(questionIds).stream()
                .collect(Collectors.groupingBy(QuestionOption::getQuestionId));
        Map<Long, Question> questionById = questions.stream()
                .collect(Collectors.toMap(Question::getId, q -> q));

        Map<Long, ApiDtos.SubmitAnswer> submitted = new HashMap<>();
        if (req.answers != null) {
            for (ApiDtos.SubmitAnswer a : req.answers) {
                submitted.put(a.questionId, a);
            }
        }

        QuizAttempt attempt = new QuizAttempt();
        attempt.setQuizId(quiz.getId());
        attempt.setUserId(userId);
        attempt.setStatus("completed");
        attempt.setTotalMarks(questions.stream().mapToInt(Question::getPoints).sum());
        attempt.setTimeTakenSeconds(Math.max(0, req.timeTakenSeconds));
        attempt.setSubmittedAt(LocalDateTime.now());
        attempt = quizAttemptRepository.save(attempt);

        int score = 0;
        int correct = 0;
        int incorrect = 0;
        int skipped = 0;
        List<ApiDtos.ReviewItem> review = new ArrayList<>();
        int totalAnswered = 0;

        for (Question question : questions) {
            ApiDtos.SubmitAnswer answer = submitted.get(question.getId());
            QuestionOption correctOption = correctByQuestion.get(question.getId());

            String yourAnswer = null;
            String correctAnswerText = correctOption != null ? correctOption.getOptionText() : null;
            boolean isCorrect = false;
            Long selectedOptionId = null;

            if (answer == null || (answer.optionId == null && (answer.answerText == null || answer.answerText.isBlank()))) {
                skipped++;
            } else {
                totalAnswered++;
                selectedOptionId = answer.optionId;
                if ("fill_blank".equals(question.getQuestionType())) {
                    yourAnswer = answer.answerText == null ? "" : answer.answerText.trim();
                    isCorrect = correctAnswerText != null
                            && correctAnswerText.trim().equalsIgnoreCase(yourAnswer);
                } else if (answer.optionId != null) {
                    yourAnswer = allOptionsByQuestion.getOrDefault(question.getId(), List.of()).stream()
                            .filter(o -> o.getId().equals(answer.optionId))
                            .map(QuestionOption::getOptionText)
                            .findFirst().orElse(null);
                    isCorrect = correctOption != null && answer.optionId.equals(correctOption.getId());
                }
                if (isCorrect) {
                    correct++;
                    score += question.getPoints();
                } else {
                    incorrect++;
                }
            }

            AttemptAnswer answerRow = new AttemptAnswer();
            answerRow.setAttemptId(attempt.getId());
            answerRow.setQuestionId(question.getId());
            answerRow.setOptionId(selectedOptionId);
            answerRow.setAnswerText(yourAnswer);
            answerRow.setCorrect(isCorrect);
            answerRow.setPointsEarned(isCorrect ? question.getPoints() : 0);
            attemptAnswerRepository.save(answerRow);

            ApiDtos.ReviewItem item = new ApiDtos.ReviewItem();
            item.questionId = question.getId();
            item.questionText = question.getQuestionText();
            item.questionType = question.getQuestionType();
            item.yourAnswer = yourAnswer;
            item.correctAnswer = correctAnswerText;
            item.correct = isCorrect;
            item.pointsEarned = isCorrect ? question.getPoints() : 0;
            item.points = question.getPoints();
            item.explanation = question.getExplanation();
            review.add(item);
        }

        attempt.setScore(score);
        attempt.setCorrectCount(correct);
        attempt.setIncorrectCount(incorrect);
        attempt.setSkippedCount(skipped);
        attempt.setAccuracy(questions.isEmpty() ? 0 : Math.round(correct * 10000.0 / questions.size()) / 100.0);
        attempt.setXpEarned(computeXp(correct, score, attempt.getAccuracy()));
        attempt = quizAttemptRepository.save(attempt);

        // Update quiz stats
        quiz.setAttemptCount(quiz.getAttemptCount() + 1);
        double newAvg = (quiz.getAvgScore() * (quiz.getAttemptCount() - 1) + attempt.getAccuracy()) / quiz.getAttemptCount();
        quiz.setAvgScore(Math.round(newAvg * 100.0) / 100.0);
        quizRepository.save(quiz);

        // Gamification
        authService.addXp(userId, attempt.getXpEarned(), "Completed quiz: " + quiz.getTitle());
        User user = authService.getUserById(userId);
        boolean newActiveDay = authService.updateStreak(user);

        boolean passed = resultPassed(score, attempt.getTotalMarks(), quiz.getPassingScore());
        int quizCoins = correct * 2 + (passed ? 5 : 0);
        int coinsEarned = quizCoins + (newActiveDay ? 10 : 0);
        if (quizCoins > 0) {
            authService.addCoins(userId, quizCoins, "Quiz reward: " + quiz.getTitle());
        }
        if (newActiveDay) {
            authService.addCoins(userId, 10, "Daily active bonus (streak day " + user.getCurrentStreak() + ")");
        }
        List<String> newAchievements = authService.checkAchievements(userId);

        com.example.studentmanagement.model.Notification notification = new com.example.studentmanagement.model.Notification();
        notification.setUserId(userId);
        notification.setType("quiz_result");
        notification.setContent("You scored " + score + "/" + attempt.getTotalMarks() + " on \"" + quiz.getTitle() + "\""
                + (resultPassed(score, attempt.getTotalMarks(), quiz.getPassingScore()) ? " - Passed!" : ""));
        notificationRepository.save(notification);

        ApiDtos.AttemptResult result = new ApiDtos.AttemptResult();
        result.attemptId = attempt.getId();
        result.quizId = quiz.getId();
        result.quizTitle = quiz.getTitle();
        result.score = attempt.getScore();
        result.totalMarks = attempt.getTotalMarks();
        result.percentage = attempt.getTotalMarks() == 0 ? 0
                : Math.round(attempt.getScore() * 10000.0 / attempt.getTotalMarks()) / 100.0;
        result.correctCount = correct;
        result.incorrectCount = incorrect;
        result.skippedCount = skipped;
        result.accuracy = attempt.getAccuracy();
        result.timeTakenSeconds = attempt.getTimeTakenSeconds();
        result.xpEarned = attempt.getXpEarned();
        result.coinsEarned = coinsEarned;
        result.passed = result.percentage >= quiz.getPassingScore();
        result.review = review;
        result.newAchievements = newAchievements;
        return result;
    }

    public List<ApiDtos.AttemptSummary> myAttempts(Long userId) {
        Map<Long, String> quizTitles = quizRepository.findAll().stream()
                .collect(Collectors.toMap(Quiz::getId, Quiz::getTitle));
        Map<Long, String> categoryByQuiz = quizRepository.findAll().stream()
                .filter(q -> q.getCategoryId() != null)
                .collect(Collectors.toMap(Quiz::getId, q -> {
                    return categoryRepository.findById(q.getCategoryId()).map(Category::getName).orElse("");
                }));
        return quizAttemptRepository.findByUserIdOrderByStartedAtDesc(userId).stream()
                .filter(a -> "completed".equals(a.getStatus()))
                .map(a -> {
                    ApiDtos.AttemptSummary s = new ApiDtos.AttemptSummary();
                    s.attemptId = a.getId();
                    s.quizId = a.getQuizId();
                    s.quizTitle = quizTitles.getOrDefault(a.getQuizId(), "Deleted quiz");
                    s.categoryName = categoryByQuiz.getOrDefault(a.getQuizId(), "");
                    s.score = a.getScore();
                    s.totalMarks = a.getTotalMarks();
                    s.accuracy = a.getAccuracy();
                    s.xpEarned = a.getXpEarned();
                    s.status = a.getStatus();
                    s.submittedAt = a.getStartedAt();
                    return s;
                })
                .collect(Collectors.toList());
    }

    public ApiDtos.AttemptResult getAttempt(Long attemptId) {
        QuizAttempt attempt = quizAttemptRepository.findById(attemptId)
                .orElseThrow(() -> new ResourceNotFoundException("Attempt not found: " + attemptId));
        Quiz quiz = quizRepository.findById(attempt.getQuizId()).orElse(null);
        List<AttemptAnswer> answers = attemptAnswerRepository.findByAttemptId(attemptId);
        List<Long> questionIds = answers.stream().map(AttemptAnswer::getQuestionId).distinct().collect(Collectors.toList());
        Map<Long, Question> questionById = questionRepository.findAllById(questionIds).stream()
                .collect(Collectors.toMap(Question::getId, q -> q));

        ApiDtos.AttemptResult result = new ApiDtos.AttemptResult();
        result.attemptId = attempt.getId();
        result.quizId = attempt.getQuizId();
        result.quizTitle = quiz != null ? quiz.getTitle() : "Deleted quiz";
        result.score = attempt.getScore();
        result.totalMarks = attempt.getTotalMarks();
        result.percentage = attempt.getTotalMarks() == 0 ? 0
                : Math.round(attempt.getScore() * 10000.0 / attempt.getTotalMarks()) / 100.0;
        result.correctCount = attempt.getCorrectCount();
        result.incorrectCount = attempt.getIncorrectCount();
        result.skippedCount = attempt.getSkippedCount();
        result.accuracy = attempt.getAccuracy();
        result.timeTakenSeconds = attempt.getTimeTakenSeconds();
        result.xpEarned = attempt.getXpEarned();
        result.passed = quiz != null && result.percentage >= quiz.getPassingScore();
        result.review = new ArrayList<>();

        for (AttemptAnswer answer : answers) {
            Question question = questionById.get(answer.getQuestionId());
            if (question == null) continue;
            ApiDtos.ReviewItem item = new ApiDtos.ReviewItem();
            item.questionId = question.getId();
            item.questionText = question.getQuestionText();
            item.questionType = question.getQuestionType();
            item.yourAnswer = answer.getAnswerText();
            item.correctAnswer = questionOptionRepository.findByQuestionIdOrderByPositionAsc(question.getId())
                    .stream().filter(QuestionOption::isCorrect)
                    .map(QuestionOption::getOptionText)
                    .findFirst().orElse(null);
            item.correct = answer.isCorrect();
            item.pointsEarned = answer.getPointsEarned();
            item.points = question.getPoints();
            item.explanation = question.getExplanation();
            result.review.add(item);
        }
        return result;
    }

    private int computeXp(int correctCount, int score, double accuracy) {
        int xp = correctCount * 10;
        if (accuracy >= 99.5) {
            xp += 50;
        }
        return xp;
    }

    private boolean resultPassed(int score, int totalMarks, int passingScore) {
        if (totalMarks <= 0) {
            return false;
        }
        return Math.round(score * 10000.0 / totalMarks) / 100.0 >= passingScore;
    }
}