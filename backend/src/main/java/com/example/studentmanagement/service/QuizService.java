package com.example.studentmanagement.service;

import com.example.studentmanagement.dto.ApiDtos;
import com.example.studentmanagement.exception.ResourceNotFoundException;
import com.example.studentmanagement.model.*;
import com.example.studentmanagement.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;
import java.util.stream.Collectors;

@Service
public class QuizService {

    private final QuizRepository quizRepository;
    private final QuestionRepository questionRepository;
    private final QuestionOptionRepository questionOptionRepository;
    private final CategoryRepository categoryRepository;
    private final SubjectRepository subjectRepository;
    private final UserRepository userRepository;
    private final BookmarkRepository bookmarkRepository;
    private final RatingRepository ratingRepository;

    public QuizService(QuizRepository quizRepository, QuestionRepository questionRepository,
                       QuestionOptionRepository questionOptionRepository, CategoryRepository categoryRepository,
                       SubjectRepository subjectRepository, UserRepository userRepository,
                       BookmarkRepository bookmarkRepository, RatingRepository ratingRepository) {
        this.quizRepository = quizRepository;
        this.questionRepository = questionRepository;
        this.questionOptionRepository = questionOptionRepository;
        this.categoryRepository = categoryRepository;
        this.subjectRepository = subjectRepository;
        this.userRepository = userRepository;
        this.bookmarkRepository = bookmarkRepository;
        this.ratingRepository = ratingRepository;
    }

    public List<ApiDtos.QuizCard> listQuizzes(String search, Long categoryId, Long subjectId,
                                              String difficulty, String language, String sort) {
        List<Quiz> quizzes = quizRepository
                .findByStatusAndVisibilityOrderByFeaturedDescCreatedAtDesc("published", "public");

        Map<Long, Category> categoryById = categoryRepository.findAll().stream()
                .collect(Collectors.toMap(Category::getId, c -> c));
        Map<Long, Subject> subjectById = subjectRepository.findAll().stream()
                .collect(Collectors.toMap(Subject::getId, s -> s));

        List<ApiDtos.QuizCard> result = quizzes.stream()
                .filter(q -> categoryId == null || q.getCategoryId() != null && q.getCategoryId().equals(categoryId))
                .filter(q -> subjectId == null || q.getSubjectId() != null && q.getSubjectId().equals(subjectId))
                .filter(q -> difficulty == null || difficulty.isBlank() || q.getDifficulty().equalsIgnoreCase(difficulty))
                .filter(q -> language == null || language.isBlank() || q.getLanguage().equalsIgnoreCase(language))
                .filter(q -> search == null || search.isBlank()
                        || q.getTitle().toLowerCase().contains(search.toLowerCase())
                        || (q.getTags() != null && q.getTags().toLowerCase().contains(search.toLowerCase())))
                .map(q -> toCard(q, categoryById, subjectById))
                .collect(Collectors.toList());

        if (sort == null || sort.isBlank()) {
            return result;
        }
        switch (sort) {
            case "new":
                result.sort(Comparator.comparing((ApiDtos.QuizCard c) -> c.createdAt,
                        Comparator.nullsLast(Comparator.reverseOrder())));
                break;
            case "popular":
            case "attempts":
                result.sort(Comparator.comparingInt((ApiDtos.QuizCard c) -> c.attemptCount).reversed());
                break;
            case "rating":
                result.sort(Comparator.comparingDouble((ApiDtos.QuizCard c) -> c.avgRating).reversed());
                break;
            case "trending":
            default:
                result.sort(Comparator.comparing((ApiDtos.QuizCard c) -> c.featured).reversed()
                        .thenComparing(Comparator.comparingInt((ApiDtos.QuizCard c) -> c.attemptCount).reversed()));
        }
        return result;
    }

    public List<ApiDtos.QuizCard> listMine(Long teacherId) {
        Map<Long, Category> categoryById = categoryRepository.findAll().stream()
                .collect(Collectors.toMap(Category::getId, c -> c));
        Map<Long, Subject> subjectById = subjectRepository.findAll().stream()
                .collect(Collectors.toMap(Subject::getId, s -> s));
        return quizRepository.findByTeacherIdOrderByCreatedAtDesc(teacherId).stream()
                .map(q -> toCard(q, categoryById, subjectById))
                .collect(Collectors.toList());
    }

    public ApiDtos.QuizCard getQuiz(Long id) {
        Quiz quiz = quizRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Quiz not found: " + id));
        Map<Long, Category> categoryById = categoryRepository.findAll().stream()
                .collect(Collectors.toMap(Category::getId, c -> c));
        Map<Long, Subject> subjectById = subjectRepository.findAll().stream()
                .collect(Collectors.toMap(Subject::getId, s -> s));
        return toCard(quiz, categoryById, subjectById);
    }

    public ApiDtos.PlayQuizResponse getPlayData(Long id) {
        return buildPlayData(id, false);
    }

    public ApiDtos.PlayQuizResponse getPracticeData(Long id) {
        return buildPlayData(id, true);
    }

    private ApiDtos.PlayQuizResponse buildPlayData(Long id, boolean showCorrect) {
        Quiz quiz = quizRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Quiz not found: " + id));
        List<Question> questions = questionRepository.findByQuizIdOrderByPositionAsc(id);
        List<Long> questionIds = questions.stream().map(Question::getId).collect(Collectors.toList());
        Map<Long, List<QuestionOption>> optionsByQuestion = questionOptionRepository
                .findByQuestionIdInOrderByPositionAsc(questionIds).stream()
                .collect(Collectors.groupingBy(QuestionOption::getQuestionId));

        List<ApiDtos.PlayQuestion> playQuestions = questions.stream().map(q -> {
            ApiDtos.PlayQuestion pq = new ApiDtos.PlayQuestion();
            pq.id = q.getId();
            pq.text = q.getQuestionText();
            pq.type = q.getQuestionType();
            pq.points = q.getPoints();
            pq.difficulty = q.getDifficulty();
            pq.explanation = q.getExplanation();
            List<ApiDtos.PlayOption> opts = optionsByQuestion.getOrDefault(q.getId(), List.of()).stream()
                    .map(o -> {
                        ApiDtos.PlayOption po = new ApiDtos.PlayOption();
                        po.id = o.getId();
                        po.text = o.getOptionText();
                        po.position = o.getPosition();
                        po.correct = showCorrect && o.isCorrect();
                        return po;
                    }).collect(Collectors.toList());
            if (!showCorrect) {
                Collections.shuffle(opts);
            }
            pq.options = opts;
            return pq;
        }).collect(Collectors.toList());
        if (!showCorrect) {
            Collections.shuffle(playQuestions);
        }

        ApiDtos.PlayQuizResponse res = new ApiDtos.PlayQuizResponse();
        res.quizId = quiz.getId();
        res.title = quiz.getTitle();
        res.description = quiz.getDescription();
        res.timeLimitMinutes = quiz.getTimeLimitMinutes();
        res.passingScore = quiz.getPassingScore();
        res.difficulty = quiz.getDifficulty();
        res.totalQuestions = questions.size();
        res.totalMarks = questions.stream().mapToInt(Question::getPoints).sum();
        res.questions = playQuestions;
        return res;
    }

    public ApiDtos.MessageResponse toggleBookmark(Long userId, Long quizId) {
        if (!quizRepository.existsById(quizId)) {
            throw new ResourceNotFoundException("Quiz not found: " + quizId);
        }
        Optional<Bookmark> existing = bookmarkRepository.findByUserIdAndQuizId(userId, quizId);
        if (existing.isPresent()) {
            bookmarkRepository.delete(existing.get());
            return new ApiDtos.MessageResponse("Bookmark removed");
        }
        Bookmark bookmark = new Bookmark();
        bookmark.setUserId(userId);
        bookmark.setQuizId(quizId);
        bookmarkRepository.save(bookmark);
        return new ApiDtos.MessageResponse("Quiz bookmarked");
    }

    public List<ApiDtos.QuizCard> myBookmarks(Long userId) {
        Map<Long, Category> categoryById = categoryRepository.findAll().stream()
                .collect(Collectors.toMap(Category::getId, c -> c));
        Map<Long, Subject> subjectById = subjectRepository.findAll().stream()
                .collect(Collectors.toMap(Subject::getId, s -> s));
        List<Long> quizIds = bookmarkRepository.findByUserIdOrderByCreatedAtDesc(userId).stream()
                .map(Bookmark::getQuizId).collect(Collectors.toList());
        return quizIds.stream()
                .map(quizRepository::findById)
                .filter(Optional::isPresent)
                .map(Optional::get)
                .map(q -> toCard(q, categoryById, subjectById))
                .collect(Collectors.toList());
    }

    public ApiDtos.MessageResponse rate(Long userId, Long quizId, int rating) {
        if (rating < 1 || rating > 5) {
            throw new IllegalArgumentException("Rating must be between 1 and 5");
        }
        if (!quizRepository.existsById(quizId)) {
            throw new ResourceNotFoundException("Quiz not found: " + quizId);
        }
        Optional<Rating> existing = ratingRepository.findByUserIdAndQuizId(userId, quizId);
        Rating r;
        if (existing.isPresent()) {
            r = existing.get();
            r.setRating(rating);
        } else {
            r = new Rating();
            r.setUserId(userId);
            r.setQuizId(quizId);
            r.setRating(rating);
        }
        ratingRepository.save(r);
        return new ApiDtos.MessageResponse("Rating saved");
    }

    @Transactional
    public ApiDtos.MessageResponse createQuiz(Long teacherId, ApiDtos.CreateQuizRequest req) {
        validateCreateRequest(req);
        Quiz quiz = new Quiz();
        applyQuizFields(quiz, req);
        quiz.setTeacherId(teacherId);
        quiz = quizRepository.save(quiz);
        saveQuestions(quiz.getId(), req.questions);
        return new ApiDtos.MessageResponse("Quiz created with id " + quiz.getId());
    }

    @Transactional
    public ApiDtos.MessageResponse updateQuiz(Long quizId, Long teacherId, ApiDtos.CreateQuizRequest req) {
        Quiz quiz = quizRepository.findById(quizId)
                .orElseThrow(() -> new ResourceNotFoundException("Quiz not found: " + quizId));
        if (!quiz.getTeacherId().equals(teacherId)) {
            throw new IllegalArgumentException("Only the quiz owner can edit this quiz");
        }
        validateCreateRequest(req);
        applyQuizFields(quiz, req);
        quizRepository.save(quiz);
        List<Question> old = questionRepository.findByQuizIdOrderByPositionAsc(quizId);
        questionRepository.deleteAll(old);
        saveQuestions(quizId, req.questions);
        return new ApiDtos.MessageResponse("Quiz updated");
    }

    public ApiDtos.MessageResponse deleteQuiz(Long quizId, Long teacherId, boolean isAdmin) {
        Quiz quiz = quizRepository.findById(quizId)
                .orElseThrow(() -> new ResourceNotFoundException("Quiz not found: " + quizId));
        if (!isAdmin && !quiz.getTeacherId().equals(teacherId)) {
            throw new IllegalArgumentException("Only the quiz owner can delete this quiz");
        }
        quizRepository.delete(quiz);
        return new ApiDtos.MessageResponse("Quiz deleted");
    }

    private void validateCreateRequest(ApiDtos.CreateQuizRequest req) {
        if (req.title == null || req.title.isBlank()) {
            throw new IllegalArgumentException("Quiz title is required");
        }
        if (req.questions == null || req.questions.isEmpty()) {
            throw new IllegalArgumentException("At least one question is required");
        }
        for (ApiDtos.QuestionRequest q : req.questions) {
            if (q.text == null || q.text.isBlank()) {
                throw new IllegalArgumentException("Every question needs text");
            }
            if (!"fill_blank".equals(q.type)) {
                if (q.options == null || q.options.size() < 2) {
                    throw new IllegalArgumentException("Question \"" + q.text + "\" needs at least 2 options");
                }
                boolean hasCorrect = q.options.stream().anyMatch(o -> o.correct);
                if (!hasCorrect) {
                    throw new IllegalArgumentException("Question \"" + q.text + "\" needs a correct answer");
                }
            }
        }
    }

    private void applyQuizFields(Quiz quiz, ApiDtos.CreateQuizRequest req) {
        quiz.setTitle(req.title.trim());
        quiz.setDescription(req.description);
        quiz.setCategoryId(req.categoryId);
        quiz.setSubjectId(req.subjectId);
        quiz.setTopicId(req.topicId);
        quiz.setDifficulty(req.difficulty == null || req.difficulty.isBlank() ? "Easy" : req.difficulty);
        quiz.setLanguage(req.language == null || req.language.isBlank() ? "English" : req.language);
        quiz.setTimeLimitMinutes(req.timeLimitMinutes <= 0 ? 10 : req.timeLimitMinutes);
        quiz.setPassingScore(req.passingScore);
        quiz.setVisibility(req.visibility == null || req.visibility.isBlank() ? "public" : req.visibility);
        quiz.setTags(req.tags);
        quiz.setStatus(req.status == null || req.status.isBlank() ? "published" : req.status);
    }

    private void saveQuestions(Long quizId, List<ApiDtos.QuestionRequest> questionRequests) {
        int position = 0;
        for (ApiDtos.QuestionRequest qr : questionRequests) {
            Question question = new Question();
            question.setQuizId(quizId);
            question.setQuestionText(qr.text.trim());
            question.setQuestionType(qr.type == null || qr.type.isBlank() ? "mcq" : qr.type);
            question.setExplanation(qr.explanation);
            question.setDifficulty(qr.difficulty == null || qr.difficulty.isBlank() ? "Easy" : qr.difficulty);
            question.setPoints(qr.points <= 0 ? 1 : qr.points);
            question.setPosition(position++);
            question = questionRepository.save(question);

            if (qr.options != null) {
                int optPosition = 0;
                for (ApiDtos.OptionRequest or : qr.options) {
                    QuestionOption option = new QuestionOption();
                    option.setQuestionId(question.getId());
                    option.setOptionText(or.text);
                    option.setCorrect(or.correct);
                    option.setPosition(optPosition++);
                    questionOptionRepository.save(option);
                }
            }
        }
    }

    private ApiDtos.QuizCard toCard(Quiz quiz, Map<Long, Category> categoryById, Map<Long, Subject> subjectById) {
        ApiDtos.QuizCard card = new ApiDtos.QuizCard();
        card.id = quiz.getId();
        card.title = quiz.getTitle();
        card.description = quiz.getDescription();
        card.thumbnail = quiz.getThumbnail();
        Category category = quiz.getCategoryId() != null ? categoryById.get(quiz.getCategoryId()) : null;
        card.categoryName = category != null ? category.getName() : null;
        card.categoryIcon = category != null ? category.getIcon() : null;
        Subject subject = quiz.getSubjectId() != null ? subjectById.get(quiz.getSubjectId()) : null;
        card.subjectName = subject != null ? subject.getName() : null;
        card.difficulty = quiz.getDifficulty();
        card.language = quiz.getLanguage();
        card.timeLimitMinutes = quiz.getTimeLimitMinutes();
        card.passingScore = quiz.getPassingScore();
        card.questionCount = questionRepository.countByQuizId(quiz.getId());
        card.attemptCount = quiz.getAttemptCount();
        card.avgScore = quiz.getAvgScore();
        card.avgRating = ratingRepository.avgByQuizId(quiz.getId());
        card.ratingCount = ratingRepository.countByQuizId(quiz.getId());
        card.teacherName = userRepository.findById(quiz.getTeacherId()).map(User::getFullName).orElse(null);
        card.featured = quiz.isFeatured();
        card.tags = quiz.getTags();
        card.createdAt = quiz.getCreatedAt();
        return card;
    }
}