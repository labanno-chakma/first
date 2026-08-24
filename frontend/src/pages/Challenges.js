import React, { useEffect, useState } from 'react';
import { api, getErrorMessage } from '../api';
import { useApp } from '../AppContext';

const DEMO_CHALLENGES = {
  pending: [
    { id: 1, challenger: 'Nusrat Jahan', quiz: 'Physics: Newton\'s Laws', status: 'pending', createdAt: '2 hours ago' },
  ],
  active: [
    { id: 2, challenger: 'You', challengee: 'Sadia Islam', quiz: 'Bangladesh GK', status: 'accepted', createdAt: '1 day ago' },
  ],
  completed: [
    { id: 3, challenger: 'Rafi Ahmed', challengee: 'You', quiz: 'Java Basics', status: 'completed', challengerScore: 80, challengeeScore: 60, won: false },
    { id: 4, challenger: 'You', challengee: 'Nusrat Jahan', quiz: 'ICT Networking', status: 'completed', challengerScore: 90, challengeeScore: 70, won: true },
  ],
};

function Challenges({ user, onNavigate }) {
  const { t } = useApp();
  const [challenges, setChallenges] = useState({ pending: [], active: [], completed: [] });
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [friendName, setFriendName] = useState('');
  const [selectedQuiz, setSelectedQuiz] = useState('');
  const [quizzes, setQuizzes] = useState([]);

  useEffect(() => {
    const load = async () => {
      try {
        const [chRes, qRes] = await Promise.allSettled([
          api.get('/challenges'),
          api.get('/quizzes', { params: { sort: 'popular', limit: 10 } }),
        ]);
        if (chRes.status === 'fulfilled') {
          setChallenges(chRes.value.data || DEMO_CHALLENGES);
        } else {
          setChallenges(DEMO_CHALLENGES);
        }
        if (qRes.status === 'fulfilled') setQuizzes(qRes.value.data);
      } catch (err) {
        setChallenges(DEMO_CHALLENGES);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const handleChallenge = (e) => {
    e.preventDefault();
    if (!friendName.trim() || !selectedQuiz) return;
    const newChallenge = {
      id: Date.now(),
      challenger: 'You',
      challengee: friendName.trim(),
      quiz: quizzes.find((q) => String(q.id) === selectedQuiz)?.title || 'Quiz',
      status: 'pending',
      createdAt: 'Just now',
    };
    setChallenges((prev) => ({
      ...prev,
      active: [...prev.active, newChallenge],
    }));
    setFriendName('');
    setSelectedQuiz('');
    setShowForm(false);
  };

  const acceptChallenge = (id) => {
    setChallenges((prev) => {
      const pending = prev.pending.filter((c) => c.id !== id);
      const accepted = prev.pending.find((c) => c.id === id);
      if (accepted) accepted.status = 'accepted';
      return {
        ...prev,
        pending,
        active: [...prev.active, { ...accepted, status: 'accepted' }],
      };
    });
  };

  const declineChallenge = (id) => {
    setChallenges((prev) => ({
      ...prev,
      pending: prev.pending.filter((c) => c.id !== id),
    }));
  };

  const totalXP = challenges.completed.reduce((s, c) => s + (c.won ? 50 : 10), 0);
  const winCount = challenges.completed.filter((c) => c.won).length;

  return (
    <main className="challenges-page">
      <div className="ch-container">
        <div className="ch-header">
          <div>
            <h1>⚔️ {t('challenges')}</h1>
            <p>{t('challengeAFriend')}</p>
          </div>
          <button className="btn btn-primary" onClick={() => setShowForm(!showForm)}>
            {showForm ? `✕ ${t('cancel')}` : `+ ${t('challengeAFriend')}`}
          </button>
        </div>

        {/* Challenge form */}
        {showForm && (
          <div className="ch-form-card">
            <h3>Send a Challenge</h3>
            <form onSubmit={handleChallenge}>
              <div className="form-group">
                <label>Friend's Username</label>
                <input
                  type="text"
                  placeholder="e.g. rafi, nusrat"
                  value={friendName}
                  onChange={(e) => setFriendName(e.target.value)}
                  required
                />
              </div>
              <div className="form-group">
                <label>Select Quiz</label>
                <select value={selectedQuiz} onChange={(e) => setSelectedQuiz(e.target.value)} required>
                  <option value="">Choose a quiz...</option>
                  {quizzes.map((q) => (
                    <option key={q.id} value={q.id}>{q.title}</option>
                  ))}
                  {quizzes.length === 0 && (
                    <>
                      <option value="1">SSC Mathematics - Quadratic Equations</option>
                      <option value="2">Physics: Newton's Laws</option>
                      <option value="3">Bangladesh General Knowledge</option>
                      <option value="4">Java Programming Basics</option>
                    </>
                  )}
                </select>
              </div>
              <button type="submit" className="btn btn-primary btn-block">
                Send Challenge 🚀
              </button>
            </form>
          </div>
        )}

        {/* Stats */}
        <div className="ch-stats-row">
          <div className="ch-stat">
            <strong>{winCount}</strong>
            <small>Wins</small>
          </div>
          <div className="ch-stat">
            <strong>{challenges.completed.length}</strong>
            <small>Completed</small>
          </div>
          <div className="ch-stat">
            <strong>{challenges.pending.length}</strong>
            <small>Pending</small>
          </div>
          <div className="ch-stat">
            <strong>+{totalXP}</strong>
            <small>{t('xp')} Earned</small>
          </div>
        </div>

        {loading ? (
          <div className="ch-list">
            {[1, 2, 3].map((i) => <div key={i} className="skeleton" style={{ height: 80 }}></div>)}
          </div>
        ) : (
          <>
            {/* Pending */}
            {challenges.pending.length > 0 && (
              <section className="ch-section">
                <h2>📥 Pending Challenges</h2>
                {challenges.pending.map((c) => (
                  <div key={c.id} className="ch-card pending">
                    <div className="ch-card-info">
                      <strong>{c.challenger}</strong>
                      <span>challenged you on</span>
                      <em>{c.quiz}</em>
                      <small>{c.createdAt}</small>
                    </div>
                    <div className="ch-card-actions">
                      <button className="btn btn-primary btn-sm" onClick={() => acceptChallenge(c.id)}>
                        Accept ⚔️
                      </button>
                      <button className="btn btn-ghost btn-sm" onClick={() => declineChallenge(c.id)}>
                        {t('cancel')}
                      </button>
                    </div>
                  </div>
                ))}
              </section>
            )}

            {/* Active */}
            {challenges.active.length > 0 && (
              <section className="ch-section">
                <h2>⚔️ Active Challenges</h2>
                {challenges.active.map((c) => (
                  <div key={c.id} className="ch-card active">
                    <div className="ch-card-info">
                      <strong>{c.challenger === 'You' ? `You → ${c.challengee}` : `${c.challenger} → You`}</strong>
                      <span>Quiz: <em>{c.quiz}</em></span>
                      <small>{c.createdAt}</small>
                    </div>
                    <button className="btn btn-primary btn-sm" onClick={() => onNavigate('quiz-details', { quizId: 1 })}>
                      Take Quiz →
                    </button>
                  </div>
                ))}
              </section>
            )}

            {/* Completed */}
            {challenges.completed.length > 0 && (
              <section className="ch-section">
                <h2>✅ Completed</h2>
                {challenges.completed.map((c) => (
                  <div key={c.id} className={`ch-card completed ${c.won ? 'won' : 'lost'}`}>
                    <div className="ch-card-info">
                      <strong>
                        {c.won ? '🎉 You Won!' : '😔 You Lost'}
                      </strong>
                      <span>{c.challenger} vs {c.challengee}</span>
                      <span>Quiz: <em>{c.quiz}</em></span>
                      <span className="ch-scores">
                        {c.challengerScore} — {c.challengeeScore}
                      </span>
                    </div>
                    <span className={`ch-result-badge ${c.won ? 'won' : 'lost'}`}>
                      {c.won ? '+50 XP' : '+10 XP'}
                    </span>
                  </div>
                ))}
              </section>
            )}

            {challenges.pending.length === 0 && challenges.active.length === 0 && challenges.completed.length === 0 && (
              <div className="empty-state" style={{ padding: 60 }}>
                <h2>No challenges yet</h2>
                <p>{t('challengeAFriend')}</p>
              </div>
            )}
          </>
        )}
      </div>
    </main>
  );
}

export default Challenges;
