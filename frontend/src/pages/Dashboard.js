import React, { useEffect, useState } from 'react';
import { api, getErrorMessage, formatTime } from '../api';
import { useApp } from '../AppContext';

const DIFFICULTY_COLORS = { Easy: '#2ecc71', Medium: '#f39c12', Hard: '#e74c3c', Expert: '#9b59b6' };
const SUBJECT_ICONS = { Mathematics: '➕', Science: '🔬', Physics: '⚛️', Chemistry: '🧪', Biology: '🧬', English: '📖', Bangla: '🇧🇩', ICT: '💻', 'General Knowledge': '🌍', History: '📜', Geography: '🗺️', Programming: '👨‍💻', 'Computer Science': '🖥️' };

function Dashboard({ user, onNavigate }) {
  const { t } = useApp();
  const [stats, setStats] = useState(null);
  const [recentQuizzes, setRecentQuizzes] = useState([]);
  const [recommendedQuizzes, setRecommendedQuizzes] = useState([]);
  const [continueLearning, setContinueLearning] = useState([]);
  const [savedQuizzes, setSavedQuizzes] = useState([]);
  const [bookmarkedQuestions, setBookmarkedQuestions] = useState([]);
  const [achievements, setAchievements] = useState([]);
  const [leaderboard, setLeaderboard] = useState([]);
  const [scoreHistory, setScoreHistory] = useState([]);
  const [accuracyData, setAccuracyData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const load = async () => {
      try {
        const [
          statsRes, recentRes, recRes, contRes,
          savedRes, bmRes, achRes, lbRes,
          scoreRes, accRes
        ] = await Promise.allSettled([
          api.get('/dashboard/stats'),
          api.get('/quizzes', { params: { sort: 'recent', limit: 4 } }),
          api.get('/quizzes', { params: { sort: 'popular', limit: 4 } }),
          api.get('/dashboard/continue-learning'),
          api.get('/dashboard/saved-quizzes'),
          api.get('/dashboard/bookmarked-questions'),
          api.get('/achievements'),
          api.get('/leaderboard', { params: { limit: 5 } }),
          api.get('/dashboard/score-history'),
          api.get('/dashboard/accuracy-by-subject'),
        ]);
        if (statsRes.status === 'fulfilled') setStats(statsRes.value.data);
        if (recentRes.status === 'fulfilled') setRecentQuizzes(recentRes.value.data);
        if (recRes.status === 'fulfilled') setRecommendedQuizzes(recRes.value.data);
        if (contRes.status === 'fulfilled') setContinueLearning(contRes.value.data);
        if (savedRes.status === 'fulfilled') setSavedQuizzes(savedRes.value.data);
        if (bmRes.status === 'fulfilled') setBookmarkedQuestions(bmRes.value.data);
        if (achRes.status === 'fulfilled') setAchievements(achRes.value.data);
        if (lbRes.status === 'fulfilled') setLeaderboard(lbRes.value.data);
        if (scoreRes.status === 'fulfilled') setScoreHistory(scoreRes.value.data);
        if (accRes.status === 'fulfilled') setAccuracyData(accRes.value.data);
      } catch (err) {
        setError(getErrorMessage(err));
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const xp = user?.xp || stats?.totalXp || 0;
  const level = user?.level || stats?.level || 1;
  const xpForNext = level * 200;
  const xpProgress = Math.min((xp / xpForNext) * 100, 100);
  const streak = user?.currentStreak || stats?.streak || 0;
  const dailyGoal = user?.dailyGoal || 5;
  const dailyDone = stats?.dailyCompleted || 0;
  const dailyProgress = Math.min((dailyDone / dailyGoal) * 100, 100);

  const recentList = recentQuizzes.length > 0 ? recentQuizzes : [
    { id: 1, title: 'SSC Mathematics — Quadratic Equations', difficulty: 'Medium', categoryName: 'Mathematics', categoryIcon: '➕' },
    { id: 2, title: 'Physics: Newton\'s Laws', difficulty: 'Easy', categoryName: 'Science', categoryIcon: '🔬' },
    { id: 3, title: 'Bangladesh General Knowledge', difficulty: 'Medium', categoryName: 'General Knowledge', categoryIcon: '🌍' },
  ];

  const recList = recommendedQuizzes.length > 0 ? recommendedQuizzes : [
    { id: 4, title: 'Chemistry: Periodic Table', difficulty: 'Medium', categoryName: 'Chemistry', categoryIcon: '🧪', rating: 4.5 },
    { id: 5, title: 'English Grammar Mastery', difficulty: 'Easy', categoryName: 'English', categoryIcon: '📖', rating: 4.7 },
    { id: 6, title: 'ICT: Networking Basics', difficulty: 'Hard', categoryName: 'ICT', categoryIcon: '💻', rating: 4.2 },
    { id: 7, title: 'Bangladesh History: 1971', difficulty: 'Medium', categoryName: 'History', categoryIcon: '📜', rating: 4.8 },
  ];

  const continueList = continueLearning.length > 0 ? continueLearning : [
    { id: 8, title: 'Physics: Thermodynamics', difficulty: 'Hard', categoryName: 'Physics', categoryIcon: '⚛️', progress: 60, answered: 6, total: 10 },
    { id: 9, title: 'Biology: Human Anatomy', difficulty: 'Medium', categoryName: 'Biology', categoryIcon: '🧬', progress: 30, answered: 3, total: 10 },
  ];

  const savedList = savedQuizzes.length > 0 ? savedQuizzes : [
    { id: 10, title: 'HSC Physics — Electromagnetism', difficulty: 'Hard', categoryName: 'Physics', categoryIcon: '⚛️', savedAt: '2026-08-17' },
    { id: 11, title: 'BCS General Knowledge', difficulty: 'Expert', categoryName: 'General Knowledge', categoryIcon: '🌍', savedAt: '2026-08-15' },
    { id: 12, title: 'SSC Bangla Literature', difficulty: 'Easy', categoryName: 'Bangla', categoryIcon: '🇧🇩', savedAt: '2026-08-12' },
  ];

  const bmList = bookmarkedQuestions.length > 0 ? bookmarkedQuestions : [
    { id: 1, quizTitle: 'SSC Mathematics', question: 'What is the value of x² − 4x + 4 when x = 3?', type: 'MCQ', savedAt: '2026-08-18' },
    { id: 2, quizTitle: 'Physics: Waves', question: 'Define frequency and state its SI unit.', type: 'Short', savedAt: '2026-08-16' },
    { id: 3, quizTitle: 'Chemistry Basics', question: 'Na + H₂O → ? Balance this equation.', type: 'Fill', savedAt: '2026-08-14' },
  ];

  const allAchievements = achievements.length > 0 ? achievements : [
    { id: 1, name: 'First Quiz', description: 'Complete your first quiz', icon: '🏆', xpReward: 50, unlocked: true },
    { id: 2, name: '10 Quizzes', description: 'Complete 10 quizzes', icon: '🎯', xpReward: 200, unlocked: false, progress: 3, total: 10 },
    { id: 3, name: '7-Day Streak', description: 'Maintain a 7 day streak', icon: '🔥', xpReward: 300, unlocked: false, progress: streak, total: 7 },
    { id: 4, name: 'Perfect Score', description: 'Score 100% on any quiz', icon: '💯', xpReward: 500, unlocked: false },
    { id: 5, name: 'Math Master', description: 'Complete 3 math quizzes', icon: '➗', xpReward: 150, unlocked: false },
    { id: 6, name: 'Fast Solver', description: 'Finish a quiz under 5 min', icon: '⚡', xpReward: 100, unlocked: false },
  ];

  const weakTopics = stats?.weakTopics || [
    { name: 'Quadratic Equations', accuracy: 40 },
    { name: 'Chemical Reactions', accuracy: 35 },
    { name: 'Electromagnetism', accuracy: 42 },
  ];

  const strongTopics = stats?.strongTopics || [
    { name: 'Parts of Speech', accuracy: 90 },
    { name: 'Networking', accuracy: 85 },
    { name: 'Bangladesh History', accuracy: 88 },
  ];

  const lbList = leaderboard.length > 0 ? leaderboard : [
    { rank: 1, fullName: 'Nusrat Jahan', username: 'nusrat', xp: 540, level: 3 },
    { rank: 2, fullName: 'Rafi Ahmed', username: 'rafi', xp: 320, level: 2 },
    { rank: 3, fullName: 'Sadia Islam', username: 'sadia', xp: 120, level: 1 },
  ];

  const scoreHistoryData = scoreHistory.length > 0 ? scoreHistory : [
    { date: 'Aug 12', score: 65, title: 'Math Basics' },
    { date: 'Aug 13', score: 80, title: 'Physics Laws' },
    { date: 'Aug 14', score: 72, title: 'Chemistry' },
    { date: 'Aug 15', score: 90, title: 'English Grammar' },
    { date: 'Aug 16', score: 85, title: 'ICT Basics' },
    { date: 'Aug 17', score: 55, title: 'Hard Physics' },
    { date: 'Aug 18', score: 92, title: 'GK Quiz' },
  ];

  const accuracyBySubject = accuracyData.length > 0 ? accuracyData : [
    { subject: 'Mathematics', accuracy: 72 },
    { subject: 'Physics', accuracy: 65 },
    { subject: 'Chemistry', accuracy: 58 },
    { subject: 'English', accuracy: 88 },
    { subject: 'ICT', accuracy: 80 },
    { subject: 'Bangla', accuracy: 75 },
  ];

  const maxAccuracy = Math.max(...accuracyBySubject.map(s => s.accuracy), 1);
  const maxScore = Math.max(...scoreHistoryData.map(s => s.score), 1);
  const totalTimeSpent = stats?.timeSpent || 32400;
  const timeBreakdown = stats?.timeBreakdown || [
    { subject: 'Mathematics', minutes: 180 },
    { subject: 'Physics', minutes: 120 },
    { subject: 'English', minutes: 95 },
    { subject: 'ICT', minutes: 80 },
    { subject: 'Chemistry', minutes: 70 },
  ];
  const maxTime = Math.max(...timeBreakdown.map(t => t.minutes), 1);

  return (
    <main className="dashboard-page">
      <div className="dash-container">
        {error && (
          <div className="error-banner">
            {error}
            <button onClick={() => setError(null)}>×</button>
          </div>
        )}

        {/* Welcome + XP Bar */}
        <section className="dash-welcome">
          <div className="dash-welcome-text">
            <h1>{t('welcomeBack')}, {user?.fullName || user?.username || 'Learner'}! 👋</h1>
            <p>{t('keepUpGreatWork')}</p>
          </div>
          <div className="dash-xp-card">
            <div className="xp-header">
              <span className="xp-level">{t('lvl')} {level}</span>
              <span className="xp-count">{xp} / {xpForNext} {t('xp')}</span>
            </div>
            <div className="xp-bar">
              <div className="xp-bar-fill" style={{ width: `${xpProgress}%` }}></div>
            </div>
          </div>
        </section>

        {/* Streak + Daily Goal + Stats */}
        <section className="dash-stats-row">
          <div className="dash-stat-card streak-card">
            <div className="streak-flame">🔥</div>
            <div className="streak-info">
              <strong>{streak}</strong>
              <small>{t('dayStreak')}</small>
            </div>
          </div>
          <div className="dash-stat-card goal-card">
            <div className="goal-header">
              <span>{t('dailyGoal')}</span>
              <span>{dailyDone}/{dailyGoal}</span>
            </div>
            <div className="goal-bar">
              <div className="goal-bar-fill" style={{ width: `${dailyProgress}%` }}></div>
            </div>
            <small>{dailyGoal - dailyDone > 0 ? `${dailyGoal - dailyDone} ${t('moreQuizzesToGo')}` : t('goalReached')}</small>
          </div>
          <div className="dash-stat-card mini-stat">
            <span className="mini-icon">📝</span>
            <strong>{stats?.quizzesDone || 0}</strong>
            <small>{t('quizzesDone')}</small>
          </div>
          <div className="dash-stat-card mini-stat">
            <span className="mini-icon">🎯</span>
            <strong>{stats?.avgAccuracy || 0}%</strong>
            <small>{t('accuracy')}</small>
          </div>
          <div className="dash-stat-card mini-stat">
            <span className="mini-icon">⏱️</span>
            <strong>{formatTime(totalTimeSpent)}</strong>
            <small>{t('timeSpentStat')}</small>
          </div>
        </section>

        {/* Recent Quizzes + Continue Learning */}
        <div className="dash-grid">
          <section className="dash-section dash-recent">
            <div className="dash-section-head">
              <h2>{t('recentQuizzes')}</h2>
              <button className="btn btn-ghost btn-sm" onClick={() => onNavigate('home')}>{t('viewAll')}</button>
            </div>
            {loading ? (
              <div className="dash-skeleton-list">
                {[1, 2, 3].map(i => <div key={i} className="skeleton" style={{ height: 60 }}></div>)}
              </div>
            ) : (
              <div className="recent-list">
                {recentList.map(q => (
                  <div key={q.id} className="recent-item" onClick={() => onNavigate('quiz-details', { quizId: q.id, quiz: q })}>
                    <span className="recent-icon">{q.categoryIcon || '📘'}</span>
                    <div className="recent-info">
                      <strong>{q.title}</strong>
                      <small>{q.categoryName || 'Quiz'} · {q.difficulty}</small>
                    </div>
                    <span className="difficulty-badge" style={{ background: DIFFICULTY_COLORS[q.difficulty] || '#7f8c8d', fontSize: 10 }}>{q.difficulty}</span>
                  </div>
                ))}
                {recentList.length === 0 && <div className="empty-state"><p>{t('noQuizzesYet')}</p></div>}
              </div>
            )}
          </section>

          <section className="dash-section dash-continue">
            <div className="dash-section-head">
              <h2>{t('continueLearning')}</h2>
            </div>
            {continueList.length > 0 ? (
              <div className="continue-list">
                {continueList.map(q => (
                  <div key={q.id} className="continue-item" onClick={() => onNavigate('quiz-play', { quizId: q.id, quiz: q })}>
                    <div className="continue-info">
                      <strong>{q.title}</strong>
                      <small>{q.categoryName} · {q.answered}/{q.total} {t('answered')}</small>
                    </div>
                    <div className="continue-progress-ring">
                      <svg viewBox="0 0 44 44">
                        <circle cx="22" cy="22" r="18" fill="none" stroke="var(--border)" strokeWidth="4" />
                        <circle cx="22" cy="22" r="18" fill="none" stroke="var(--primary)" strokeWidth="4"
                          strokeDasharray={`${q.progress * 1.13} 113`} strokeLinecap="round"
                          transform="rotate(-90 22 22)" />
                      </svg>
                      <span>{q.progress}%</span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="empty-state"><p>{t('noQuizzesInProgress')}</p></div>
            )}
          </section>
        </div>

        {/* Recommended Quizzes */}
        <section className="dash-section dash-recommended">
          <div className="dash-section-head">
            <h2>{t('recommendedForYou')}</h2>
            <button className="btn btn-ghost btn-sm" onClick={() => onNavigate('explore')}>{t('exploreMore')}</button>
          </div>
          <div className="rec-grid">
            {recList.map(q => (
              <div key={q.id} className="rec-card" onClick={() => onNavigate('quiz-details', { quizId: q.id, quiz: q })}>
                <div className="rec-card-top">
                  <span className="rec-icon">{q.categoryIcon || SUBJECT_ICONS[q.categoryName] || '📘'}</span>
                  <span className="difficulty-badge" style={{ background: DIFFICULTY_COLORS[q.difficulty] || '#7f8c8d' }}>{q.difficulty}</span>
                </div>
                <h4>{q.title}</h4>
                <div className="rec-card-bottom">
                  <span className="rec-category">{q.categoryName}</span>
                  {q.rating && <span className="rec-rating">⭐ {q.rating}</span>}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Accuracy Chart + Score History */}
        <div className="dash-grid">
          <section className="dash-section dash-accuracy">
            <div className="dash-section-head">
              <h2>{t('accuracyBySubject')}</h2>
            </div>
            <div className="accuracy-chart">
              {accuracyBySubject.map((s, i) => (
                <div key={i} className="accuracy-bar-row">
                  <span className="accuracy-label">{s.subject}</span>
                  <div className="accuracy-track">
                    <div
                      className="accuracy-fill"
                      style={{
                        width: `${(s.accuracy / maxAccuracy) * 100}%`,
                        background: s.accuracy >= 80 ? 'var(--success)' : s.accuracy >= 60 ? 'var(--warning)' : 'var(--danger)',
                      }}
                    ></div>
                  </div>
                  <span className="accuracy-pct">{s.accuracy}%</span>
                </div>
              ))}
            </div>
          </section>

          <section className="dash-section dash-score-history">
            <div className="dash-section-head">
              <h2>{t('scoreHistory')}</h2>
            </div>
            <div className="score-chart">
              {scoreHistoryData.map((s, i) => (
                <div key={i} className="score-col">
                  <span className="score-val">{s.score}</span>
                  <div className="score-bar-track">
                    <div
                      className="score-bar-fill"
                      style={{
                        height: `${(s.score / maxScore) * 100}%`,
                        background: s.score >= 80 ? 'var(--success)' : s.score >= 60 ? 'var(--warning)' : 'var(--danger)',
                      }}
                    ></div>
                  </div>
                  <span className="score-date">{s.date}</span>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Time Spent + Saved Quizzes */}
        <div className="dash-grid">
          <section className="dash-section dash-time">
            <div className="dash-section-head">
              <h2>{t('timeSpentBySubject')}</h2>
            </div>
            <div className="time-list">
              {timeBreakdown.map((item, i) => (
                <div key={i} className="time-row">
                  <span className="time-label">{item.subject}</span>
                  <div className="time-track">
                    <div className="time-fill" style={{ width: `${(item.minutes / maxTime) * 100}%` }}></div>
                  </div>
                  <span className="time-val">{item.minutes}m</span>
                </div>
              ))}
            </div>
          </section>

          <section className="dash-section dash-saved">
            <div className="dash-section-head">
              <h2>{t('savedQuizzes')}</h2>
            </div>
            {savedList.length > 0 ? (
              <div className="saved-list">
                {savedList.map(q => (
                  <div key={q.id} className="saved-item" onClick={() => onNavigate('quiz-details', { quizId: q.id, quiz: q })}>
                    <span className="saved-icon">{q.categoryIcon || '📘'}</span>
                    <div className="saved-info">
                      <strong>{q.title}</strong>
                      <small>{q.categoryName} · {q.difficulty} · Saved {q.savedAt}</small>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="empty-state"><p>{t('noSavedQuizzes')}</p></div>
            )}
          </section>
        </div>

        {/* Topics + Leaderboard */}
        <div className="dash-grid">
          <section className="dash-section dash-topics">
            <div className="dash-section-head">
              <h2>{t('topicMastery')}</h2>
            </div>
            <div className="topics-split">
              <div className="topics-col">
                <h4 className="topics-label success">{t('strongTopics')}</h4>
                {strongTopics.map((item, i) => (
                  <div key={i} className="topic-row">
                    <span className="topic-name">{item.name}</span>
                    <div className="topic-bar"><div className="topic-bar-fill success-fill" style={{ width: `${item.accuracy}%` }}></div></div>
                    <span className="topic-pct">{item.accuracy}%</span>
                  </div>
                ))}
                {strongTopics.length === 0 && <p className="topics-empty">{t('noData')}</p>}
              </div>
              <div className="topics-col">
                <h4 className="topics-label danger">{t('weakTopics')}</h4>
                {weakTopics.map((item, i) => (
                  <div key={i} className="topic-row">
                    <span className="topic-name">{item.name}</span>
                    <div className="topic-bar"><div className="topic-bar-fill danger-fill" style={{ width: `${item.accuracy}%` }}></div></div>
                    <span className="topic-pct">{item.accuracy}%</span>
                  </div>
                ))}
                {weakTopics.length === 0 && <p className="topics-empty">{t('noWeakTopics')}</p>}
              </div>
            </div>
          </section>

          <section className="dash-section dash-lb">
            <div className="dash-section-head">
              <h2>{t('leaderboard')}</h2>
              <button className="btn btn-ghost btn-sm" onClick={() => onNavigate('leaderboard')}>{t('fullBoard')}</button>
            </div>
            <div className="lb-mini-list">
              {lbList.map((entry, i) => (
                <div className="lb-mini-row" key={entry.username}>
                  <span className={`lb-rank rank-${i + 1}`}>{entry.rank || i + 1}</span>
                  <span className="lb-avatar">{(entry.fullName || entry.username).charAt(0)}</span>
                  <span className="lb-name"><strong>{entry.fullName || entry.username}</strong><small>{t('lvl')} {entry.level}</small></span>
                  <span className="lb-xp">{entry.xp} {t('xp')}</span>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Bookmarked Questions */}
        <section className="dash-section dash-bookmarks">
          <div className="dash-section-head">
            <h2>{t('bookmarkedQuestions')}</h2>
          </div>
          {bmList.length > 0 ? (
            <div className="bm-list">
              {bmList.map(q => (
                <div key={q.id} className="bm-item">
                  <div className="bm-type-badge">{q.type}</div>
                  <div className="bm-info">
                    <strong>{q.question}</strong>
                    <small>from {q.quizTitle} · Saved {q.savedAt}</small>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="empty-state"><p>{t('noBookmarks')}</p></div>
          )}
        </section>

        {/* Achievements */}
        <section className="dash-section dash-ach">
          <div className="dash-section-head">
            <h2>🏆 {t('achievements')}</h2>
            <button className="btn btn-ghost btn-sm" onClick={() => onNavigate('achievements')}>{t('viewAll')}</button>
          </div>
          <div className="ach-preview-grid">
            {allAchievements.slice(0, 6).map(a => (
              <div key={a.id} className={`ach-mini ${a.unlocked ? 'unlocked' : 'locked'}`}>
                <span className="ach-mini-icon">{a.icon}</span>
                <strong>{a.name}</strong>
                {!a.unlocked && a.progress !== undefined && (
                  <div className="ach-progress-mini">
                    <div className="ach-progress-bar-mini"><div style={{ width: `${(a.progress / a.total) * 100}%` }}></div></div>
                    <small>{a.progress}/{a.total}</small>
                  </div>
                )}
                {a.unlocked && <small className="ach-xp">+{a.xpReward} {t('xp')}</small>}
              </div>
            ))}
          </div>
        </section>

        {/* Quick Actions */}
        <section className="dash-actions">
          <button className="dash-action-btn" onClick={() => onNavigate('explore')}>
            <span>🔍</span><strong>{t('exploreQuizzes')}</strong><small>{t('findNewTopics')}</small>
          </button>
          <button className="dash-action-btn" onClick={() => onNavigate('challenges')}>
            <span>⚔️</span><strong>{t('challengeFriend')}</strong><small>{t('competeTogether')}</small>
          </button>
          <button className="dash-action-btn" onClick={() => onNavigate('leaderboard')}>
            <span>🏅</span><strong>{t('leaderboard')}</strong><small>{t('seeYourRank')}</small>
          </button>
          <button className="dash-action-btn" onClick={() => onNavigate('achievements')}>
            <span>🏆</span><strong>{t('achievements')}</strong><small>{t('unlockBadges')}</small>
          </button>
        </section>
      </div>
    </main>
  );
}

export default Dashboard;
