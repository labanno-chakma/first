package com.example.studentmanagement.repository;

import com.example.studentmanagement.model.Bookmark;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface BookmarkRepository extends JpaRepository<Bookmark, Long> {
    List<Bookmark> findByUserIdOrderByCreatedAtDesc(Long userId);
    Optional<Bookmark> findByUserIdAndQuizId(Long userId, Long quizId);
    boolean existsByUserIdAndQuizId(Long userId, Long quizId);
}