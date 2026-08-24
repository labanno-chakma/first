package com.example.studentmanagement.repository;

import com.example.studentmanagement.model.ClassRoom;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ClassRepository extends JpaRepository<ClassRoom, Long> {
    List<ClassRoom> findByTeacherIdOrderByCreatedAtDesc(Long teacherId);
    boolean existsByCode(String code);
}