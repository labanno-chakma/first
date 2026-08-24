package com.example.studentmanagement.service;

import com.example.studentmanagement.dto.ApiDtos;
import com.example.studentmanagement.exception.ResourceNotFoundException;
import com.example.studentmanagement.model.ClassMember;
import com.example.studentmanagement.model.ClassRoom;
import com.example.studentmanagement.model.User;
import com.example.studentmanagement.repository.*;
import org.springframework.stereotype.Service;

import java.util.*;
import java.util.stream.Collectors;

@Service
public class ClassService {

    private final ClassRepository classRepository;
    private final ClassMemberRepository classMemberRepository;
    private final UserRepository userRepository;
    private final QuizAttemptRepository quizAttemptRepository;

    public ClassService(ClassRepository classRepository, ClassMemberRepository classMemberRepository,
                        UserRepository userRepository, QuizAttemptRepository quizAttemptRepository) {
        this.classRepository = classRepository;
        this.classMemberRepository = classMemberRepository;
        this.userRepository = userRepository;
        this.quizAttemptRepository = quizAttemptRepository;
    }

    public ApiDtos.MessageResponse createClass(Long teacherId, ApiDtos.CreateClassRequest req) {
        if (req.name == null || req.name.isBlank()) {
            throw new IllegalArgumentException("Class name is required");
        }
        ClassRoom room = new ClassRoom();
        room.setTeacherId(teacherId);
        room.setName(req.name.trim());
        room.setDescription(req.description);
        room.setCode(generateCode());
        classRepository.save(room);
        return new ApiDtos.MessageResponse("Class created with join code " + room.getCode());
    }

    public List<ApiDtos.ClassInfo> myClasses(Long teacherId) {
        return classRepository.findByTeacherIdOrderByCreatedAtDesc(teacherId).stream()
                .map(this::toClassInfo)
                .collect(Collectors.toList());
    }

    public ApiDtos.ClassInfo getClassInfo(Long classId, Long teacherId) {
        ClassRoom room = classRepository.findById(classId)
                .orElseThrow(() -> new ResourceNotFoundException("Class not found: " + classId));
        if (!room.getTeacherId().equals(teacherId)) {
            throw new IllegalArgumentException("Only the class teacher can view this class");
        }
        return toClassInfo(room);
    }

    public ApiDtos.MessageResponse addMember(Long classId, Long teacherId, Long studentId) {
        ClassRoom room = classRepository.findById(classId)
                .orElseThrow(() -> new ResourceNotFoundException("Class not found: " + classId));
        if (!room.getTeacherId().equals(teacherId)) {
            throw new IllegalArgumentException("Only the class teacher can add students");
        }
        User student = userRepository.findById(studentId)
                .orElseThrow(() -> new ResourceNotFoundException("Student not found: " + studentId));
        if (classMemberRepository.existsByClassIdAndStudentId(classId, studentId)) {
            throw new IllegalArgumentException("Student already in class");
        }
        ClassMember member = new ClassMember();
        member.setClassId(classId);
        member.setStudentId(student.getId());
        classMemberRepository.save(member);
        return new ApiDtos.MessageResponse(student.getFullName() + " added to " + room.getName());
    }

    private String generateCode() {
        String chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
        Random random = new Random();
        for (int attempt = 0; attempt < 10; attempt++) {
            StringBuilder sb = new StringBuilder();
            for (int i = 0; i < 6; i++) {
                sb.append(chars.charAt(random.nextInt(chars.length())));
            }
            if (!classRepository.existsByCode(sb.toString())) {
                return sb.toString();
            }
        }
        return UUID.randomUUID().toString().substring(0, 6).toUpperCase();
    }

    private ApiDtos.ClassInfo toClassInfo(ClassRoom room) {
        ApiDtos.ClassInfo info = new ApiDtos.ClassInfo();
        info.id = room.getId();
        info.name = room.getName();
        info.description = room.getDescription();
        info.code = room.getCode();
        List<ClassMember> members = classMemberRepository.findByClassId(room.getId());
        info.memberCount = members.size();
        info.members = members.stream().map(m -> {
            ApiDtos.MemberInfo mi = new ApiDtos.MemberInfo();
            User student = userRepository.findById(m.getStudentId()).orElse(null);
            if (student == null) return null;
            mi.id = student.getId();
            mi.username = student.getUsername();
            mi.fullName = student.getFullName();
            mi.xp = student.getXp();
            mi.level = student.getLevel();
            mi.quizzesCompleted = quizAttemptRepository.countByUserIdAndStatus(student.getId(), "completed");
            mi.avgAccuracy = Math.round(quizAttemptRepository.avgAccuracyByUserId(student.getId()) * 100.0) / 100.0;
            return mi;
        }).filter(Objects::nonNull).collect(Collectors.toList());
        return info;
    }
}