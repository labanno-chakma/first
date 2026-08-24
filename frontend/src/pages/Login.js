import React, { useState } from 'react';
import { api, getErrorMessage, saveSession } from '../api';
import { useApp } from '../AppContext';

function Login({ onLogin, onNavigate }) {
  const { t } = useApp();
  const [form, setForm] = useState({ username: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await api.post('/auth/login', form);
      saveSession(res.data);
      onLogin(res.data);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="auth-page">
      <div className="auth-card">
        <div className="auth-head">
          <span className="brand-mark">Q</span>
          <h1>{t('welcomeBackAuth')}</h1>
          <p>{t('logInToContinue')}</p>
        </div>

        {error && <div className="error-banner">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>{t('usernameOrEmail')}</label>
            <input
              type="text"
              name="username"
              value={form.username}
              onChange={handleChange}
              placeholder="rafi or rafi@quiz.com"
              required
              autoFocus
            />
          </div>
          <div className="form-group">
            <label>{t('password')}</label>
            <input
              type="password"
              name="password"
              value={form.password}
              onChange={handleChange}
              placeholder="••••••••"
              required
            />
          </div>
          <button className="btn btn-primary btn-block" disabled={loading}>
            {loading ? t('loggingIn') : t('login')}
          </button>
        </form>

        <div className="auth-demo">
          <strong>{t('demoAccounts')}</strong>
          <span>student: rafi / 123456</span>
          <span>teacher: teacher / 123456</span>
          <span>admin: admin / 123456</span>
        </div>

        <p className="auth-switch">
          {t('noAccount')}{' '}
          <button className="link-btn" onClick={() => onNavigate('register')}>
            {t('createOneFree')}
          </button>
        </p>
      </div>
    </main>
  );
}

export default Login;
