import React from 'react';
import { formatTime } from '../api';

const DIFFICULTY_COLORS = {
  Easy: '#2ecc71',
  Medium: '#f39c12',
  Hard: '#e74c3c',
  Expert: '#9b59b6',
};

function QuizCard({ quiz, listMode = false }) {
  return (
    <div className={`quiz-card ${listMode ? 'quiz-card-list' : ''}`}>
      <div className="quiz-card-top">
        <span className="quiz-category">{quiz.categoryIcon || '📘'} {quiz.categoryName || 'Quiz'}</span>
        <span className="difficulty-badge" style={{ background: DIFFICULTY_COLORS[quiz.difficulty] || '#7f8c8d' }}>
          {quiz.difficulty}
        </span>
      </div>
      <h3 className="quiz-title">{quiz.title}</h3>
      <p className="quiz-desc">{quiz.description}</p>
      <div className="quiz-meta">
        <span>{quiz.questionCount} questions</span>
        <span>⏱ {formatTime(quiz.timeLimitMinutes)}</span>
      </div>
      <div className="quiz-card-bottom">
        <div className="quiz-stats">
          <span title="Attempts">👥 {quiz.attemptCount || 0}</span>
          <span title="Rating">
            ⭐ {quiz.ratingCount ? quiz.avgRating.toFixed(1) : '—'}
          </span>
        </div>
        <span className="quiz-tags">
          {(quiz.tags || '').split(',').slice(0, 2).map((t) => t.trim()).filter(Boolean).map((t) => (
            <span key={t} className="tag">{t}</span>
          ))}
        </span>
      </div>
    </div>
  );
}

export default QuizCard;