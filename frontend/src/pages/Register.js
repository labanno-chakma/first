import React, { useState } from 'react';
import { api, getErrorMessage, saveSession } from '../api';
import { useApp } from '../AppContext';

function Register({ onLogin, onNavigate }) {
  const { t } = useApp();
  const [form, setForm] = useState({
    fullName: '',
    username: '',
    email: '',
    password: '',
    confirm: '',
    role: 'STUDENT',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    if (form.password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }
    if (form.password !== form.confirm) {
      setError('Passwords do not match');
      return;
    }

    setLoading(true);
    try {
      const res = await api.post('/auth/register', {
        fullName: form.fullName,
        username: form.username,
        email: form.email,
        password: form.password,
        role: form.role,
      });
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
          <h1>{t('createYourAccount')}</h1>
          <p>{t('startEarning')}</p>
        </div>

        {error && <div className="error-banner">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>{t('fullName')}</label>
            <input
              type="text"
              name="fullName"
              value={form.fullName}
              onChange={handleChange}
              placeholder="Rafi Ahmed"
              required
              autoFocus
            />
          </div>
          <div className="form-group">
            <label>{t('username')}</label>
            <input
              type="text"
              name="username"
              value={form.username}
              onChange={handleChange}
              placeholder="rafi"
              required
            />
          </div>
          <div className="form-group">
            <label>{t('email')}</label>
            <input
              type="email"
              name="email"
              value={form.email}
              onChange={handleChange}
              placeholder="rafi@quiz.com"
              required
            />
          </div>
          <div className="form-group">
            <label>{t('iAmA')}</label>
            <div className="role-select">
              <button
                type="button"
                className={`role-option ${form.role === 'STUDENT' ? 'active' : ''}`}
                onClick={() => setForm((prev) => ({ ...prev, role: 'STUDENT' }))}
              >
                {t('student')}
              </button>
              <button
                type="button"
                className={`role-option ${form.role === 'TEACHER' ? 'active' : ''}`}
                onClick={() => setForm((prev) => ({ ...prev, role: 'TEACHER' }))}
              >
                {t('teacher')}
              </button>
            </div>
          </div>
          <div className="form-group">
            <label>{t('password')}</label>
            <input
              type="password"
              name="password"
              value={form.password}
              onChange={handleChange}
              placeholder="At least 6 characters"
              required
            />
          </div>
          <div className="form-group">
            <label>{t('confirmPassword')}</label>
            <input
              type="password"
              name="confirm"
              value={form.confirm}
              onChange={handleChange}
              placeholder="Repeat password"
              required
            />
          </div>
          <button className="btn btn-primary btn-block" disabled={loading}>
            {loading ? t('creatingAccount') : t('createYourAccount')}
          </button>
        </form>

        <p className="auth-switch">
          {t('alreadyHaveAccount')}{' '}
          <button className="link-btn" onClick={() => onNavigate('login')}>
            {t('login')}
          </button>
        </p>
      </div>
    </main>
  );
}

export default Register;
