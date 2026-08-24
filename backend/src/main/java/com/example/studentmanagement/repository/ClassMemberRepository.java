package com.example.studentmanagement.repository;

import com.example.studentmanagement.model.ClassMember;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ClassMemberRepository extends JpaRepository<ClassMember, Long> {
    List<ClassMember> findByClassId(Long classId);
    Optional<ClassMember> findByClassIdAndStudentId(Long classId, Long studentId);
    boolean existsByClassIdAndStudentId(Long classId, Long studentId);
    List<ClassMember> findByStudentId(Long studentId);
}