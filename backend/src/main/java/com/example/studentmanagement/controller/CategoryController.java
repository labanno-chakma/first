package com.example.studentmanagement.controller;

import com.example.studentmanagement.dto.ApiDtos;
import com.example.studentmanagement.model.Category;
import com.example.studentmanagement.model.Subject;
import com.example.studentmanagement.model.Topic;
import com.example.studentmanagement.repository.*;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = {"http://localhost:3000", "http://127.0.0.1:3000"})
public class CategoryController {

    private final CategoryRepository categoryRepository;
    private final SubjectRepository subjectRepository;
    private final TopicRepository topicRepository;
    private final QuizRepository quizRepository;

    public CategoryController(CategoryRepository categoryRepository, SubjectRepository subjectRepository,
                              TopicRepository topicRepository, QuizRepository quizRepository) {
        this.categoryRepository = categoryRepository;
        this.subjectRepository = subjectRepository;
        this.topicRepository = topicRepository;
        this.quizRepository = quizRepository;
    }

    @GetMapping("/categories")
    public List<ApiDtos.CategoryCard> categories() {
        return categoryRepository.findAllByOrderBySortOrderAsc().stream().map(c -> {
            ApiDtos.CategoryCard card = new ApiDtos.CategoryCard();
            card.id = c.getId();
            card.name = c.getName();
            card.slug = c.getSlug();
            card.icon = c.getIcon();
            card.description = c.getDescription();
            card.quizCount = quizRepository.findByStatusAndVisibilityOrderByFeaturedDescCreatedAtDesc(
                    "published", "public").stream()
                    .filter(q -> c.getId().equals(q.getCategoryId())).count();
            return card;
        }).collect(Collectors.toList());
    }

    @GetMapping("/subjects")
    public List<ApiDtos.SubjectCard> subjects(@RequestParam(required = false) Long categoryId) {
        List<Subject> subjects = categoryId != null
                ? subjectRepository.findByCategoryIdOrderByIdAsc(categoryId)
                : subjectRepository.findAllByOrderByIdAsc();
        return subjects.stream().map(s -> {
            ApiDtos.SubjectCard card = new ApiDtos.SubjectCard();
            card.id = s.getId();
            card.categoryId = s.getCategoryId();
            card.name = s.getName();
            card.slug = s.getSlug();
            return card;
        }).collect(Collectors.toList());
    }

    @GetMapping("/topics")
    public List<Topic> topics(@RequestParam Long subjectId) {
        return topicRepository.findBySubjectId(subjectId);
    }
}