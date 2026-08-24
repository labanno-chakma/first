export const MOCK_CATEGORIES = [
  { id: 1, name: 'Mathematics', slug: 'mathematics', icon: '➕', description: 'Numbers, algebra, geometry', quizCount: 2 },
  { id: 2, name: 'Science', slug: 'science', icon: '🔬', description: 'Physics, chemistry, biology', quizCount: 3 },
  { id: 3, name: 'English', slug: 'english', icon: '📖', description: 'Grammar and literature', quizCount: 1 },
  { id: 4, name: 'Bangla', slug: 'bangla', icon: '📚', description: 'Bangla grammar and literature', quizCount: 0 },
  { id: 5, name: 'ICT', slug: 'ict', icon: '💻', description: 'Information & Communication Technology', quizCount: 1 },
  { id: 6, name: 'General Knowledge', slug: 'general-knowledge', icon: '🌍', description: 'GK for competitive exams', quizCount: 1 },
  { id: 7, name: 'Programming', slug: 'programming', icon: '🖥️', description: 'Coding and computer science', quizCount: 1 },
];

export const MOCK_QUIZZES = [
  { id: 1, title: 'SSC Mathematics - Quadratic Equations', description: 'Practice quadratic equations for SSC Board exam.', categoryIcon: '➕', categoryName: 'Mathematics', difficulty: 'Medium', language: 'English', timeLimitMinutes: 10, passingScore: 40, attemptCount: 120, ratingCount: 15, avgRating: 4.2, questionCount: 5, tags: 'ssc,math,board-exam', visibility: 'public', status: 'published', featured: true },
  { id: 2, title: "Physics: Newton's Laws of Motion", description: "Master Newton's three laws with this timed quiz.", categoryIcon: '🔬', categoryName: 'Science', difficulty: 'Easy', language: 'English', timeLimitMinutes: 8, passingScore: 50, attemptCount: 95, ratingCount: 12, avgRating: 4.5, questionCount: 4, tags: 'physics,newton,hsc', visibility: 'public', status: 'published', featured: true },
  { id: 3, title: 'Bangladesh General Knowledge', description: 'General knowledge quiz about the history of Bangladesh.', categoryIcon: '🌍', categoryName: 'General Knowledge', difficulty: 'Medium', language: 'Bangla + English', timeLimitMinutes: 10, passingScore: 50, attemptCount: 200, ratingCount: 25, avgRating: 4.7, questionCount: 4, tags: 'gk,bcs,bangladesh', visibility: 'public', status: 'published', featured: true },
  { id: 4, title: 'Java Programming Basics', description: 'Test your Java fundamentals.', categoryIcon: '🖥️', categoryName: 'Programming', difficulty: 'Hard', language: 'English', timeLimitMinutes: 12, passingScore: 50, attemptCount: 75, ratingCount: 10, avgRating: 4.0, questionCount: 4, tags: 'java,programming', visibility: 'public', status: 'published', featured: true },
  { id: 5, title: 'ICT Fundamentals - Networking', description: 'Chapter wise networking practice for HSC.', categoryIcon: '💻', categoryName: 'ICT', difficulty: 'Easy', language: 'English', timeLimitMinutes: 6, passingScore: 60, attemptCount: 60, ratingCount: 8, avgRating: 4.3, questionCount: 3, tags: 'ict,hsc,networking', visibility: 'public', status: 'published', featured: false },
  { id: 6, title: 'English Grammar: Parts of Speech', description: 'Identify parts of speech in given sentences.', categoryIcon: '📖', categoryName: 'English', difficulty: 'Easy', language: 'English', timeLimitMinutes: 5, passingScore: 60, attemptCount: 85, ratingCount: 11, avgRating: 4.4, questionCount: 3, tags: 'english,grammar,ssc', visibility: 'public', status: 'published', featured: false },
  { id: 7, title: 'Mathematics - Advanced Algebra', description: 'Practice advanced algebra concepts for competitive exams.', categoryIcon: '➕', categoryName: 'Mathematics', difficulty: 'Medium', language: 'English', timeLimitMinutes: 10, passingScore: 50, attemptCount: 40, ratingCount: 5, avgRating: 4.1, questionCount: 5, tags: 'math,algebra,advanced', visibility: 'public', status: 'published', featured: false },
  { id: 8, title: 'Geometry Fundamentals', description: 'Master geometry concepts with this comprehensive quiz.', categoryIcon: '➕', categoryName: 'Mathematics', difficulty: 'Medium', language: 'English', timeLimitMinutes: 8, passingScore: 50, attemptCount: 55, ratingCount: 7, avgRating: 4.3, questionCount: 5, tags: 'geometry,math,triangles', visibility: 'public', status: 'published', featured: false },
  { id: 9, title: 'Physics: Energy & Motion', description: 'Test your understanding of energy, motion, and forces.', categoryIcon: '🔬', categoryName: 'Science', difficulty: 'Medium', language: 'English', timeLimitMinutes: 8, passingScore: 50, attemptCount: 48, ratingCount: 6, avgRating: 4.2, questionCount: 5, tags: 'physics,energy,motion', visibility: 'public', status: 'published', featured: false },
  { id: 10, title: 'Chemistry: Elements & Compounds', description: 'Learn about elements, compounds, and chemical reactions.', categoryIcon: '🔬', categoryName: 'Science', difficulty: 'Easy', language: 'English', timeLimitMinutes: 8, passingScore: 50, attemptCount: 38, ratingCount: 4, avgRating: 4.0, questionCount: 5, tags: 'chemistry,elements,compounds', visibility: 'public', status: 'published', featured: false },
];

function mcq(id, quizId, text, explanation, difficulty, points, opts) {
  return { id, quizId, questionText: text, questionType: 'mcq', explanation, difficulty, points, position: id, options: opts.map((o, i) => ({ id: id * 100 + i + 1, questionId: id, optionText: o[0], isCorrect: o[1], position: i + 1 })) };
}

export const MOCK_QUESTIONS = {
  1: [
    mcq(1, 1, 'What is the discriminant of x² + 5x + 6 = 0?', 'D = b² - 4ac = 25 - 24 = 1', 'Medium', 1, [['1', true], ['25', false], ['24', false], ['6', false]]),
    mcq(2, 1, 'What are the roots of x² - 5x + 6 = 0?', 'Factorise: (x-2)(x-3) = 0, so roots are 2 and 3.', 'Medium', 1, [['2 and 3', true], ['-2 and -3', false], ['1 and 6', false], ['5 and 1', false]]),
    mcq(3, 1, 'The sum of the roots of x² - 7x + 10 = 0 is:', 'Sum of roots = -b/a = 7.', 'Medium', 1, [['7', true], ['10', false], ['-7', false], ['3', false]]),
    mcq(4, 1, 'The product of the roots of x² + 3x - 4 = 0 is:', 'Product of roots = c/a = -4.', 'Medium', 1, [['-4', true], ['4', false], ['3', false], ['-3', false]]),
    mcq(5, 1, 'How many real roots does x² + 4x + 5 = 0 have?', 'Discriminant = 16 - 20 = -4 < 0, so no real roots.', 'Hard', 2, [['0', true], ['2', false], ['1', false], ['Infinite', false]]),
  ],
  2: [
    mcq(6, 2, 'Which law states F = ma?', "Newton's Second Law of Motion states F = ma.", 'Easy', 1, [['First Law', false], ['Second Law', true], ['Third Law', false], ['Law of Gravitation', false]]),
    mcq(7, 2, 'An object at rest stays at rest unless acted on by a force. This is the ___ law.', "This is Newton's First Law (Law of Inertia).", 'Easy', 1, [['First', true], ['Second', false], ['Third', false], ['Fourth', false]]),
    mcq(8, 2, 'For every action there is an equal and opposite reaction. Which law?', "This is Newton's Third Law.", 'Easy', 1, [['First Law', false], ['Second Law', false], ['Third Law', true], ['Law of Gravity', false]]),
    mcq(9, 2, 'The SI unit of force is:', 'Force is measured in Newton (N).', 'Easy', 1, [['Joule', false], ['Watt', false], ['Newton', true], ['Pascal', false]]),
  ],
  3: [
    mcq(10, 3, 'In which year did Bangladesh achieve independence?', 'Bangladesh gained independence in 1971.', 'Easy', 1, [['1947', false], ['1952', false], ['1971', true], ['1991', false]]),
    mcq(11, 3, 'Who is known as the Father of the Nation of Bangladesh?', 'Sheikh Mujibur Rahman.', 'Easy', 1, [['Ziaur Rahman', false], ['Sheikh Mujibur Rahman', true], ['General Ershad', false], ['Dr. Muhammad Yunus', false]]),
    mcq(12, 3, 'The national language movement started in which year?', 'The language movement began in 1952.', 'Medium', 1, [['1947', false], ['1952', true], ['1966', false], ['1971', false]]),
    mcq(13, 3, 'What is the national bird of Bangladesh?', 'The magpie robin (Doel).', 'Easy', 1, [['Crow', false], ['Magpie Robin', true], ['Peacock', false], ['Eagle', false]]),
  ],
  4: [
    mcq(14, 4, 'Which keyword is used to define a class in Java?', 'The class keyword defines a class.', 'Easy', 1, [['class', true], ['struct', false], ['object', false], ['define', false]]),
    mcq(15, 4, 'What is the entry point method of a Java program?', 'public static void main(String[] args).', 'Easy', 1, [['run()', false], ['start()', false], ['main()', true], ['execute()', false]]),
    mcq(16, 4, 'Java is a platform-independent language. True or False?', 'Java compiles to bytecode run on JVM.', 'Easy', 1, [['True', true], ['False', false]]),
    mcq(17, 4, 'Which of these is NOT a primitive data type in Java?', 'String is a reference type, not primitive.', 'Hard', 2, [['int', false], ['double', false], ['boolean', false], ['String', true]]),
  ],
  5: [
    mcq(18, 5, 'What does LAN stand for?', 'Local Area Network.', 'Easy', 1, [['Local Area Network', true], ['Large Area Network', false], ['Local Access Node', false], ['Linked Area Network', false]]),
    mcq(19, 5, 'Which device connects a computer to the internet?', 'A router/modem connects to the internet.', 'Easy', 1, [['Printer', false], ['Router', true], ['Scanner', false], ['Speaker', false]]),
    mcq(20, 5, 'HTTP stands for HyperText Transfer Protocol. True or False?', 'Correct, HTTP is HyperText Transfer Protocol.', 'Easy', 1, [['True', true], ['False', false]]),
  ],
  6: [
    mcq(21, 6, 'In "She runs fast", the word "fast" is a/an:', 'Fast modifies the verb "runs", so it is an adverb.', 'Easy', 1, [['Adjective', false], ['Adverb', true], ['Noun', false], ['Verb', false]]),
    mcq(22, 6, 'Which word is a conjunction in "bread and butter"?', '"and" joins two nouns, it is a conjunction.', 'Easy', 1, [['bread', false], ['and', true], ['butter', false], ['none', false]]),
    mcq(23, 6, 'The word "beautiful" is an adjective. True or False?', 'Correct, beautiful describes a noun.', 'Easy', 1, [['True', true], ['False', false]]),
  ],
  7: [
    mcq(24, 7, 'What is the value of x in the equation 2x + 5 = 15?', 'Solving: 2x = 10, x = 5', 'Easy', 1, [['3', false], ['5', true], ['7', false], ['10', false]]),
    mcq(25, 7, 'Which of the following is a linear equation?', 'A linear equation has degree 1. 3x + 2 = 0 is linear.', 'Easy', 1, [['x² + 2 = 0', false], ['3x + 2 = 0', true], ['x³ = 8', false], ['1/x = 4', false]]),
    mcq(26, 7, 'The HCF of 12 and 18 is:', 'HCF(12,18) = 6', 'Medium', 1, [['3', false], ['6', true], ['9', false], ['12', false]]),
    mcq(27, 7, 'If a:b = 2:3 and b:c = 4:5, then a:c = ?', 'a:b:c = 8:12:15, so a:c = 8:15', 'Hard', 2, [['2:5', false], ['8:15', true], ['4:5', false], ['2:3', false]]),
    mcq(28, 7, 'What is the square root of 144?', '√144 = 12', 'Easy', 1, [['10', false], ['11', false], ['12', true], ['14', false]]),
  ],
  8: [
    mcq(29, 8, 'The sum of angles in a triangle is:', 'Sum of angles in any triangle = 180°', 'Easy', 1, [['90°', false], ['180°', true], ['270°', false], ['360°', false]]),
    mcq(30, 8, 'What is the area of a circle with radius 7 cm? (Use π = 22/7)', 'Area = πr² = (22/7) × 7 × 7 = 154 cm²', 'Medium', 1, [['144 cm²', false], ['154 cm²', true], ['156 cm²', false], ['148 cm²', false]]),
    mcq(31, 8, 'A right-angled triangle has sides 3, 4, 5. The hypotenuse is:', 'In a right triangle, the longest side is the hypotenuse = 5', 'Easy', 1, [['3', false], ['4', false], ['5', true], ['7', false]]),
    mcq(32, 8, 'The perimeter of a square with side 6 cm is:', 'Perimeter = 4 × side = 4 × 6 = 24 cm', 'Easy', 1, [['12 cm', false], ['18 cm', false], ['24 cm', true], ['36 cm', false]]),
    mcq(33, 8, 'How many parallel sides does a trapezium have?', 'A trapezium has exactly one pair of parallel sides.', 'Medium', 1, [['0', false], ['1', true], ['2', false], ['4', false]]),
  ],
  9: [
    mcq(34, 9, 'The unit of energy is:', 'Energy is measured in Joules (J).', 'Easy', 1, [['Newton', false], ['Joule', true], ['Watt', false], ['Pascal', false]]),
    mcq(35, 9, 'What is the SI unit of power?', 'Power is measured in Watts (W).', 'Easy', 1, [['Joule', false], ['Newton', false], ['Watt', true], ['Volt', false]]),
    mcq(36, 9, 'The acceleration due to gravity on Earth is approximately:', 'g = 9.8 m/s², often rounded to 10 m/s².', 'Medium', 1, [['8.5 m/s²', false], ['9.8 m/s²', true], ['10.5 m/s²', false], ['12 m/s²', false]]),
    mcq(37, 9, 'Which type of energy is stored in a stretched rubber band?', 'Elastic potential energy is stored in stretched objects.', 'Medium', 1, [['Kinetic energy', false], ['Thermal energy', false], ['Elastic potential energy', true], ['Chemical energy', false]]),
    mcq(38, 9, 'What is the formula for kinetic energy?', 'KE = ½mv² where m is mass and v is velocity.', 'Medium', 2, [['KE = mv', false], ['KE = ½mv²', true], ['KE = mgh', false], ['KE = ma', false]]),
  ],
  10: [
    mcq(39, 10, 'What is the chemical symbol for water?', 'Water is H₂O (two hydrogen atoms and one oxygen atom).', 'Easy', 1, [['HO', false], ['H₂O', true], ['OH₂', false], ['O₂H', false]]),
    mcq(40, 10, 'The chemical symbol for table salt is:', 'Table salt is Sodium Chloride (NaCl).', 'Easy', 1, [['NaCl', true], ['KCl', false], ['CaCl₂', false], ['MgCl₂', false]]),
    mcq(41, 10, 'Which gas is most abundant in Earth\'s atmosphere?', 'Nitrogen makes up about 78% of Earth\'s atmosphere.', 'Easy', 1, [['Oxygen', false], ['Carbon Dioxide', false], ['Nitrogen', true], ['Hydrogen', false]]),
    mcq(42, 10, 'What is the pH value of pure water?', 'Pure water has a neutral pH of 7.', 'Easy', 1, [['0', false], ['7', true], ['14', false], ['1', false]]),
    mcq(43, 10, 'Which element has the atomic number 6?', 'Carbon has atomic number 6 (6 protons).', 'Medium', 1, [['Nitrogen', false], ['Carbon', true], ['Oxygen', false], ['Boron', false]]),
  ],
};

export const MOCK_LEADERBOARD = [
  { rank: 1, fullName: 'Nusrat Jahan', username: 'nusrat', xp: 540, level: 3 },
  { rank: 2, fullName: 'Rafi Ahmed', username: 'rafi', xp: 320, level: 2 },
  { rank: 3, fullName: 'Sadia Islam', username: 'sadia', xp: 120, level: 1 },
];

export const MOCK_ACHIEVEMENTS = [
  { id: 1, name: 'First Quiz', description: 'Complete your first quiz', icon: '🏆', xpReward: 50, unlocked: true },
  { id: 2, name: '10 Quizzes', description: 'Complete 10 quizzes', icon: '🎯', xpReward: 200, unlocked: false, progress: 3, total: 10 },
  { id: 3, name: '7-Day Streak', description: 'Maintain a 7 day streak', icon: '🔥', xpReward: 300, unlocked: false, progress: 3, total: 7 },
  { id: 4, name: 'Perfect Score', description: 'Score 100% on any quiz', icon: '💯', xpReward: 500, unlocked: false },
  { id: 5, name: 'Math Master', description: 'Complete 3 math quizzes', icon: '➕', xpReward: 150, unlocked: false, progress: 1, total: 3 },
  { id: 6, name: 'Science Explorer', description: 'Complete 3 science quizzes', icon: '🔬', xpReward: 150, unlocked: false, progress: 2, total: 3 },
  { id: 7, name: 'Fast Solver', description: 'Finish a quiz in under 5 minutes', icon: '⚡', xpReward: 100, unlocked: false },
  { id: 8, name: '100 Questions', description: 'Answer 100 questions', icon: '📝', xpReward: 250, unlocked: false, progress: 23, total: 100 },
];
