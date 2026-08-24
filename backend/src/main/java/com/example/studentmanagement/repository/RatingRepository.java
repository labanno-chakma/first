package com.example.studentmanagement.repository;

import com.example.studentmanagement.model.Rating;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface RatingRepository extends JpaRepository<Rating, Long> {
    Optional<Rating> findByUserIdAndQuizId(Long userId, Long quizId);

    @Query("SELECT COALESCE(AVG(r.rating), 0) FROM Rating r WHERE r.quizId = :quizId")
    double avgByQuizId(@Param("quizId") Long quizId);

    @Query("SELECT COALESCE(COUNT(r), 0) FROM Rating r WHERE r.quizId = :quizId")
    long countByQuizId(@Param("quizId") Long quizId);

    List<Rating> findByQuizId(Long quizId);
}