package com.example.studentmanagement.repository;

import com.example.studentmanagement.model.Quiz;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface QuizRepository extends JpaRepository<Quiz, Long> {
    List<Quiz> findByStatusAndVisibilityOrderByFeaturedDescCreatedAtDesc(String status, String visibility);
    List<Quiz> findByTeacherIdOrderByCreatedAtDesc(Long teacherId);
    List<Quiz> findByStatusAndFeaturedOrderByCreatedAtDesc(String status, boolean featured);
    List<Quiz> findByStatusOrderByAttemptCountDesc(String status);
    List<Quiz> findByStatusOrderByCreatedAtDesc(String status);
}