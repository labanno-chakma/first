import React, { useEffect, useState } from 'react';
import { api, getErrorMessage } from '../api';
import { useApp } from '../AppContext';

const DEMO_LB = [
  { rank: 1, fullName: 'Nusrat Jahan', username: 'nusrat', xp: 540, level: 3, accuracy: 88 },
  { rank: 2, fullName: 'Rafi Ahmed', username: 'rafi', xp: 320, level: 2, accuracy: 75 },
  { rank: 3, fullName: 'Sadia Islam', username: 'sadia', xp: 120, level: 1, accuracy: 60 },
  { rank: 4, fullName: 'Tanvir Hasan', username: 'tanvir', xp: 90, level: 1, accuracy: 55 },
  { rank: 5, fullName: 'Mim Akter', username: 'mim', xp: 70, level: 1, accuracy: 50 },
];

const TABS = [
  { key: 'global', label: '🌍 Global', desc: 'All-time rankings' },
  { key: 'weekly', label: '📅 Weekly', desc: 'This week' },
  { key: 'monthly', label: '📆 Monthly', desc: 'This month' },
  { key: 'class', label: '🏫 Class', desc: 'Your class' },
];

function Leaderboard({ user, onNavigate }) {
  const { t } = useApp();
  const [tab, setTab] = useState('global');
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const res = await api.get('/leaderboard', { params: { type: tab, limit: 20 } });
        setEntries(res.data);
      } catch (err) {
        let demo = [...DEMO_LB];
        if (tab === 'weekly') {
          demo = demo.map((e) => ({ ...e, xp: Math.round(e.xp * 0.3) }));
        } else if (tab === 'monthly') {
          demo = demo.map((e) => ({ ...e, xp: Math.round(e.xp * 0.6) }));
        }
        setEntries(demo);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [tab]);

  const currentUsername = user?.username;

  return (
    <main className="leaderboard-page">
      <div className="lb-container">
        <div className="lb-header">
          <h1>🏅 {t('leaderboard')}</h1>
          <p>Compete with learners worldwide. Climb the ranks!</p>
        </div>

        <div className="lb-tabs">
          {TABS.map((tabItem) => (
            <button
              key={tabItem.key}
              className={`lb-tab ${tab === tabItem.key ? 'active' : ''}`}
              onClick={() => setTab(tabItem.key)}
            >
              <span className="lb-tab-label">{tabItem.label}</span>
              <small>{tabItem.desc}</small>
            </button>
          ))}
        </div>

        {/* Top 3 podium */}
        {entries.length >= 3 && (
          <div className="lb-podium">
            <div className="podium-item second">
              <span className="podium-avatar">{(entries[1].fullName || entries[1].username).charAt(0)}</span>
              <strong>{entries[1].fullName || entries[1].username}</strong>
              <span className="podium-xp">{entries[1].xp} {t('xp')}</span>
              <div className="podium-bar bar-2">
                <span className="podium-rank">2</span>
              </div>
            </div>
            <div className="podium-item first">
              <span className="podium-crown">👑</span>
              <span className="podium-avatar gold">{(entries[0].fullName || entries[0].username).charAt(0)}</span>
              <strong>{entries[0].fullName || entries[0].username}</strong>
              <span className="podium-xp">{entries[0].xp} {t('xp')}</span>
              <div className="podium-bar bar-1">
                <span className="podium-rank">1</span>
              </div>
            </div>
            <div className="podium-item third">
              <span className="podium-avatar">{(entries[2].fullName || entries[2].username).charAt(0)}</span>
              <strong>{entries[2].fullName || entries[2].username}</strong>
              <span className="podium-xp">{entries[2].xp} {t('xp')}</span>
              <div className="podium-bar bar-3">
                <span className="podium-rank">3</span>
              </div>
            </div>
          </div>
        )}

        {/* Full list */}
        {loading ? (
          <div className="lb-list">
            {[1, 2, 3, 4, 5].map((i) => <div key={i} className="skeleton" style={{ height: 64 }}></div>)}
          </div>
        ) : (
          <div className="lb-list">
            {entries.map((entry, i) => {
              const isMe = entry.username === currentUsername;
              return (
                <div key={entry.username} className={`lb-row ${isMe ? 'lb-me' : ''}`}>
                  <span className={`lb-rank rank-${entry.rank || i + 1}`}>{entry.rank || i + 1}</span>
                  <span className="lb-avatar">{(entry.fullName || entry.username).charAt(0)}</span>
                  <span className="lb-name">
                    <strong>{entry.fullName || entry.username} {isMe && <span className="me-tag">You</span>}</strong>
                    <small>@{entry.username} · {t('lvl')} {entry.level} · {entry.accuracy ? `${entry.accuracy}% acc` : ''}</small>
                  </span>
                  <span className="lb-xp">{entry.xp} {t('xp')}</span>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </main>
  );
}

export default Leaderboard;
