import React, { useEffect, useState } from 'react';
import { api, getErrorMessage, formatTime } from '../api';
import { useApp } from '../AppContext';

const DIFFICULTY_COLORS = {
  Easy: '#2ecc71',
  Medium: '#f39c12',
  Hard: '#e74c3c',
  Expert: '#9b59b6',
};

function QuizDetails({ navData, onNavigate, user }) {
  const { t } = useApp();
  const quizId = navData?.quizId;
  const [quiz, setQuiz] = useState(navData?.quiz || null);
  const [loading, setLoading] = useState(!quiz);
  const [error, setError] = useState(null);
  const [practiceMode, setPracticeMode] = useState(false);
  const [randomMode, setRandomMode] = useState(false);

  useEffect(() => {
    if (quiz) return;
    const load = async () => {
      try {
        const res = await api.get(`/quizzes/${quizId}`);
        setQuiz(res.data);
      } catch (err) {
        setError(getErrorMessage(err));
      } finally {
        setLoading(false);
      }
    };
    if (quizId) load();
  }, [quizId, quiz]);

  const handleStart = () => {
    if (!user) {
      onNavigate('login');
      return;
    }
    onNavigate('quiz-play', {
      quizId: quiz.id,
      quiz,
      practiceMode,
      randomMode,
    });
  };

  if (loading) {
    return (
      <main className="quiz-details-page">
        <div className="quiz-details-skeleton">
          <div className="skeleton" style={{ height: 40, width: '60%', marginBottom: 16 }}></div>
          <div className="skeleton" style={{ height: 20, width: '40%', marginBottom: 32 }}></div>
          <div className="skeleton" style={{ height: 200 }}></div>
        </div>
      </main>
    );
  }

  if (error || !quiz) {
    return (
      <main className="quiz-details-page">
        <div className="error-banner" style={{ maxWidth: 600, margin: '60px auto' }}>
          {error || 'Quiz not found'}
          <button onClick={() => onNavigate('home')}>×</button>
        </div>
      </main>
    );
  }

  const totalQuestions = quiz.questionCount || quiz.questionCount || 0;

  return (
    <main className="quiz-details-page">
      <div className="quiz-details-container">
        <button className="back-btn" onClick={() => onNavigate('home')}>
          {t('backToQuizzes')}
        </button>

        <div className="quiz-details-card">
          <div className="quiz-details-header">
            <div className="quiz-details-top">
              <span className="quiz-category">
                {quiz.categoryIcon || '📘'} {quiz.categoryName || 'Quiz'}
              </span>
              <span
                className="difficulty-badge"
                style={{ background: DIFFICULTY_COLORS[quiz.difficulty] || '#7f8c8d' }}
              >
                {quiz.difficulty}
              </span>
            </div>
            <h1>{quiz.title}</h1>
            <p className="quiz-details-desc">{quiz.description}</p>
          </div>

          <div className="quiz-details-info">
            <div className="info-item">
              <span className="info-icon">📝</span>
              <div>
                <strong>{totalQuestions}</strong>
                <small>{t('questions')}</small>
              </div>
            </div>
            <div className="info-item">
              <span className="info-icon">⏱️</span>
              <div>
                <strong>{formatTime(quiz.timeLimitMinutes)}</strong>
                <small>{t('timeLimit')}</small>
              </div>
            </div>
            <div className="info-item">
              <span className="info-icon">🎯</span>
              <div>
                <strong>{quiz.passingScore || 50}%</strong>
                <small>{t('passingScore')}</small>
              </div>
            </div>
            <div className="info-item">
              <span className="info-icon">🌐</span>
              <div>
                <strong>{quiz.language || 'English'}</strong>
                <small>{t('language')}</small>
              </div>
            </div>
            <div className="info-item">
              <span className="info-icon">👥</span>
              <div>
                <strong>{quiz.attemptCount || 0}</strong>
                <small>{t('attempts')}</small>
              </div>
            </div>
            <div className="info-item">
              <span className="info-icon">⭐</span>
              <div>
                <strong>{quiz.ratingCount ? quiz.avgRating.toFixed(1) : '—'}</strong>
                <small>{t('rating')}</small>
              </div>
            </div>
          </div>

          {quiz.tags && (
            <div className="quiz-details-tags">
              {quiz.tags.split(',').map((tag) => tag.trim()).filter(Boolean).map((tag) => (
                <span key={tag} className="tag">{tag}</span>
              ))}
            </div>
          )}

          <div className="quiz-modes">
            <label className="mode-toggle">
              <input
                type="checkbox"
                checked={practiceMode}
                onChange={(e) => setPracticeMode(e.target.checked)}
              />
              <span className="mode-label">
                <span className="mode-icon">📖</span>
                <div>
                  <strong>{t('practiceMode')}</strong>
                  <small>{t('practiceModeDesc')}</small>
                </div>
              </span>
            </label>
            <label className="mode-toggle">
              <input
                type="checkbox"
                checked={randomMode}
                onChange={(e) => setRandomMode(e.target.checked)}
              />
              <span className="mode-label">
                <span className="mode-icon">🔀</span>
                <div>
                  <strong>{t('randomOrder')}</strong>
                  <small>{t('randomOrderDesc')}</small>
                </div>
              </span>
            </label>
          </div>

          <div className="quiz-details-actions">
            <button className="btn btn-primary btn-lg" onClick={handleStart}>
              {user ? t('startQuiz') : t('loginToStart')}
            </button>
          </div>
        </div>
      </div>
    </main>
  );
}

export default QuizDetails;
