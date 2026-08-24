package com.example.studentmanagement.repository;

import com.example.studentmanagement.model.QuizAttempt;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface QuizAttemptRepository extends JpaRepository<QuizAttempt, Long> {

    List<QuizAttempt> findByUserIdOrderByStartedAtDesc(Long userId);

    List<QuizAttempt> findByUserIdAndStatusOrderByStartedAtDesc(Long userId, String status);

    Optional<QuizAttempt> findFirstByUserIdAndQuizIdOrderByStartedAtDesc(Long userId, Long quizId);

    long countByUserIdAndStatus(Long userId, String status);

    @Query("SELECT COALESCE(SUM(qa.correctCount), 0) FROM QuizAttempt qa WHERE qa.userId = :userId")
    long sumCorrectCountByUserId(@Param("userId") Long userId);

    @Query("SELECT COALESCE(SUM(qa.correctCount + qa.incorrectCount), 0) FROM QuizAttempt qa WHERE qa.userId = :userId")
    long sumAnsweredByUserId(@Param("userId") Long userId);

    @Query("SELECT COUNT(qa) FROM QuizAttempt qa WHERE qa.userId = :userId AND qa.status = 'completed' AND qa.accuracy >= 99.5")
    long countPerfectByUserId(@Param("userId") Long userId);

    @Query("SELECT COUNT(qa) FROM QuizAttempt qa WHERE qa.userId = :userId AND qa.status = 'completed' AND qa.timeTakenSeconds <= 300")
    long countFastByUserId(@Param("userId") Long userId);

    @Query("SELECT COUNT(qa) FROM QuizAttempt qa WHERE qa.userId = :userId AND qa.status = 'completed' AND qa.quizId IN (SELECT q.id FROM Quiz q WHERE q.categoryId = :categoryId)")
    long countCompletedInCategory(@Param("userId") Long userId, @Param("categoryId") Long categoryId);

    @Query("SELECT q.topicId, COUNT(qa), AVG(qa.accuracy) FROM QuizAttempt qa, Quiz q WHERE q.id = qa.quizId AND qa.userId = :userId AND qa.status = 'completed' AND q.topicId IS NOT NULL GROUP BY q.topicId")
    List<Object[]> topicStats(@Param("userId") Long userId);

    @Query("SELECT COALESCE(AVG(qa.accuracy), 0) FROM QuizAttempt qa WHERE qa.userId = :userId AND qa.status = 'completed'")
    double avgAccuracyByUserId(@Param("userId") Long userId);

    @Query("SELECT COALESCE(SUM(qa.xpEarned), 0) FROM QuizAttempt qa WHERE qa.userId = :userId AND qa.startedAt >= :since")
    long sumXpSince(@Param("userId") Long userId, @Param("since") java.time.LocalDateTime since);

    @Query("SELECT qa FROM QuizAttempt qa WHERE qa.userId = :userId AND qa.status = 'completed' ORDER BY qa.startedAt DESC")
    List<QuizAttempt> findRecentByUserId(@Param("userId") Long userId, org.springframework.data.domain.Pageable pageable);
}