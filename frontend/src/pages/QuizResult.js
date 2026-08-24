import React, { useState } from 'react';
import { useApp } from '../AppContext';

function formatTimeTaken(secs) {
  const m = Math.floor(secs / 60);
  const s = secs % 60;
  if (m === 0) return `${s}s`;
  return `${m}m ${s}s`;
}

function QuizResult({ navData, onNavigate }) {
  const { t } = useApp();
  const [showReview, setShowReview] = useState(false);
  const [reviewIndex, setReviewIndex] = useState(0);

  if (!navData || !navData.questions) {
    return (
      <main className="quiz-result-page">
        <div className="empty-state" style={{ padding: 80 }}>
          <h2>{t('noResultData')}</h2>
          <p>{t('takeQuizToSee')}</p>
          <button className="btn btn-primary" style={{ marginTop: 16 }} onClick={() => onNavigate('home')}>
            {t('goHome')}
          </button>
        </div>
      </main>
    );
  }

  const {
    quiz,
    questions,
    answers,
    correct,
    incorrect,
    skipped,
    totalPoints,
    earnedPoints,
    percentage,
    accuracy,
    timeTaken,
    timeLimit,
    practiceMode,
  } = navData;

  const passed = percentage >= (quiz?.passingScore || 50);

  const getPerformanceLevel = () => {
    if (percentage >= 90) return { label: t('excellent'), emoji: '🏆', color: '#2ecc71' };
    if (percentage >= 70) return { label: t('greatJob'), emoji: '⭐', color: '#3498db' };
    if (percentage >= 50) return { label: t('goodEffort'), emoji: '👍', color: '#f39c12' };
    return { label: t('keepPracticing'), emoji: '💪', color: '#e74c3c' };
  };

  const perf = getPerformanceLevel();

  if (showReview) {
    const q = questions[reviewIndex];
    const ans = answers[q.id];
    const isCorrect = ans?.isCorrect;
    const isSkipped = !ans;

    return (
      <main className="quiz-result-page">
        <div className="review-container">
          <div className="review-header">
            <button className="btn btn-ghost btn-sm" onClick={() => setShowReview(false)}>
              {t('backToResults')}
            </button>
            <span>{t('question')} {reviewIndex + 1} {t('of')} {questions.length}</span>
          </div>

          <div className="review-card">
            <div className="review-q-header">
              <span className={`review-status ${isSkipped ? 'skipped' : isCorrect ? 'correct' : 'incorrect'}`}>
                {isSkipped ? `⊘ ${t('skipped')}` : isCorrect ? `✓ ${t('correct')}` : `✗ ${t('incorrect')}`}
              </span>
              <span className="points-badge">{q.points || 1} {(q.points || 1) > 1 ? t('pts') : t('pt')}</span>
            </div>

            <p className="review-question-text">{q.questionText}</p>

            <div className="review-options">
              {(q.options || []).map((opt) => {
                let cls = 'review-option';
                if (opt.isCorrect) cls += ' correct-answer';
                if (ans?.optionId === opt.id && !opt.isCorrect) cls += ' wrong-answer';
                if (ans?.optionId === opt.id) cls += ' selected';
                return (
                  <div key={opt.id} className={cls}>
                    <span className="option-text">{opt.optionText}</span>
                    {opt.isCorrect && <span className="option-icon">✓</span>}
                    {ans?.optionId === opt.id && !opt.isCorrect && <span className="option-icon">✗</span>}
                  </div>
                );
              })}
            </div>

            {q.questionType === 'fill_blank' && (
              <div className="review-fill-blank">
                <p>{t('yourAnswer')} <strong className={isCorrect ? 'text-success' : 'text-danger'}>{ans?.text || '(skipped)'}</strong></p>
                {!isCorrect && q.options?.length > 0 && (
                  <p>{t('correctAnswer')} <strong className="text-success">{q.options.find(o => o.isCorrect)?.optionText}</strong></p>
                )}
              </div>
            )}

            {q.explanation && (
              <div className="review-explanation">
                <strong>{t('explanation')}</strong>
                <p>{q.explanation}</p>
              </div>
            )}
          </div>

          <div className="review-nav">
            <button
              className="btn btn-ghost btn-sm"
              onClick={() => setReviewIndex((i) => Math.max(0, i - 1))}
              disabled={reviewIndex === 0}
            >
              {t('previous')}
            </button>
            <span>{reviewIndex + 1} / {questions.length}</span>
            <button
              className="btn btn-primary btn-sm"
              onClick={() => setReviewIndex((i) => Math.min(questions.length - 1, i + 1))}
              disabled={reviewIndex === questions.length - 1}
            >
              {t('next_')}
            </button>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="quiz-result-page">
      <div className="result-container">
        {/* Score header */}
        <div className={`result-hero ${passed ? 'passed' : 'failed'}`}>
          <div className="result-hero-bg"></div>
          <div className="result-hero-content">
            <span className="result-emoji">{perf.emoji}</span>
            <h1 style={{ color: perf.color }}>{perf.label}</h1>
            <p className="result-quiz-title">{quiz?.title}</p>
            <div className="result-score-circle">
              <svg viewBox="0 0 120 120" className="score-ring">
                <circle cx="60" cy="60" r="54" fill="none" stroke="rgba(255,255,255,0.15)" strokeWidth="8" />
                <circle
                  cx="60" cy="60" r="54"
                  fill="none"
                  stroke={perf.color}
                  strokeWidth="8"
                  strokeLinecap="round"
                  strokeDasharray={`${(percentage / 100) * 339.292} 339.292`}
                  transform="rotate(-90 60 60)"
                  style={{ transition: 'stroke-dasharray 1s ease' }}
                />
              </svg>
              <div className="score-text">
                <span className="score-num">{percentage}%</span>
                <span className="score-label">{earnedPoints}/{totalPoints} {t('marks')}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Stats grid */}
        <div className="result-stats-grid">
          <div className="result-stat-card">
            <span className="stat-icon">✅</span>
            <div className="stat-info">
              <strong>{correct}</strong>
              <small>{t('correct')}</small>
            </div>
          </div>
          <div className="result-stat-card">
            <span className="stat-icon">❌</span>
            <div className="stat-info">
              <strong>{incorrect}</strong>
              <small>{t('incorrect')}</small>
            </div>
          </div>
          <div className="result-stat-card">
            <span className="stat-icon">⊘</span>
            <div className="stat-info">
              <strong>{skipped}</strong>
              <small>{t('skipped')}</small>
            </div>
          </div>
          <div className="result-stat-card">
            <span className="stat-icon">🎯</span>
            <div className="stat-info">
              <strong>{accuracy}%</strong>
              <small>{t('accuracy')}</small>
            </div>
          </div>
          <div className="result-stat-card">
            <span className="stat-icon">⏱️</span>
            <div className="stat-info">
              <strong>{formatTimeTaken(timeTaken)}</strong>
              <small>{practiceMode ? t('timeSpent') : `${t('of_2')} ${formatTimeTaken(timeLimit)}`}</small>
            </div>
          </div>
          <div className="result-stat-card">
            <span className="stat-icon">{passed ? '🎉' : '📚'}</span>
            <div className="stat-info">
              <strong>{passed ? t('passed') : t('failed')}</strong>
              <small>Pass: {quiz?.passingScore || 50}%</small>
            </div>
          </div>
        </div>

        {/* Question-wise performance */}
        <div className="result-section">
          <h3>{t('questionWisePerformance')}</h3>
          <div className="qw-grid">
            {questions.map((q, i) => {
              const ans = answers[q.id];
              const isSkipped = !ans;
              const isCorrect = ans?.isCorrect;
              return (
                <div
                  key={q.id}
                  className={`qw-item ${isSkipped ? 'skipped' : isCorrect ? 'correct' : 'incorrect'}`}
                  onClick={() => { setReviewIndex(i); setShowReview(true); }}
                >
                  <span className="qw-num">Q{i + 1}</span>
                  <span className="qw-icon">{isSkipped ? '⊘' : isCorrect ? '✓' : '✗'}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Actions */}
        <div className="result-actions">
          <button className="btn btn-primary btn-lg" onClick={() => setShowReview(true)}>
            {t('reviewAnswers')}
          </button>
          <button className="btn btn-outline btn-lg" onClick={() => onNavigate('quiz-details', { quizId: quiz?.id, quiz })}>
            {t('retryQuiz')}
          </button>
          <button className="btn btn-ghost btn-lg" onClick={() => onNavigate('home')}>
            {t('backToHome')}
          </button>
        </div>
      </div>
    </main>
  );
}

export default QuizResult;
