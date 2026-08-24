import React, { useState, useEffect, useCallback, useRef } from 'react';
import { api, getErrorMessage } from '../api';
import { useApp } from '../AppContext';

function shuffleArray(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function mapQuestions(rawQuestions, randomMode) {
  let qs = rawQuestions.map((q) => ({
    id: q.id,
    questionText: q.text,
    questionType: q.type,
    points: q.points,
    difficulty: q.difficulty,
    explanation: q.explanation,
    options: (q.options || []).map((o) => ({
      id: o.id,
      optionText: o.text,
      isCorrect: o.correct,
      position: o.position,
    })),
  }));
  if (randomMode) {
    qs = shuffleArray(qs);
    qs = qs.map((q) => ({
      ...q,
      options: q.options ? shuffleArray(q.options) : [],
    }));
  }
  return qs;
}

function QuizPlay({ navData, onNavigate, user }) {
  const { t } = useApp();
  const quizId = navData?.quizId;
  const quiz = navData?.quiz;
  const practiceMode = navData?.practiceMode || false;
  const randomMode = navData?.randomMode || false;

  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [reviewed, setReviewed] = useState({});
  const [timeLeft, setTimeLeft] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const [submitted, setSubmitted] = useState(false);
  const [confirmSubmit, setConfirmSubmit] = useState(false);
  const timerRef = useRef(null);
  const elapsedRef = useRef(null);
  const answersRef = useRef(answers);

  useEffect(() => {
    answersRef.current = answers;
  }, [answers]);

  const handleSubmit = useCallback(() => {
    if (submitted) return;
    setSubmitted(true);
    clearInterval(timerRef.current);
    clearInterval(elapsedRef.current);

    const totalQuestions = questions.length;
    let correct = 0;
    let incorrect = 0;
    let skipped = 0;
    let totalPoints = 0;
    let earnedPoints = 0;

    questions.forEach((q) => {
      totalPoints += q.points || 1;
      const ans = answersRef.current[q.id];
      if (!ans) {
        skipped++;
      } else if (ans.isCorrect) {
        correct++;
        earnedPoints += q.points || 1;
      } else {
        incorrect++;
      }
    });

    const result = {
      quizId,
      quiz,
      questions,
      answers: { ...answersRef.current },
      totalQuestions,
      correct,
      incorrect,
      skipped,
      totalPoints,
      earnedPoints,
      percentage: totalQuestions > 0 ? Math.round((correct / totalQuestions) * 100) : 0,
      accuracy: totalQuestions > 0 ? Math.round((correct / (correct + incorrect)) * 100) || 0 : 0,
      timeTaken: elapsed,
      timeLimit: practiceMode ? 0 : (quiz?.timeLimitMinutes || 10) * 60,
      practiceMode,
    };

    onNavigate('quiz-result', result);
  }, [submitted, questions, quizId, quiz, elapsed, practiceMode, onNavigate]);

  useEffect(() => {
    const load = async () => {
      try {
        const endpoint = practiceMode
          ? `/quizzes/${quizId}/practice`
          : `/quizzes/${quizId}/play`;
        const res = await api.get(endpoint);
        const qs = mapQuestions(res.data.questions || [], randomMode);
        setQuestions(qs);
        const totalSecs = practiceMode ? 0 : (quiz?.timeLimitMinutes || 10) * 60;
        setTimeLeft(totalSecs);
      } catch (err) {
        setError(getErrorMessage(err));
      } finally {
        setLoading(false);
      }
    };
    if (quizId) load();
  }, [quizId, quiz, randomMode, practiceMode]);

  useEffect(() => {
    if (loading || practiceMode || submitted) return;

    timerRef.current = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timerRef.current);
          handleSubmit();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    elapsedRef.current = setInterval(() => {
      setElapsed((prev) => prev + 1);
    }, 1000);

    return () => {
      clearInterval(timerRef.current);
      clearInterval(elapsedRef.current);
    };
  }, [loading, practiceMode, submitted, handleSubmit]);

  useEffect(() => {
    if (loading || !practiceMode || submitted) return;
    elapsedRef.current = setInterval(() => {
      setElapsed((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(elapsedRef.current);
  }, [loading, practiceMode, submitted]);

  useEffect(() => {
    if (!quizId || Object.keys(answers).length === 0) return;
    const key = `quizora_quiz_${quizId}`;
    localStorage.setItem(key, JSON.stringify({ answers, currentIndex, elapsed }));
  }, [quizId, answers, currentIndex, elapsed]);

  useEffect(() => {
    if (!quizId) return;
    const key = `quizora_quiz_${quizId}`;
    try {
      const saved = JSON.parse(localStorage.getItem(key));
      if (saved?.answers) setAnswers(saved.answers);
      if (saved?.currentIndex) setCurrentIndex(saved.currentIndex);
      if (saved?.elapsed) setElapsed(saved.elapsed);
    } catch (e) { /* ignore */ }
  }, [quizId]);

  const formatTimer = (secs) => {
    if (secs <= 0 && !practiceMode) return '00:00';
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const selectAnswer = (questionId, option) => {
    setAnswers((prev) => ({
      ...prev,
      [questionId]: {
        optionId: option.id,
        isCorrect: option.isCorrect,
        text: option.optionText,
      },
    }));
  };

  const selectFillBlank = (questionId, text) => {
    const q = questions.find((q) => q.id === questionId);
    if (!q) return;
    const correct = q.options?.find(
      (o) => o.optionText.toLowerCase().trim() === text.toLowerCase().trim()
    );
    setAnswers((prev) => ({
      ...prev,
      [questionId]: {
        optionId: correct?.id || null,
        isCorrect: !!correct,
        text,
      },
    }));
  };

  const toggleReview = (questionId) => {
    setReviewed((prev) => ({ ...prev, [questionId]: !prev[questionId] }));
  };

  const goTo = (index) => {
    if (index >= 0 && index < questions.length) setCurrentIndex(index);
  };

  if (loading) {
    return (
      <main className="quiz-play-page">
        <div className="quiz-play-loading">
          <div className="spinner"></div>
          <p>{t('loadingQuestions')}</p>
        </div>
      </main>
    );
  }

  if (error) {
    return (
      <main className="quiz-play-page">
        <div className="error-banner" style={{ maxWidth: 600, margin: '60px auto' }}>
          {error}
          <button onClick={() => onNavigate('home')}>×</button>
        </div>
      </main>
    );
  }

  if (questions.length === 0) {
    return (
      <main className="quiz-play-page">
        <div className="empty-state" style={{ padding: 80 }}>
          <h2>{t('noQuestions')}</h2>
          <p>{t('noQuestionsDesc')}</p>
          <button className="btn btn-primary" style={{ marginTop: 16 }} onClick={() => onNavigate('home')}>
            {t('goHome')}
          </button>
        </div>
      </main>
    );
  }

  const currentQ = questions[currentIndex];
  const totalAnswered = Object.keys(answers).length;
  const totalMarked = Object.values(reviewed).filter(Boolean).length;
  const timerWarning = timeLeft <= 60 && timeLeft > 0 && !practiceMode;
  const timerCritical = timeLeft <= 30 && !practiceMode;
  const currentAnswer = answers[currentQ.id];
  const showFeedback = practiceMode && currentAnswer;

  return (
    <main className="quiz-play-page">
      {/* Top bar */}
      <div className="quiz-play-topbar">
        <div className="topbar-left">
          <button className="btn btn-ghost btn-sm" onClick={() => setConfirmSubmit(true)}>
            {t('exit')}
          </button>
          <span className="topbar-title">{quiz?.title || 'Quiz'}</span>
        </div>
        <div className="topbar-center">
          {!practiceMode && (
            <div className={`timer ${timerWarning ? 'warning' : ''} ${timerCritical ? 'critical' : ''}`}>
              <span className="timer-icon">⏱</span>
              <span className="timer-text">{formatTimer(timeLeft)}</span>
            </div>
          )}
          {practiceMode && (
            <div className="timer practice">
              <span className="timer-icon">📖</span>
              <span className="timer-text">{t('practice')}</span>
              <span className="timer-elapsed">{formatTimer(elapsed)}</span>
            </div>
          )}
        </div>
        <div className="topbar-right">
          <span className="topbar-stat">{totalAnswered}/{questions.length} {t('answered')}</span>
          <button className="btn btn-primary btn-sm" onClick={() => setConfirmSubmit(true)}>
            {t('submit')}
          </button>
        </div>
      </div>

      <div className="quiz-play-body">
        {/* Question navigation sidebar */}
        <aside className="quiz-nav-sidebar">
          <h4>{t('questions')}</h4>
          <div className="question-dots">
            {questions.map((q, i) => {
              const isAnswered = !!answers[q.id];
              const isMarked = reviewed[q.id];
              const isCurrent = i === currentIndex;
              let cls = 'q-dot';
              if (isCurrent) cls += ' current';
              if (isAnswered) cls += ' answered';
              if (isMarked) cls += ' marked';
              return (
                <button key={q.id} className={cls} onClick={() => goTo(i)}>
                  {i + 1}
                </button>
              );
            })}
          </div>
          <div className="nav-legend">
            <div><span className="q-dot answered mini"></span> {t('answered')}</div>
            <div><span className="q-dot marked mini"></span> {t('marked')}</div>
            <div><span className="q-dot mini"></span> {t('questionsUnanswered')}</div>
          </div>
          <div className="nav-summary">
            <p><strong>{totalAnswered}</strong> {t('answered')}</p>
            <p><strong>{totalMarked}</strong> {t('marked')}</p>
            <p><strong>{questions.length - totalAnswered}</strong> remaining</p>
          </div>
        </aside>

        {/* Question area */}
        <div className="quiz-question-area">
          <div className="question-header">
            <span className="question-number">
              {t('question')} {currentIndex + 1} {t('of')} {questions.length}
            </span>
            <div className="question-badges">
              <span className={`type-badge ${currentQ.questionType}`}>
                {currentQ.questionType === 'mcq' && t('multipleChoice')}
                {currentQ.questionType === 'true_false' && t('trueFalse')}
                {currentQ.questionType === 'fill_blank' && t('fillBlank')}
              </span>
              <span className="points-badge">{currentQ.points || 1} {(currentQ.points || 1) > 1 ? t('pts') : t('pt')}</span>
            </div>
          </div>

          <div className="progress-bar-wrap">
            <div
              className="progress-bar-fill"
              style={{ width: `${((currentIndex + 1) / questions.length) * 100}%` }}
            ></div>
          </div>

          <div className="question-text">
            <p>{currentQ.questionText}</p>
          </div>

          {/* Options */}
          <div className="options-list">
            {currentQ.questionType === 'fill_blank' ? (
              <div className="fill-blank-input">
                <label>Type your answer:</label>
                <input
                  type="text"
                  placeholder="Enter your answer..."
                  value={answers[currentQ.id]?.text || ''}
                  onChange={(e) => selectFillBlank(currentQ.id, e.target.value)}
                  autoFocus
                />
              </div>
            ) : (
              (currentQ.options || []).map((opt, i) => {
                const isSelected = currentAnswer?.optionId === opt.id;
                const letter = String.fromCharCode(65 + i);
                let optionClass = 'option-btn';
                if (isSelected) optionClass += ' selected';
                if (showFeedback && opt.isCorrect) optionClass += ' correct';
                if (showFeedback && isSelected && !opt.isCorrect) optionClass += ' wrong';
                return (
                  <button
                    key={opt.id}
                    className={optionClass}
                    onClick={() => selectAnswer(currentQ.id, opt)}
                  >
                    <span className="option-letter">{letter}</span>
                    <span className="option-text">{opt.optionText}</span>
                    {isSelected && <span className="option-check">✓</span>}
                    {showFeedback && opt.isCorrect && <span className="option-correct-icon">✓</span>}
                    {showFeedback && isSelected && !opt.isCorrect && <span className="option-wrong-icon">✗</span>}
                  </button>
                );
              })
            )}
          </div>

          {/* Practice mode feedback */}
          {showFeedback && (
            <div className={`practice-feedback ${currentAnswer.isCorrect ? 'correct' : 'wrong'}`}>
              <strong>{currentAnswer.isCorrect ? '✓ Correct!' : '✗ Incorrect'}</strong>
              {!currentAnswer.isCorrect && currentQ.questionType !== 'fill_blank' && (
                <p>Correct answer: {currentQ.options.find(o => o.isCorrect)?.optionText}</p>
              )}
              {currentQ.explanation && (
                <p className="practice-explanation">💡 {currentQ.explanation}</p>
              )}
            </div>
          )}

          {/* Question actions */}
          <div className="question-actions">
            <div className="actions-left">
              <button
                className={`btn btn-sm ${reviewed[currentQ.id] ? 'btn-warning' : 'btn-outline'}`}
                onClick={() => toggleReview(currentQ.id)}
              >
                {reviewed[currentQ.id] ? t('marked') : t('markForReview')}
              </button>
            </div>
            <div className="actions-right">
              <button
                className="btn btn-ghost btn-sm"
                onClick={() => goTo(currentIndex - 1)}
                disabled={currentIndex === 0}
              >
                {t('prev')}
              </button>
              {currentIndex === questions.length - 1 ? (
                <button className="btn btn-primary btn-sm" onClick={() => setConfirmSubmit(true)}>
                  {t('submitQuiz')}
                </button>
              ) : (
                <button className="btn btn-primary btn-sm" onClick={() => goTo(currentIndex + 1)}>
                  {t('next')}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Mobile question nav */}
      <div className="quiz-mobile-nav">
        <button
          className="btn btn-ghost btn-sm"
          onClick={() => goTo(currentIndex - 1)}
          disabled={currentIndex === 0}
        >
          ←
        </button>
        <span>{currentIndex + 1} / {questions.length}</span>
        <button
          className="btn btn-primary btn-sm"
          onClick={() => currentIndex === questions.length - 1 ? setConfirmSubmit(true) : goTo(currentIndex + 1)}
        >
          {currentIndex === questions.length - 1 ? t('submit') : '→'}
        </button>
      </div>

      {/* Submit confirmation modal */}
      {confirmSubmit && (
        <div className="modal-overlay">
          <div className="modal-card">
            <h2>{t('submitQuizTitle')}</h2>
            <div className="modal-stats">
              <p><strong>{totalAnswered}</strong> {t('of')} <strong>{questions.length}</strong> {t('questionsAnswered')}</p>
              <p><strong>{questions.length - totalAnswered}</strong> {t('questionsUnanswered')}</p>
              {totalMarked > 0 && <p><strong>{totalMarked}</strong> {t('questionsMarked')}</p>}
            </div>
            {totalAnswered < questions.length && (
              <p className="modal-warning">{t('unansweredWarning')}</p>
            )}
            <div className="modal-actions">
              <button className="btn btn-ghost" onClick={() => setConfirmSubmit(false)}>
                {t('continueQuiz')}
              </button>
              <button className="btn btn-primary" onClick={handleSubmit}>
                {t('submitNow')}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}

export default QuizPlay;
