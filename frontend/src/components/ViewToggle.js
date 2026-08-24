import React from 'react';
import { useApp } from '../AppContext';

function ViewToggle({ value, onChange }) {
  const { t } = useApp();

  return (
    <div className="view-toggle" role="group" aria-label={t('viewMode')}>
      <button
        type="button"
        className={`vt-btn ${value === 'grid' ? 'active' : ''}`}
        onClick={() => onChange('grid')}
        aria-pressed={value === 'grid'}
        title={t('gridView')}
      >
        <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <rect x="3" y="3" width="8" height="8" rx="2" />
          <rect x="13" y="3" width="8" height="8" rx="2" />
          <rect x="3" y="13" width="8" height="8" rx="2" />
          <rect x="13" y="13" width="8" height="8" rx="2" />
        </svg>
        <span className="vt-text">{t('gridView')}</span>
      </button>

      <button
        type="button"
        className={`vt-btn ${value === 'list' ? 'active' : ''}`}
        onClick={() => onChange('list')}
        aria-pressed={value === 'list'}
        title={t('listView')}
      >
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" aria-hidden="true">
          <path d="M4 6h16M4 12h16M4 18h16" />
        </svg>
        <span className="vt-text">{t('listView')}</span>
      </button>
    </div>
  );
}

export default ViewToggle;
