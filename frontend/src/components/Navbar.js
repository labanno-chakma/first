import React, { useState } from 'react';
import { useApp } from '../AppContext';

function Navbar({ view, onNavigate, user, onLogout }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { theme, toggleTheme, lang, toggleLang, t } = useApp();

  const links = [
    { key: 'home', label: t('home') },
    { key: 'explore', label: t('explore') },
    { key: 'dashboard', label: t('dashboard'), auth: true },
    { key: 'leaderboard', label: t('leaderboard'), auth: true },
    { key: 'challenges', label: t('challenges'), auth: true },
  ];

  const go = (key) => {
    setMobileOpen(false);
    onNavigate(key);
  };

  return (
    <nav className="navbar">
      <div className="navbar-inner">
        <button className="brand" onClick={() => go('home')}>
          <span className="brand-mark">Q</span>
          <span className="brand-text">Quizora</span>
        </button>

        <button
          className={`nav-toggle ${mobileOpen ? 'open' : ''}`}
          onClick={() => setMobileOpen((o) => !o)}
          aria-label="Toggle menu"
        >
          <span></span>
          <span></span>
          <span></span>
        </button>

        <div className={`nav-links ${mobileOpen ? 'open' : ''}`}>
          {links
            .filter((l) => !l.auth || user)
            .map((l) => (
              <button
                key={l.key}
                className={`nav-link ${view === l.key ? 'active' : ''}`}
                onClick={() => go(l.key)}
              >
                {l.label}
              </button>
            ))}

          <div className="nav-toggles">
            <button className="toggle-btn" onClick={toggleTheme} title={theme === 'dark' ? 'Light Mode' : 'Dark Mode'}>
              {theme === 'dark' ? '☀️' : '🌙'}
            </button>
            <button className="toggle-btn lang-btn" onClick={toggleLang} title={lang === 'en' ? 'বাংলায় পরিবর্তন করুন' : 'Switch to English'}>
              <span className="lang-label">{lang === 'en' ? 'বাং' : 'EN'}</span>
            </button>
          </div>

          {user ? (
            <div className="nav-user">
              <div className="nav-user-info">
                <span className="nav-avatar">{user.fullName?.charAt(0) || user.username.charAt(0)}</span>
                <div className="nav-user-text">
                  <strong>{user.fullName || user.username}</strong>
                  <small>
                    {user.role.toLowerCase()} · lvl {user.level} · {user.xp} XP
                  </small>
                </div>
              </div>
              <button className="btn btn-ghost btn-sm" onClick={onLogout}>
                {t('logout')}
              </button>
            </div>
          ) : (
            <div className="nav-actions">
              <button className="btn btn-ghost btn-sm" onClick={() => go('login')}>
                {t('login')}
              </button>
              <button className="btn btn-primary btn-sm" onClick={() => go('register')}>
                {t('signUp')}
              </button>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
