import React, { useEffect, useState } from 'react';
import { api, getErrorMessage } from '../api';
import { useApp } from '../AppContext';

const ALL_ACHIEVEMENTS = [
  { id: 1, name: 'First Quiz', description: 'Complete your first quiz', icon: '🏆', xpReward: 50, condition: 'quizzes_completed', target: 1, category: 'milestone' },
  { id: 2, name: '10 Quizzes', description: 'Complete 10 quizzes', icon: '🎯', xpReward: 200, condition: 'quizzes_completed', target: 10, category: 'milestone' },
  { id: 3, name: '50 Quizzes', description: 'Complete 50 quizzes', icon: '🏅', xpReward: 500, condition: 'quizzes_completed', target: 50, category: 'milestone' },
  { id: 4, name: '100 Questions', description: 'Answer 100 questions', icon: '📝', xpReward: 250, condition: 'questions_answered', target: 100, category: 'milestone' },
  { id: 5, name: '7-Day Streak', description: 'Maintain a 7 day streak', icon: '🔥', xpReward: 300, condition: 'streak_days', target: 7, category: 'streak' },
  { id: 6, name: '14-Day Streak', description: 'Maintain a 14 day streak', icon: '🔥', xpReward: 500, condition: 'streak_days', target: 14, category: 'streak' },
  { id: 7, name: '30-Day Streak', description: 'Maintain a 30 day streak', icon: '🔥', xpReward: 1000, condition: 'streak_days', target: 30, category: 'streak' },
  { id: 8, name: 'Perfect Score', description: 'Score 100% on any quiz', icon: '💯', xpReward: 500, condition: 'perfect_score', target: 1, category: 'score' },
  { id: 9, name: 'Speed Demon', description: 'Score 80%+ in under 3 minutes', icon: '⚡', xpReward: 200, condition: 'fast_solver', target: 1, category: 'speed' },
  { id: 10, name: 'Math Master', description: 'Complete 3 mathematics quizzes', icon: '➗', xpReward: 150, condition: 'category_quizzes', target: 3, category: 'subject' },
  { id: 11, name: 'Science Explorer', description: 'Complete 3 science quizzes', icon: '🔬', xpReward: 150, condition: 'category_quizzes', target: 3, category: 'subject' },
  { id: 12, name: 'Bookworm', description: 'Complete 3 English quizzes', icon: '📖', xpReward: 150, condition: 'category_quizzes', target: 3, category: 'subject' },
  { id: 13, name: 'ICT Pro', description: 'Complete 3 ICT quizzes', icon: '💻', xpReward: 150, condition: 'category_quizzes', target: 3, category: 'subject' },
  { id: 14, name: 'Guru', description: 'Reach Level 5', icon: '🎓', xpReward: 300, condition: 'reach_level', target: 5, category: 'level' },
  { id: 15, name: 'Scholar', description: 'Reach Level 10', icon: '🎓', xpReward: 750, condition: 'reach_level', target: 10, category: 'level' },
  { id: 16, name: 'Challenger', description: 'Win your first challenge', icon: '⚔️', xpReward: 200, condition: 'challenge_won', target: 1, category: 'social' },
  { id: 17, name: 'Social Butterfly', description: 'Follow 5 quiz creators', icon: '🦋', xpReward: 100, condition: 'follow_count', target: 5, category: 'social' },
  { id: 18, name: 'Daily Devotee', description: 'Take a quiz every day for a week', icon: '📅', xpReward: 400, condition: 'daily_week', target: 7, category: 'streak' },
  { id: 19, name: 'Night Owl', description: 'Complete a quiz after 10 PM', icon: '🦉', xpReward: 50, condition: 'night_quiz', target: 1, category: 'fun' },
  { id: 20, name: 'Early Bird', description: 'Complete a quiz before 7 AM', icon: '🐦', xpReward: 50, condition: 'morning_quiz', target: 1, category: 'fun' },
];

const CATEGORIES = {
  all: 'All',
  milestone: 'Milestones',
  streak: 'Streaks',
  score: 'Scores',
  speed: 'Speed',
  subject: 'Subjects',
  level: 'Levels',
  social: 'Social',
  fun: 'Fun',
};

function Achievements({ user, onNavigate }) {
  const { t } = useApp();
  const [unlocked, setUnlocked] = useState({});
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    const load = async () => {
      try {
        const res = await api.get('/achievements');
        const map = {};
        (res.data || []).forEach((a) => { map[a.id] = a; });
        setUnlocked(map);
      } catch (err) {
        const demo = {};
        [1, 5, 8].forEach((id) => { demo[id] = { unlocked: true, unlockedAt: new Date().toISOString() }; });
        setUnlocked(demo);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const filtered = filter === 'all' ? ALL_ACHIEVEMENTS : ALL_ACHIEVEMENTS.filter((a) => a.category === filter);
  const totalUnlocked = Object.keys(unlocked).length;
  const totalXP = ALL_ACHIEVEMENTS.filter((a) => unlocked[a.id]).reduce((s, a) => s + a.xpReward, 0);

  return (
    <main className="achievements-page">
      <div className="ach-container">
        {/* Header */}
        <div className="ach-header">
          <h1>🏆 {t('achievements')}</h1>
          <p>Unlock badges by completing quizzes, maintaining streaks, and more.</p>
          <div className="ach-summary">
            <div className="ach-summary-item">
              <strong>{totalUnlocked}/{ALL_ACHIEVEMENTS.length}</strong>
              <small>Unlocked</small>
            </div>
            <div className="ach-summary-item">
              <strong>{totalXP}</strong>
              <small>{t('xp')} Earned</small>
            </div>
            <div className="ach-summary-item">
              <div className="ach-progress-ring">
                <svg viewBox="0 0 60 60">
                  <circle cx="30" cy="30" r="26" fill="none" stroke="rgba(255,255,255,0.15)" strokeWidth="4" />
                  <circle cx="30" cy="30" r="26" fill="none" stroke="#ffd700" strokeWidth="4" strokeLinecap="round"
                    strokeDasharray={`${(totalUnlocked / ALL_ACHIEVEMENTS.length) * 163.36} 163.36`}
                    transform="rotate(-90 30 30)" />
                </svg>
                <span>{Math.round((totalUnlocked / ALL_ACHIEVEMENTS.length) * 100)}%</span>
              </div>
            </div>
          </div>
        </div>

        {/* Filter tabs */}
        <div className="ach-filters">
          {Object.entries(CATEGORIES).map(([key, label]) => (
            <button
              key={key}
              className={`ach-filter-btn ${filter === key ? 'active' : ''}`}
              onClick={() => setFilter(key)}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Achievements grid */}
        {loading ? (
          <div className="ach-grid">
            {[1, 2, 3, 4, 5, 6].map((i) => <div key={i} className="skeleton" style={{ height: 180 }}></div>)}
          </div>
        ) : (
          <div className="ach-grid">
            {filtered.map((a) => {
              const isUnlocked = !!unlocked[a.id];
              return (
                <div key={a.id} className={`ach-card ${isUnlocked ? 'unlocked' : 'locked'}`}>
                  <div className="ach-icon-wrap">
                    <span className="ach-icon">{a.icon}</span>
                    {isUnlocked && <span className="ach-badge-check">✓</span>}
                  </div>
                  <h3>{a.name}</h3>
                  <p>{a.description}</p>
                  <div className="ach-card-footer">
                    <span className="ach-xp-label">+{a.xpReward} {t('xp')}</span>
                    {isUnlocked && <span className="ach-date">Unlocked</span>}
                    {!isUnlocked && <span className="ach-locked-label">Locked</span>}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </main>
  );
}

export default Achievements;
