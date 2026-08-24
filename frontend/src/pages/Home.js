import React, { useEffect, useState } from 'react';
import { api, getErrorMessage } from '../api';
import QuizCard from '../components/QuizCard';
import ViewToggle from '../components/ViewToggle';
import { useApp } from '../AppContext';

function Home({ user, onNavigate }) {
  const { t } = useApp();
  const [categories, setCategories] = useState([]);
  const [quizzes, setQuizzes] = useState([]);
  const [leaderboard, setLeaderboard] = useState([]);
  const [searchInput, setSearchInput] = useState('');
  const [viewMode, setViewMode] = useState('grid');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const load = async () => {
      try {
        const [catRes, quizRes, lbRes] = await Promise.all([
          api.get('/categories'),
          api.get('/quizzes', { params: { sort: 'trending' } }),
          api.get('/leaderboard', { params: { limit: 5 } }),
        ]);
        setCategories(catRes.data);
        setQuizzes(quizRes.data);
        setLeaderboard(lbRes.data);
      } catch (err) {
        setError(getErrorMessage(err));
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const searchQuizzes = () => {
    if (!searchInput.trim()) return;
    onNavigate('explore', { search: searchInput.trim() });
  };

  const stats = [
    { value: quizzes.length ? `${quizzes.length}+` : '30+', label: t('quizzes') },
    { value: categories.length ? `${categories.length}+` : '7+', label: t('categories') },
    { value: '5K+', label: t('activeLearners') },
    { value: '95%', label: t('happyLearners') },
  ];

  return (
    <main className="home">
      {/* Hero */}
      <section className="hero">
        <div className="hero-inner">
          <div className="hero-content">
            <span className="hero-badge">{t('heroBadge')}</span>
            <h1>
              {t('heroTitle1')} <span className="gradient-text">{t('heroTitle2')}</span>
            </h1>
            <p>{t('heroDesc')}</p>
            <div className="hero-cta">
              {user ? (
                <button className="btn btn-primary btn-lg" onClick={() => onNavigate('dashboard')}>
                  {t('goToDashboard')}
                </button>
              ) : (
                <>
                  <button className="btn btn-primary btn-lg" onClick={() => onNavigate('register')}>
                    {t('startQuizNow')}
                  </button>
                  <button className="btn btn-outline btn-lg" onClick={() => onNavigate('login')}>
                    {t('login')}
                  </button>
                </>
              )}
            </div>
            <div className="hero-stats">
              {stats.map((s) => (
                <div className="hero-stat" key={s.label}>
                  <strong>{s.value}</strong>
                  <span>{s.label}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="hero-art">
            <div className="hero-card hero-card-1">
              <span className="quiz-category">➗ Mathematics</span>
              <strong>Quadratic Equations</strong>
              <small>5 questions · Medium</small>
              <div className="hero-progress"><span style={{ width: '72%' }}></span></div>
              <em>72% accuracy</em>
            </div>
            <div className="hero-card hero-card-2">
              <strong>🔥 7-day streak</strong>
              <small>Nusrat Jahan</small>
            </div>
            <div className="hero-card hero-card-3">
              <strong>🏆 Level 5</strong>
              <small>2,500 XP</small>
            </div>
          </div>
        </div>
      </section>

      {/* Search */}
      <section className="search-section">
        <div className="search-box">
          <input
            type="text"
            placeholder={t('searchPlaceholder')}
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && searchQuizzes()}
          />
          <button className="btn btn-primary" onClick={searchQuizzes}>{t('search')}</button>
        </div>
      </section>

      {error && (
        <div className="error-banner">
          {error}
          <button onClick={() => setError(null)}>×</button>
        </div>
      )}

      {/* Categories */}
      <section className="section">
        <div className="section-head">
          <h2>{t('popularCategories')}</h2>
          <span>{t('exploreBySubject')}</span>
        </div>
        {loading && !categories.length ? (
          <div className="grid-skeleton">
            {[1, 2, 3, 4, 5, 6].map((i) => <div key={i} className="skeleton"></div>)}
          </div>
        ) : (
          <div className="category-grid">
            {categories.map((c) => (
              <div className="category-card" key={c.id} onClick={() => onNavigate('explore', { categoryId: c.id })} style={{ cursor: 'pointer' }}>
                <span className="category-icon">{c.icon}</span>
                <div>
                  <strong>{c.name}</strong>
                  <small>{c.quizCount} {t('quizzes').toLowerCase()}</small>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Trending quizzes */}
      <section className="section">
        <div className="section-head">
          <h2>{t('trendingQuizzes')}</h2>
          <ViewToggle value={viewMode} onChange={setViewMode} />
        </div>
        {loading ? (
          <div className="grid-skeleton">
            {[1, 2, 3].map((i) => <div key={i} className="skeleton"></div>)}
          </div>
        ) : quizzes.length ? (
          <div className={viewMode === 'grid' ? 'quiz-grid' : 'quiz-list'}>
            {quizzes.map((quiz) => (
              <div key={quiz.id} onClick={() => onNavigate('quiz-details', { quizId: quiz.id, quiz })} style={{ cursor: 'pointer' }}>
                <QuizCard quiz={quiz} listMode={viewMode === 'list'} />
              </div>
            ))}
          </div>
        ) : (
          <div className="empty-state"><h2>{t('noQuizzesYet')}</h2><p>{t('checkBackSoon')}</p></div>
        )}
      </section>

      {/* How it works */}
      <section className="section">
        <div className="section-head">
          <h2>{t('howItWorks')}</h2>
          <span>{t('threeSimpleSteps')}</span>
        </div>
        <div className="steps-grid">
          <div className="step-card">
            <span className="step-num">1</span>
            <h3>{t('step1Title')}</h3>
            <p>{t('step1Desc')}</p>
          </div>
          <div className="step-card">
            <span className="step-num">2</span>
            <h3>{t('step2Title')}</h3>
            <p>{t('step2Desc')}</p>
          </div>
          <div className="step-card">
            <span className="step-num">3</span>
            <h3>{t('step3Title')}</h3>
            <p>{t('step3Desc')}</p>
          </div>
        </div>
      </section>

      {/* Leaderboard preview */}
      <section className="section">
        <div className="section-head">
          <h2>{t('leaderboardTitle')}</h2>
          <span>{t('topLearners')}</span>
        </div>
        <div className="leaderboard-panel">
          {leaderboard.length === 0 && (
            <div className="empty-state"><h2>{t('noDataYet')}</h2><p>{t('beTheFirst')}</p></div>
          )}
          {leaderboard.map((entry, i) => (
            <div className="lb-row" key={entry.username}>
              <span className={`lb-rank rank-${i + 1}`}>{entry.rank}</span>
              <span className="lb-avatar">{entry.fullName?.charAt(0) || entry.username.charAt(0)}</span>
              <span className="lb-name">
                <strong>{entry.fullName || entry.username}</strong>
                <small>@{entry.username} · lvl {entry.level}</small>
              </span>
              <span className="lb-xp">{entry.xp} XP</span>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="cta-section">
        <h2>{t('ctaTitle')}</h2>
        <p>{t('ctaDesc')}</p>
        <button className="btn btn-primary btn-lg" onClick={() => onNavigate(user ? 'dashboard' : 'register')}>
          {user ? t('goToDashboard') : t('createFreeAccount')}
        </button>
      </section>
    </main>
  );
}

export default Home;
