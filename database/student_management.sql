
DROP DATABASE IF EXISTS quizora;
CREATE DATABASE quizora CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE quizora;

-- -------------------------------------------------------------
-- AUTHENTICATION & USERS
-- -------------------------------------------------------------

CREATE TABLE roles (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(50) NOT NULL UNIQUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE users (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    username VARCHAR(50) NOT NULL UNIQUE,
    email VARCHAR(100) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    full_name VARCHAR(100) NOT NULL,
    avatar VARCHAR(255) DEFAULT NULL,
    role VARCHAR(20) NOT NULL DEFAULT 'STUDENT',
    auth_token VARCHAR(64) DEFAULT NULL,
    xp INT NOT NULL DEFAULT 0,
    level INT NOT NULL DEFAULT 1,
    current_streak INT NOT NULL DEFAULT 0,
    longest_streak INT NOT NULL DEFAULT 0,
    last_quiz_date DATE DEFAULT NULL,
    daily_goal INT NOT NULL DEFAULT 5,
    public_profile TINYINT(1) NOT NULL DEFAULT 1,
    country VARCHAR(50) DEFAULT NULL,
    school VARCHAR(100) DEFAULT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE profiles (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    user_id BIGINT NOT NULL UNIQUE,
    bio TEXT,
    display_name VARCHAR(100),
    grade_level VARCHAR(50),
    subjects_of_interest VARCHAR(255),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- -------------------------------------------------------------
-- QUIZ CONTENT
-- -------------------------------------------------------------

CREATE TABLE categories (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL UNIQUE,
    slug VARCHAR(120) NOT NULL UNIQUE,
    icon VARCHAR(50) DEFAULT NULL,
    description VARCHAR(255) DEFAULT NULL,
    sort_order INT NOT NULL DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE subjects (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    category_id BIGINT NOT NULL,
    name VARCHAR(100) NOT NULL,
    slug VARCHAR(120) NOT NULL,
    FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE CASCADE,
    UNIQUE KEY uk_subject (category_id, name)
);

CREATE TABLE topics (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    subject_id BIGINT NOT NULL,
    name VARCHAR(100) NOT NULL,
    FOREIGN KEY (subject_id) REFERENCES subjects(id) ON DELETE CASCADE,
    UNIQUE KEY uk_topic (subject_id, name)
);

CREATE TABLE quizzes (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    teacher_id BIGINT NOT NULL,
    title VARCHAR(200) NOT NULL,
    description TEXT,
    thumbnail VARCHAR(255) DEFAULT NULL,
    category_id BIGINT,
    subject_id BIGINT,
    topic_id BIGINT,
    difficulty ENUM('Easy','Medium','Hard','Expert') NOT NULL DEFAULT 'Easy',
    language ENUM('Bangla','English','Bangla + English') NOT NULL DEFAULT 'English',
    time_limit_minutes INT NOT NULL DEFAULT 10,
    passing_score INT NOT NULL DEFAULT 50,
    visibility ENUM('public','private','class') NOT NULL DEFAULT 'public',
    tags VARCHAR(255) DEFAULT NULL,
    status ENUM('draft','published') NOT NULL DEFAULT 'draft',
    featured TINYINT(1) NOT NULL DEFAULT 0,
    attempt_count INT NOT NULL DEFAULT 0,
    avg_score DECIMAL(5,2) NOT NULL DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (teacher_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE SET NULL,
    FOREIGN KEY (subject_id) REFERENCES subjects(id) ON DELETE SET NULL,
    FOREIGN KEY (topic_id) REFERENCES topics(id) ON DELETE SET NULL,
    INDEX idx_quiz_title (title),
    INDEX idx_quiz_category (category_id),
    INDEX idx_quiz_difficulty (difficulty),
    INDEX idx_quiz_visibility (visibility)
);

CREATE TABLE questions (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    quiz_id BIGINT NOT NULL,
    question_text TEXT NOT NULL,
    question_type ENUM('mcq','true_false','fill_blank') NOT NULL DEFAULT 'mcq',
    image_url VARCHAR(255) DEFAULT NULL,
    explanation TEXT,
    reference VARCHAR(255) DEFAULT NULL,
    difficulty ENUM('Easy','Medium','Hard','Expert') NOT NULL DEFAULT 'Easy',
    points INT NOT NULL DEFAULT 1,
    position INT NOT NULL DEFAULT 0,
    FOREIGN KEY (quiz_id) REFERENCES quizzes(id) ON DELETE CASCADE,
    INDEX idx_question_quiz (quiz_id)
);

CREATE TABLE question_options (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    question_id BIGINT NOT NULL,
    option_text VARCHAR(500) NOT NULL,
    is_correct TINYINT(1) NOT NULL DEFAULT 0,
    position INT NOT NULL DEFAULT 0,
    FOREIGN KEY (question_id) REFERENCES questions(id) ON DELETE CASCADE,
    INDEX idx_option_question (question_id)
);

-- -------------------------------------------------------------
-- QUIZ ATTEMPTS & SCORING
-- -------------------------------------------------------------

CREATE TABLE quiz_attempts (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    quiz_id BIGINT NOT NULL,
    user_id BIGINT NOT NULL,
    status ENUM('in_progress','completed','abandoned') NOT NULL DEFAULT 'in_progress',
    score INT NOT NULL DEFAULT 0,
    total_marks INT NOT NULL DEFAULT 0,
    correct_count INT NOT NULL DEFAULT 0,
    incorrect_count INT NOT NULL DEFAULT 0,
    skipped_count INT NOT NULL DEFAULT 0,
    accuracy DECIMAL(5,2) NOT NULL DEFAULT 0,
    time_taken_seconds INT NOT NULL DEFAULT 0,
    xp_earned INT NOT NULL DEFAULT 0,
    started_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    submitted_at TIMESTAMP NULL DEFAULT NULL,
    FOREIGN KEY (quiz_id) REFERENCES quizzes(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_attempt_user (user_id),
    INDEX idx_attempt_quiz (quiz_id)
);

CREATE TABLE attempt_answers (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    attempt_id BIGINT NOT NULL,
    question_id BIGINT NOT NULL,
    option_id BIGINT DEFAULT NULL,
    answer_text VARCHAR(500) DEFAULT NULL,
    is_correct TINYINT(1) NOT NULL DEFAULT 0,
    points_earned INT NOT NULL DEFAULT 0,
    FOREIGN KEY (attempt_id) REFERENCES quiz_attempts(id) ON DELETE CASCADE,
    FOREIGN KEY (question_id) REFERENCES questions(id) ON DELETE CASCADE,
    FOREIGN KEY (option_id) REFERENCES question_options(id) ON DELETE CASCADE,
    INDEX idx_answer_attempt (attempt_id)
);

-- -------------------------------------------------------------
-- GAMIFICATION
-- -------------------------------------------------------------

CREATE TABLE achievements (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL UNIQUE,
    description VARCHAR(255) NOT NULL,
    icon VARCHAR(50) DEFAULT NULL,
    xp_reward INT NOT NULL DEFAULT 0,
    condition_type VARCHAR(50) NOT NULL,
    condition_value INT NOT NULL DEFAULT 1,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE user_achievements (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    user_id BIGINT NOT NULL,
    achievement_id BIGINT NOT NULL,
    unlocked_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (achievement_id) REFERENCES achievements(id) ON DELETE CASCADE,
    UNIQUE KEY uk_user_achievement (user_id, achievement_id)
);

CREATE TABLE xp_transactions (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    user_id BIGINT NOT NULL,
    amount INT NOT NULL,
    reason VARCHAR(100) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_xp_user (user_id)
);

-- -------------------------------------------------------------
-- SOCIAL
-- -------------------------------------------------------------

CREATE TABLE bookmarks (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    user_id BIGINT NOT NULL,
    quiz_id BIGINT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (quiz_id) REFERENCES quizzes(id) ON DELETE CASCADE,
    UNIQUE KEY uk_bookmark (user_id, quiz_id)
);

CREATE TABLE ratings (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    user_id BIGINT NOT NULL,
    quiz_id BIGINT NOT NULL,
    rating INT NOT NULL CHECK (rating BETWEEN 1 AND 5),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (quiz_id) REFERENCES quizzes(id) ON DELETE CASCADE,
    UNIQUE KEY uk_rating (user_id, quiz_id)
);

CREATE TABLE comments (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    user_id BIGINT NOT NULL,
    quiz_id BIGINT NOT NULL,
    content VARCHAR(1000) NOT NULL,
    status ENUM('pending','approved','rejected') NOT NULL DEFAULT 'approved',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (quiz_id) REFERENCES quizzes(id) ON DELETE CASCADE
);

CREATE TABLE follows (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    follower_id BIGINT NOT NULL,
    following_id BIGINT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (follower_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (following_id) REFERENCES users(id) ON DELETE CASCADE,
    UNIQUE KEY uk_follow (follower_id, following_id)
);

CREATE TABLE challenges (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    challenger_id BIGINT NOT NULL,
    challengee_id BIGINT NOT NULL,
    quiz_id BIGINT NOT NULL,
    status ENUM('pending','accepted','completed','declined') NOT NULL DEFAULT 'pending',
    challenger_score INT DEFAULT NULL,
    challengee_score INT DEFAULT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (challenger_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (challengee_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (quiz_id) REFERENCES quizzes(id) ON DELETE CASCADE
);

-- -------------------------------------------------------------
-- CLASSES
-- -------------------------------------------------------------

CREATE TABLE classes (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    teacher_id BIGINT NOT NULL,
    name VARCHAR(100) NOT NULL,
    description VARCHAR(255),
    code VARCHAR(20) NOT NULL UNIQUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (teacher_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE class_members (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    class_id BIGINT NOT NULL,
    student_id BIGINT NOT NULL,
    joined_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (class_id) REFERENCES classes(id) ON DELETE CASCADE,
    FOREIGN KEY (student_id) REFERENCES users(id) ON DELETE CASCADE,
    UNIQUE KEY uk_class_member (class_id, student_id)
);

-- -------------------------------------------------------------
-- ADMIN / MODERATION
-- -------------------------------------------------------------

CREATE TABLE reports (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    reporter_id BIGINT NOT NULL,
    reported_type VARCHAR(50) NOT NULL,
    reported_id BIGINT NOT NULL,
    reason VARCHAR(255) NOT NULL,
    status ENUM('pending','resolved','dismissed') NOT NULL DEFAULT 'pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (reporter_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE notifications (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    user_id BIGINT NOT NULL,
    type VARCHAR(50) NOT NULL,
    content VARCHAR(255) NOT NULL,
    is_read TINYINT(1) NOT NULL DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE audit_logs (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    user_id BIGINT DEFAULT NULL,
    action VARCHAR(100) NOT NULL,
    entity VARCHAR(50) DEFAULT NULL,
    entity_id BIGINT DEFAULT NULL,
    details VARCHAR(500),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- =============================================================
-- SEED DATA
-- =============================================================

INSERT INTO roles (name) VALUES ('ADMIN'), ('TEACHER'), ('STUDENT');

-- Passwords below are SHA-256("123456")
INSERT INTO users (username, email, password_hash, full_name, role, auth_token, xp, level, current_streak, longest_streak) VALUES
('admin',     'admin@quizora.com',     '8d969eef6ecad3c29a3a629280e686cf0c3f5d5a86aff3ca12020c923adc6c92', 'System Admin',  'ADMIN',   NULL, 2500, 5, 4, 12),
('teacher',   'teacher@quizora.com',   '8d969eef6ecad3c29a3a629280e686cf0c3f5d5a86aff3ca12020c923adc6c92', 'Karim Teacher', 'TEACHER', NULL, 1800, 4, 6, 15),
('rafi',      'rafi@quizora.com',      '8d969eef6ecad3c29a3a629280e686cf0c3f5d5a86aff3ca12020c923adc6c92', 'Rafi Ahmed',    'STUDENT', NULL, 320, 2, 3, 5),
('nusrat',    'nusrat@quizora.com',    '8d969eef6ecad3c29a3a629280e686cf0c3f5d5a86aff3ca12020c923adc6c92', 'Nusrat Jahan',  'STUDENT', NULL, 540, 3, 5, 8),
('sadia',     'sadia@quizora.com',     '8d969eef6ecad3c29a3a629280e686cf0c3f5d5a86aff3ca12020c923adc6c92', 'Sadia Islam',   'STUDENT', NULL, 120, 1, 1, 2);

INSERT INTO profiles (user_id, bio, display_name, grade_level) VALUES
(3, 'SSC student, loves Math and ICT', 'Rafi', 'Class 10'),
(4, 'HSC candidate, aiming for medical college', 'Nusrat', 'Class 12'),
(5, 'Fun quiz lover', 'Sadia', 'Class 9');

INSERT INTO categories (name, slug, icon, description, sort_order) VALUES
('Mathematics',    'mathematics',    '➕', 'Numbers, algebra, geometry', 1),
('Science',        'science',        '🔬', 'Physics, chemistry, biology', 2),
('English',        'english',        '📖', 'Grammar and literature', 3),
('Bangla',         'bangla',         '📚', 'Bangla grammar and literature', 4),
('ICT',            'ict',            '💻', 'Information & Communication Technology', 5),
('General Knowledge', 'general-knowledge', '🌍', 'GK for competitive exams', 6),
('Programming',    'programming',    '🖥️', 'Coding and computer science', 7);

INSERT INTO subjects (category_id, name, slug) VALUES
(1, 'Algebra',        'algebra'),
(1, 'Geometry',       'geometry'),
(2, 'Physics',        'physics'),
(2, 'Chemistry',      'chemistry'),
(2, 'Biology',        'biology'),
(3, 'English Grammar','english-grammar'),
(4, 'Bangla Grammar', 'bangla-grammar'),
(5, 'ICT Fundamentals','ict-fundamentals'),
(6, 'Bangladesh GK',  'bangladesh-gk'),
(7, 'Java',           'java'),
(7, 'Python',         'python');

INSERT INTO topics (subject_id, name) VALUES
(1, 'Quadratic Equations'),
(1, 'Linear Equations'),
(2, 'Triangle Geometry'),
(3, 'Newton''s Laws'),
(3, 'Electricity'),
(4, 'Chemical Reactions'),
(5, 'Cell Biology'),
(6, 'Parts of Speech'),
(7, 'Sentence Structure'),
(8, 'Computer Hardware'),
(8, 'Networking'),
(9, 'Independence of Bangladesh'),
(10, 'Java Basics'),
(11, 'Python Basics');

-- =============================================================
-- 20 ADDITIONAL QUIZ TOPICS
-- =============================================================
INSERT INTO topics (subject_id, name) VALUES
(1, 'Polynomials'),               -- Algebra
(1, 'Matrices and Determinants'), -- Algebra
(2, 'Circle Theorems'),           -- Geometry
(2, 'Trigonometry'),              -- Geometry
(3, 'Optics and Light'),          -- Physics
(3, 'Thermodynamics'),            -- Physics
(4, 'Periodic Table'),            -- Chemistry
(4, 'Acids Bases and Salts'),     -- Chemistry
(5, 'Human Physiology'),          -- Biology
(5, 'Genetics and Heredity'),     -- Biology
(6, 'English Tenses'),            -- English Grammar
(6, 'Vocabulary and Synonyms'),   -- English Grammar
(7, 'Sandhi and Samas'),          -- Bangla Grammar
(7, 'Bangla Vocabulary'),         -- Bangla Grammar
(8, 'Database Fundamentals'),     -- ICT Fundamentals
(8, 'Web Technologies'),          -- ICT Fundamentals
(8, 'Cyber Security'),            -- ICT Fundamentals
(9, 'Rivers of Bangladesh'),      -- Bangladesh GK
(9, 'World Geography'),           -- Bangladesh GK
(10, 'OOP Concepts in Java');     -- Java

-- Teacher (id=2) creates quizzes
INSERT INTO quizzes (teacher_id, title, description, category_id, subject_id, topic_id, difficulty, language, time_limit_minutes, passing_score, visibility, tags, status, featured) VALUES
(2, 'SSC Mathematics - Quadratic Equations', 'Practice quadratic equations for SSC Board exam.', 1, 1, 1, 'Medium', 'English', 10, 40, 'public', 'ssc,math,board-exam', 'published', 1),
(2, 'Physics: Newton''s Laws of Motion', 'Master Newton''s three laws with this timed quiz.', 2, 3, 3, 'Easy', 'English', 8, 50, 'public', 'physics,newton,hsc', 'published', 1),
(2, 'Bangladesh General Knowledge', 'General knowledge quiz about the history of Bangladesh.', 6, 9, 12, 'Medium', 'Bangla + English', 10, 50, 'public', 'gk,bcs,bangladesh', 'published', 1),
(2, 'Java Programming Basics', 'Test your Java fundamentals.', 7, 10, 13, 'Hard', 'English', 12, 50, 'public', 'java,programming', 'published', 1),
(2, 'ICT Fundamentals - Networking', 'Chapter wise networking practice for HSC.', 5, 8, 11, 'Easy', 'English', 6, 60, 'public', 'ict,hsc,networking', 'published', 0),
(2, 'English Grammar: Parts of Speech', 'Identify parts of speech in given sentences.', 3, 6, 8, 'Easy', 'English', 5, 60, 'public', 'english,grammar,ssc', 'published', 0);

-- Quiz 1: Quadratic Equations (5 questions, 4 options each)
INSERT INTO questions (quiz_id, question_text, question_type, explanation, difficulty, points, position) VALUES
(1, 'What is the discriminant of x^2 + 5x + 6 = 0?', 'mcq', 'D = b^2 - 4ac = 25 - 24 = 1', 'Medium', 1, 1),
(1, 'What are the roots of x^2 - 5x + 6 = 0?', 'mcq', 'Factorise: (x-2)(x-3) = 0, so roots are 2 and 3.', 'Medium', 1, 2),
(1, 'The sum of the roots of x^2 - 7x + 10 = 0 is:', 'mcq', 'Sum of roots = -b/a = 7.', 'Medium', 1, 3),
(1, 'The product of the roots of x^2 + 3x - 4 = 0 is:', 'mcq', 'Product of roots = c/a = -4.', 'Medium', 1, 4),
(1, 'How many real roots does x^2 + 4x + 5 = 0 have?', 'mcq', 'Discriminant = 16 - 20 = -4 < 0, so no real roots.', 'Hard', 2, 5);

INSERT INTO question_options (question_id, option_text, is_correct, position) VALUES
(1, '1', 1, 1), (1, '25', 0, 2), (1, '24', 0, 3), (1, '6', 0, 4),
(2, '2 and 3', 1, 1), (2, '-2 and -3', 0, 2), (2, '1 and 6', 0, 3), (2, '5 and 1', 0, 4),
(3, '7', 1, 1), (3, '10', 0, 2), (3, '-7', 0, 3), (3, '3', 0, 4),
(4, '-4', 1, 1), (4, '4', 0, 2), (4, '3', 0, 3), (4, '-3', 0, 4),
(5, '0', 1, 1), (5, '2', 0, 2), (5, '1', 0, 3), (5, 'Infinite', 0, 4);

-- Quiz 2: Newton's Laws (4 questions)
INSERT INTO questions (quiz_id, question_text, question_type, explanation, difficulty, points, position) VALUES
(2, 'Which law states F = ma?', 'mcq', 'Newton''s Second Law of Motion states F = ma.', 'Easy', 1, 1),
(2, 'An object at rest stays at rest unless acted on by a force. This is the ___ law.', 'fill_blank', 'This is Newton''s First Law (Law of Inertia).', 'Easy', 1, 2),
(2, 'For every action there is an equal and opposite reaction. True or False?', 'true_false', 'This is Newton''s Third Law.', 'Easy', 1, 3),
(2, 'The SI unit of force is:', 'mcq', 'Force is measured in Newton (N).', 'Easy', 1, 4);

INSERT INTO question_options (question_id, option_text, is_correct, position) VALUES
(6, 'First Law', 0, 1), (6, 'Second Law', 1, 2), (6, 'Third Law', 0, 3), (6, 'Law of Gravitation', 0, 4),
(7, 'True', 1, 1), (7, 'False', 0, 2),
(9, 'Joule', 0, 1), (9, 'Watt', 0, 2), (9, 'Newton', 1, 3), (9, 'Pascal', 0, 4);

-- Quiz 3: Bangladesh GK (4 questions)
INSERT INTO questions (quiz_id, question_text, question_type, explanation, difficulty, points, position) VALUES
(3, 'In which year did Bangladesh achieve independence?', 'mcq', 'Bangladesh gained independence in 1971.', 'Easy', 1, 1),
(3, 'Who is known as the Father of the Nation of Bangladesh?', 'mcq', 'Sheikh Mujibur Rahman.', 'Easy', 1, 2),
(3, 'The national language movement started in which year?', 'mcq', 'The language movement began in 1952.', 'Medium', 1, 3),
(3, 'What is the national bird of Bangladesh?', 'mcq', 'The magpie robin (Doel).', 'Easy', 1, 4);

INSERT INTO question_options (question_id, option_text, is_correct, position) VALUES
(10, '1947', 0, 1), (10, '1952', 0, 2), (10, '1971', 1, 3), (10, '1991', 0, 4),
(11, 'Ziaur Rahman', 0, 1), (11, 'Sheikh Mujibur Rahman', 1, 2), (11, 'General Ershad', 0, 3), (11, 'Dr. Muhammad Yunus', 0, 4),
(12, '1947', 0, 1), (12, '1952', 1, 2), (12, '1966', 0, 3), (12, '1971', 0, 4),
(13, 'Crow', 0, 1), (13, 'Magpie Robin', 1, 2), (13, 'Peacock', 0, 3), (13, 'Eagle', 0, 4);

-- Quiz 4: Java Basics (4 questions)
INSERT INTO questions (quiz_id, question_text, question_type, explanation, difficulty, points, position) VALUES
(4, 'Which keyword is used to define a class in Java?', 'mcq', 'The class keyword defines a class.', 'Easy', 1, 1),
(4, 'What is the entry point method of a Java program?', 'mcq', 'public static void main(String[] args).', 'Easy', 1, 2),
(4, 'Java is a platform-independent language. True or False?', 'true_false', 'Java compiles to bytecode run on JVM.', 'Easy', 1, 3),
(4, 'Which of these is NOT a primitive data type in Java?', 'mcq', 'String is a reference type, not primitive.', 'Hard', 2, 4);

INSERT INTO question_options (question_id, option_text, is_correct, position) VALUES
(14, 'class', 1, 1), (14, 'struct', 0, 2), (14, 'object', 0, 3), (14, 'define', 0, 4),
(15, 'run()', 0, 1), (15, 'start()', 0, 2), (15, 'main()', 1, 3), (15, 'execute()', 0, 4),
(16, 'True', 1, 1), (16, 'False', 0, 2),
(17, 'int', 0, 1), (17, 'double', 0, 2), (17, 'boolean', 0, 3), (17, 'String', 1, 4);

-- Quiz 5: ICT Networking (3 questions)
INSERT INTO questions (quiz_id, question_text, question_type, explanation, difficulty, points, position) VALUES
(5, 'What does LAN stand for?', 'mcq', 'Local Area Network.', 'Easy', 1, 1),
(5, 'Which device connects a computer to the internet?', 'mcq', 'A router/modem connects to the internet.', 'Easy', 1, 2),
(5, 'HTTP stands for HyperText Transfer Protocol. True or False?', 'true_false', 'Correct, HTTP is HyperText Transfer Protocol.', 'Easy', 1, 3);

INSERT INTO question_options (question_id, option_text, is_correct, position) VALUES
(18, 'Local Area Network', 1, 1), (18, 'Large Area Network', 0, 2), (18, 'Local Access Node', 0, 3), (18, 'Linked Area Network', 0, 4),
(19, 'Printer', 0, 1), (19, 'Router', 1, 2), (19, 'Scanner', 0, 3), (19, 'Speaker', 0, 4),
(20, 'True', 1, 1), (20, 'False', 0, 2);

-- Quiz 6: Parts of Speech (3 questions)
INSERT INTO questions (quiz_id, question_text, question_type, explanation, difficulty, points, position) VALUES
(6, 'In "She runs fast", the word "fast" is a/an:', 'mcq', 'Fast modifies the verb "runs", so it is an adverb.', 'Easy', 1, 1),
(6, 'Which word is a conjunction in "bread and butter"?', 'mcq', '"and" joins two nouns, it is a conjunction.', 'Easy', 1, 2),
(6, 'The word "beautiful" is an adjective. True or False?', 'true_false', 'Correct, beautiful describes a noun.', 'Easy', 1, 3);

INSERT INTO question_options (question_id, option_text, is_correct, position) VALUES
(21, 'Adjective', 0, 1), (21, 'Adverb', 1, 2), (21, 'Noun', 0, 3), (21, 'Verb', 0, 4),
(22, 'bread', 0, 1), (22, 'and', 1, 2), (22, 'butter', 0, 3), (22, 'none', 0, 4),
(23, 'True', 1, 1), (23, 'False', 0, 2);

-- =============================================================
-- 20 ADDITIONAL MCQ QUESTIONS WITH OPTIONS
-- =============================================================

-- Quiz 7: Mathematics - Advanced Algebra (New Quiz)
INSERT INTO quizzes (teacher_id, title, description, category_id, subject_id, topic_id, difficulty, language, time_limit_minutes, passing_score, visibility, tags, status, featured) VALUES
(2, 'Mathematics - Advanced Algebra', 'Practice advanced algebra concepts for competitive exams.', 1, 1, 1, 'Medium', 'English', 10, 50, 'public', 'math,algebra,advanced', 'published', 0);

-- Question 1: Algebra
INSERT INTO questions (quiz_id, question_text, question_type, explanation, difficulty, points, position) VALUES
(7, 'What is the value of x in the equation 2x + 5 = 15?', 'mcq', 'Solving: 2x = 10, x = 5', 'Easy', 1, 1);
INSERT INTO question_options (question_id, option_text, is_correct, position) VALUES
(24, '3', 0, 1), (24, '5', 1, 2), (24, '7', 0, 3), (24, '10', 0, 4);

-- Question 2: Algebra
INSERT INTO questions (quiz_id, question_text, question_type, explanation, difficulty, points, position) VALUES
(7, 'Which of the following is a linear equation?', 'mcq', 'A linear equation has degree 1. 3x + 2 = 0 is linear.', 'Easy', 1, 2);
INSERT INTO question_options (question_id, option_text, is_correct, position) VALUES
(25, 'x² + 2 = 0', 0, 1), (25, '3x + 2 = 0', 1, 2), (25, 'x³ = 8', 0, 3), (25, '1/x = 4', 0, 4);

-- Question 3: Algebra
INSERT INTO questions (quiz_id, question_text, question_type, explanation, difficulty, points, position) VALUES
(7, 'The HCF of 12 and 18 is:', 'mcq', 'HCF(12,18) = 6', 'Medium', 1, 3);
INSERT INTO question_options (question_id, option_text, is_correct, position) VALUES
(26, '3', 0, 1), (26, '6', 1, 2), (26, '9', 0, 3), (26, '12', 0, 4);

-- Question 4: Algebra
INSERT INTO questions (quiz_id, question_text, question_type, explanation, difficulty, points, position) VALUES
(7, 'If a:b = 2:3 and b:c = 4:5, then a:c = ?', 'mcq', 'a:b:c = 8:12:15, so a:c = 8:15', 'Hard', 2, 4);
INSERT INTO question_options (question_id, option_text, is_correct, position) VALUES
(27, '2:5', 0, 1), (27, '8:15', 1, 2), (27, '4:5', 0, 3), (27, '2:3', 0, 4);

-- Question 5: Algebra
INSERT INTO questions (quiz_id, question_text, question_type, explanation, difficulty, points, position) VALUES
(7, 'What is the square root of 144?', 'mcq', '√144 = 12', 'Easy', 1, 5);
INSERT INTO question_options (question_id, option_text, is_correct, position) VALUES
(28, '10', 0, 1), (28, '11', 0, 2), (28, '12', 1, 3), (28, '14', 0, 4);

-- Quiz 8: Geometry (New Quiz)
INSERT INTO quizzes (teacher_id, title, description, category_id, subject_id, topic_id, difficulty, language, time_limit_minutes, passing_score, visibility, tags, status, featured) VALUES
(2, 'Geometry Fundamentals', 'Master geometry concepts with this comprehensive quiz.', 1, 2, 2, 'Medium', 'English', 8, 50, 'public', 'geometry,math,triangles', 'published', 0);

-- Question 6: Geometry
INSERT INTO questions (quiz_id, question_text, question_type, explanation, difficulty, points, position) VALUES
(8, 'The sum of angles in a triangle is:', 'mcq', 'Sum of angles in any triangle = 180°', 'Easy', 1, 1);
INSERT INTO question_options (question_id, option_text, is_correct, position) VALUES
(29, '90°', 0, 1), (29, '180°', 1, 2), (29, '270°', 0, 3), (29, '360°', 0, 4);

-- Question 7: Geometry
INSERT INTO questions (quiz_id, question_text, question_type, explanation, difficulty, points, position) VALUES
(8, 'What is the area of a circle with radius 7 cm? (Use π = 22/7)', 'mcq', 'Area = πr² = (22/7) × 7 × 7 = 154 cm²', 'Medium', 1, 2);
INSERT INTO question_options (question_id, option_text, is_correct, position) VALUES
(30, '144 cm²', 0, 1), (30, '154 cm²', 1, 2), (30, '156 cm²', 0, 3), (30, '148 cm²', 0, 4);

-- Question 8: Geometry
INSERT INTO questions (quiz_id, question_text, question_type, explanation, difficulty, points, position) VALUES
(8, 'A right-angled triangle has sides 3, 4, 5. The hypotenuse is:', 'mcq', 'In a right triangle, the longest side is the hypotenuse = 5', 'Easy', 1, 3);
INSERT INTO question_options (question_id, option_text, is_correct, position) VALUES
(31, '3', 0, 1), (31, '4', 0, 2), (31, '5', 1, 3), (31, '7', 0, 4);

-- Question 9: Geometry
INSERT INTO questions (quiz_id, question_text, question_type, explanation, difficulty, points, position) VALUES
(8, 'The perimeter of a square with side 6 cm is:', 'mcq', 'Perimeter = 4 × side = 4 × 6 = 24 cm', 'Easy', 1, 4);
INSERT INTO question_options (question_id, option_text, is_correct, position) VALUES
(32, '12 cm', 0, 1), (32, '18 cm', 0, 2), (32, '24 cm', 1, 3), (32, '36 cm', 0, 4);

-- Question 10: Geometry
INSERT INTO questions (quiz_id, question_text, question_type, explanation, difficulty, points, position) VALUES
(8, 'How many parallel sides does a trapezium have?', 'mcq', 'A trapezium has exactly one pair of parallel sides.', 'Medium', 1, 5);
INSERT INTO question_options (question_id, option_text, is_correct, position) VALUES
(33, '0', 0, 1), (33, '1', 1, 2), (33, '2', 0, 3), (33, '4', 0, 4);

-- Quiz 9: Physics (New Quiz)
INSERT INTO quizzes (teacher_id, title, description, category_id, subject_id, topic_id, difficulty, language, time_limit_minutes, passing_score, visibility, tags, status, featured) VALUES
(2, 'Physics: Energy & Motion', 'Test your understanding of energy, motion, and forces.', 2, 3, 3, 'Medium', 'English', 8, 50, 'public', 'physics,energy,motion', 'published', 0);

-- Question 11: Physics
INSERT INTO questions (quiz_id, question_text, question_type, explanation, difficulty, points, position) VALUES
(9, 'The unit of energy is:', 'mcq', 'Energy is measured in Joules (J).', 'Easy', 1, 1);
INSERT INTO question_options (question_id, option_text, is_correct, position) VALUES
(34, 'Newton', 0, 1), (34, 'Joule', 1, 2), (34, 'Watt', 0, 3), (34, 'Pascal', 0, 4);

-- Question 12: Physics
INSERT INTO questions (quiz_id, question_text, question_type, explanation, difficulty, points, position) VALUES
(9, 'What is the SI unit of power?', 'mcq', 'Power is measured in Watts (W).', 'Easy', 1, 2);
INSERT INTO question_options (question_id, option_text, is_correct, position) VALUES
(35, 'Joule', 0, 1), (35, 'Newton', 0, 2), (35, 'Watt', 1, 3), (35, 'Volt', 0, 4);

-- Question 13: Physics
INSERT INTO questions (quiz_id, question_text, question_type, explanation, difficulty, points, position) VALUES
(9, 'The acceleration due to gravity on Earth is approximately:', 'mcq', 'g ≈ 9.8 m/s², often rounded to 10 m/s².', 'Medium', 1, 3);
INSERT INTO question_options (question_id, option_text, is_correct, position) VALUES
(36, '8.5 m/s²', 0, 1), (36, '9.8 m/s²', 1, 2), (36, '10.5 m/s²', 0, 3), (36, '12 m/s²', 0, 4);

-- Question 14: Physics
INSERT INTO questions (quiz_id, question_text, question_type, explanation, difficulty, points, position) VALUES
(9, 'Which type of energy is stored in a stretched rubber band?', 'mcq', 'Elastic potential energy is stored in stretched objects.', 'Medium', 1, 4);
INSERT INTO question_options (question_id, option_text, is_correct, position) VALUES
(37, 'Kinetic energy', 0, 1), (37, 'Thermal energy', 0, 2), (37, 'Elastic potential energy', 1, 3), (37, 'Chemical energy', 0, 4);

-- Question 15: Physics
INSERT INTO questions (quiz_id, question_text, question_type, explanation, difficulty, points, position) VALUES
(9, 'What is the formula for kinetic energy?', 'mcq', 'KE = ½mv² where m is mass and v is velocity.', 'Medium', 2, 5);
INSERT INTO question_options (question_id, option_text, is_correct, position) VALUES
(38, 'KE = mv', 0, 1), (38, 'KE = ½mv²', 1, 2), (38, 'KE = mgh', 0, 3), (38, 'KE = ma', 0, 4);

-- Quiz 10: Chemistry (New Quiz)
INSERT INTO quizzes (teacher_id, title, description, category_id, subject_id, topic_id, difficulty, language, time_limit_minutes, passing_score, visibility, tags, status, featured) VALUES
(2, 'Chemistry: Elements & Compounds', 'Learn about elements, compounds, and chemical reactions.', 2, 4, 4, 'Easy', 'English', 8, 50, 'public', 'chemistry,elements,compounds', 'published', 0);

-- Question 16: Chemistry
INSERT INTO questions (quiz_id, question_text, question_type, explanation, difficulty, points, position) VALUES
(10, 'What is the chemical symbol for water?', 'mcq', 'Water is H₂O (two hydrogen atoms and one oxygen atom).', 'Easy', 1, 1);
INSERT INTO question_options (question_id, option_text, is_correct, position) VALUES
(39, 'HO', 0, 1), (39, 'H₂O', 1, 2), (39, 'OH₂', 0, 3), (39, 'O₂H', 0, 4);

-- Question 17: Chemistry
INSERT INTO questions (quiz_id, question_text, question_type, explanation, difficulty, points, position) VALUES
(10, 'The chemical symbol for table salt is:', 'mcq', 'Table salt is Sodium Chloride (NaCl).', 'Easy', 1, 2);
INSERT INTO question_options (question_id, option_text, is_correct, position) VALUES
(40, 'NaCl', 1, 1), (40, 'KCl', 0, 2), (40, 'CaCl₂', 0, 3), (40, 'MgCl₂', 0, 4);

-- Question 18: Chemistry
INSERT INTO questions (quiz_id, question_text, question_type, explanation, difficulty, points, position) VALUES
(10, 'Which gas is most abundant in Earth''s atmosphere?', 'mcq', 'Nitrogen makes up about 78% of Earth''s atmosphere.', 'Easy', 1, 3);
INSERT INTO question_options (question_id, option_text, is_correct, position) VALUES
(41, 'Oxygen', 0, 1), (41, 'Carbon Dioxide', 0, 2), (41, 'Nitrogen', 1, 3), (41, 'Hydrogen', 0, 4);

-- Question 19: Chemistry
INSERT INTO questions (quiz_id, question_text, question_type, explanation, difficulty, points, position) VALUES
(10, 'What is the pH value of pure water?', 'mcq', 'Pure water has a neutral pH of 7.', 'Easy', 1, 4);
INSERT INTO question_options (question_id, option_text, is_correct, position) VALUES
(42, '0', 0, 1), (42, '7', 1, 2), (42, '14', 0, 3), (42, '1', 0, 4);

-- Question 20: Chemistry
INSERT INTO questions (quiz_id, question_text, question_type, explanation, difficulty, points, position) VALUES
(10, 'Which element has the atomic number 6?', 'mcq', 'Carbon has atomic number 6 (6 protons).', 'Medium', 1, 5);
INSERT INTO question_options (question_id, option_text, is_correct, position) VALUES
(43, 'Nitrogen', 0, 1), (43, 'Carbon', 1, 2), (43, 'Oxygen', 0, 3), (43, 'Boron', 0, 4);

-- Achievements
INSERT INTO achievements (name, description, icon, xp_reward, condition_type, condition_value) VALUES
('First Quiz',       'Complete your first quiz',        '🏆', 50,  'quizzes_completed', 1),
('10 Quizzes',       'Complete 10 quizzes',             '🎯', 200, 'quizzes_completed', 10),
('100 Questions',    'Answer 100 questions',            '📝', 250, 'questions_answered', 100),
('7-Day Streak',     'Maintain a 7 day streak',         '🔥', 300, 'streak_days', 7),
('Perfect Score',    'Score 100% on any quiz',          '💯', 500, 'perfect_score', 1),
('Math Master',      'Complete 3 mathematics quizzes',  '➕', 150, 'category_quizzes', 1),
('Science Explorer', 'Complete 3 science quizzes',      '🔬', 150, 'category_quizzes', 2),
('Fast Solver',      'Finish a quiz in under 5 minutes','⚡', 100, 'fast_solver', 1);

-- Sample XP log
INSERT INTO xp_transactions (user_id, amount, reason) VALUES
(3, 50, 'Completed quiz #1'), (3, 30, 'Completed quiz #5'),
(4, 80, 'Completed quiz #2'), (4, 60, 'Completed quiz #3'),
(5, 40, 'Completed quiz #6');

-- Sample class
INSERT INTO classes (teacher_id, name, description, code) VALUES
(2, 'SSC Batch 2026', 'Mathematics and ICT practice group', 'SSC2026');

INSERT INTO class_members (class_id, student_id) VALUES
(1, 3), (1, 4);

-- Sample notifications
INSERT INTO notifications (user_id, type, content) VALUES
(3, 'achievement', 'You unlocked the First Quiz badge!'),
(4, 'streak', 'You are on a 5 day streak. Keep it up!');

-- =============================================================
-- SAMPLE / USEFUL QUERIES
-- =============================================================

-- 1. All published quizzes with category name
SELECT q.id, q.title, c.name AS category, q.difficulty, q.time_limit_minutes, q.attempt_count
FROM quizzes q
LEFT JOIN categories c ON c.id = q.category_id
WHERE q.status = 'published'
ORDER BY q.featured DESC, q.created_at DESC;

-- 2. Search quizzes by title/tags/creator
SELECT q.id, q.title, q.difficulty, q.attempt_count, u.username AS creator
FROM quizzes q
JOIN users u ON u.id = q.teacher_id
WHERE q.status = 'published'
  AND (q.title LIKE '%mat%' OR q.tags LIKE '%mat%' OR u.username LIKE '%mat%');

-- 3. Leaderboard (all-time)
SELECT ROW_NUMBER() OVER (ORDER BY u.xp DESC) AS rank,
       u.username, u.full_name, u.xp, u.level
FROM users u WHERE u.role = 'STUDENT' ORDER BY u.xp DESC;

-- 4. Weekly leaderboard (XP earned in last 7 days)
SELECT ROW_NUMBER() OVER (ORDER BY SUM(x.amount) DESC) AS rank,
       u.username, SUM(x.amount) AS weekly_xp
FROM xp_transactions x
JOIN users u ON u.id = x.user_id
WHERE x.created_at >= DATE_SUB(NOW(), INTERVAL 7 DAY)
GROUP BY u.id ORDER BY weekly_xp DESC;

-- 5. Dashboard stats for a user
SELECT (SELECT COUNT(*) FROM quiz_attempts WHERE user_id = 3 AND status = 'completed') AS quizzes_done,
       (SELECT SUM(correct_count) FROM quiz_attempts WHERE user_id = 3) AS correct_answers,
       (SELECT ROUND(AVG(accuracy),1) FROM quiz_attempts WHERE user_id = 3) AS avg_accuracy,
       (SELECT xp FROM users WHERE id = 3) AS total_xp,
       (SELECT level FROM users WHERE id = 3) AS level,
       (SELECT current_streak FROM users WHERE id = 3) AS streak;

-- 6. Weak topics: topics where user accuracy is below 50%
SELECT t.name AS topic, COUNT(qa.id) AS attempts,
       ROUND(AVG(qa.accuracy),1) AS avg_accuracy
FROM quiz_attempts qa
JOIN quizzes q ON q.id = qa.quiz_id
JOIN topics t ON t.id = q.topic_id
WHERE qa.user_id = 3
GROUP BY t.id HAVING avg_accuracy < 50;

-- 7. Most popular quizzes
SELECT title, attempt_count, avg_score FROM quizzes
WHERE status = 'published' ORDER BY attempt_count DESC LIMIT 10;

-- 8. Top rated quizzes
SELECT q.title, ROUND(AVG(r.rating),1) AS avg_rating, COUNT(r.id) AS ratings
FROM quizzes q JOIN ratings r ON r.quiz_id = q.id
GROUP BY q.id ORDER BY avg_rating DESC, ratings DESC;

-- 9. User achievements with icons
SELECT a.name, a.icon, a.description, ua.unlocked_at
FROM user_achievements ua
JOIN achievements a ON a.id = ua.achievement_id
WHERE ua.user_id = 3 ORDER BY ua.unlocked_at DESC;

-- 10. Class roster with progress
SELECT c.name AS class, u.full_name, u.xp, u.level,
       (SELECT COUNT(*) FROM quiz_attempts qa WHERE qa.user_id = u.id) AS quizzes_done
FROM classes c
JOIN class_members cm ON cm.class_id = c.id
JOIN users u ON u.id = cm.student_id
WHERE c.code = 'SSC2026'
ORDER BY u.xp DESC;

-- =============================================================
-- QUERIES FOR NEW 20 MCQ QUESTIONS
-- =============================================================

-- 11. Get all questions for a specific quiz with correct answer
SELECT q.id AS question_id, q.question_text, q.question_type, q.explanation,
       q.difficulty, q.points,
       opt.option_text AS correct_answer
FROM questions q
JOIN question_options opt ON opt.question_id = q.id AND opt.is_correct = 1
WHERE q.quiz_id = 7
ORDER BY q.position;

-- 12. Get all options for a question (for quiz player)
SELECT q.question_text, q.explanation,
       o.option_text, o.is_correct, o.position
FROM questions q
JOIN question_options o ON o.question_id = q.id
WHERE q.id = 24
ORDER BY o.position;

-- 13. Quiz summary with question count
SELECT q.id AS quiz_id, q.title, q.difficulty, q.time_limit_minutes,
       COUNT(qs.id) AS total_questions,
       SUM(qs.points) AS total_points
FROM quizzes q
JOIN questions qs ON qs.quiz_id = q.id
WHERE q.id IN (7, 8, 9, 10)
GROUP BY q.id;

-- 14. Questions by difficulty level
SELECT difficulty, COUNT(*) AS question_count
FROM questions
GROUP BY difficulty
ORDER BY FIELD(difficulty, 'Easy', 'Medium', 'Hard', 'Expert');

-- 15. Questions by category
SELECT c.name AS category, COUNT(q.id) AS question_count
FROM questions q
JOIN quizzes qz ON qz.id = q.quiz_id
JOIN categories c ON c.id = qz.category_id
GROUP BY c.id
ORDER BY question_count DESC;

-- 16. Get quiz with all questions and options (complete quiz data)
SELECT qz.title AS quiz_title, qz.difficulty AS quiz_difficulty,
       qz.time_limit_minutes, qz.passing_score,
       q.question_text, q.explanation, q.points,
       GROUP_CONCAT(
           CONCAT(o.option_text, CASE WHEN o.is_correct = 1 THEN ' [CORRECT]' ELSE '' END)
           ORDER BY o.position SEPARATOR ' | '
       ) AS options
FROM quizzes qz
JOIN questions q ON q.quiz_id = qz.id
JOIN question_options o ON o.question_id = q.id
WHERE qz.id = 7
GROUP BY q.id
ORDER BY q.position;

-- 17. Filter quizzes by category and difficulty
SELECT qz.id, qz.title, c.name AS category, qz.difficulty,
       qz.time_limit_minutes, qz.attempt_count
FROM quizzes qz
JOIN categories c ON c.id = qz.category_id
WHERE qz.status = 'published'
  AND c.name = 'Science'
  AND qz.difficulty = 'Medium'
ORDER BY qz.attempt_count DESC;

-- 18. Search questions by keyword
SELECT q.id, q.question_text, qz.title AS quiz_name, q.difficulty
FROM questions q
JOIN quizzes qz ON qz.id = q.quiz_id
WHERE q.question_text LIKE '%energy%'
   OR q.question_text LIKE '%gravity%'
   OR q.question_text LIKE '%atom%';

-- 19. Get questions with no correct answer set (data validation)
SELECT q.id, q.question_text, q.quiz_id
FROM questions q
LEFT JOIN question_options o ON o.question_id = q.id AND o.is_correct = 1
WHERE o.id IS NULL;

-- 20. Quiz statistics: average score and completion rate
SELECT qz.id, qz.title,
       COUNT(qa.id) AS total_attempts,
       ROUND(AVG(qa.accuracy), 1) AS avg_accuracy,
       ROUND(AVG(qa.score), 1) AS avg_score,
       MIN(qa.score) AS min_score,
       MAX(qa.score) AS max_score
FROM quizzes qz
LEFT JOIN quiz_attempts qa ON qa.quiz_id = qz.id AND qa.status = 'completed'
WHERE qz.id IN (7, 8, 9, 10)
GROUP BY qz.id;

-- =============================================================
-- QUERIES FOR QUIZ TOPICS
-- =============================================================

-- 21. All 34 topics with their subject and category (full hierarchy)
SELECT t.id AS topic_id, t.name AS topic,
       s.name AS subject, c.name AS category
FROM topics t
JOIN subjects s ON s.id = t.subject_id
JOIN categories c ON c.id = s.category_id
ORDER BY c.sort_order, s.name, t.name;

-- 22. Topic count per category
SELECT c.name AS category, COUNT(t.id) AS topic_count
FROM categories c
JOIN subjects s ON s.category_id = c.id
LEFT JOIN topics t ON t.subject_id = s.id
GROUP BY c.id
ORDER BY topic_count DESC;

-- 23. Topics that already have published quizzes vs topics without quizzes
SELECT t.name AS topic_without_quiz
FROM topics t
LEFT JOIN quizzes q ON q.topic_id = t.id AND q.status = 'published'
WHERE q.id IS NULL;

-- 24. Search a topic by keyword and list its quizzes
SELECT t.name AS topic, qz.title, qz.difficulty, qz.attempt_count
FROM topics t
JOIN quizzes qz ON qz.topic_id = t.id
WHERE t.name LIKE '%equation%' OR t.name LIKE '%physics%';

-- 25. Total topic summary (counts only)
SELECT COUNT(*) AS total_topics FROM topics;
