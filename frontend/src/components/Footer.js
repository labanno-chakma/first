import React from 'react';
import { useApp } from '../AppContext';

function Footer({ onNavigate }) {
  const { t } = useApp();
  const go = (key) => onNavigate(key);

  return (
    <footer className="footer">
      <div className="footer-inner">
        <div className="footer-brand">
          <span className="brand-mark">Q</span>
          <div>
            <strong>Quizora</strong>
            <p>{t('footerDesc')}</p>
          </div>
        </div>
        <div className="footer-col">
          <h4>{t('platform')}</h4>
          <button onClick={() => go('home')}>{t('home')}</button>
          <button onClick={() => go('login')}>{t('login')}</button>
          <button onClick={() => go('register')}>{t('signUp')}</button>
        </div>
        <div className="footer-col">
          <h4>{t('quizSection')}</h4>
          <button onClick={() => go('home')}>{t('explore')}</button>
          <button onClick={() => go('leaderboard')}>{t('leaderboard')}</button>
          <button onClick={() => go('achievements')}>{t('achievements')}</button>
        </div>
        <div className="footer-col">
          <h4>{t('community')}</h4>
          <button onClick={() => go('challenges')}>{t('challenges')}</button>
          <button onClick={() => go('home')}>{t('about')}</button>
          <button onClick={() => go('home')}>{t('contact')}</button>
        </div>
      </div>
      <div className="footer-bottom">
        <span>&copy; {new Date().getFullYear()} Quizora. Built with React + Spring Boot.</span>
      </div>
    </footer>
  );
}

export default Footer;
