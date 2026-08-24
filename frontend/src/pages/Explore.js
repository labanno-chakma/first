import React, { useEffect, useMemo, useState } from 'react';
import { api, getErrorMessage } from '../api';
import QuizCard from '../components/QuizCard';
import ViewToggle from '../components/ViewToggle';
import { useApp } from '../AppContext';

const DIFFICULTIES = ['Easy', 'Medium', 'Hard', 'Expert'];
const LANGUAGES = ['English', 'Bangla'];
const SORTS = ['trending', 'new', 'popular', 'rating'];

function Explore({ navData, onNavigate }) {
  const { t } = useApp();
  const [categories, setCategories] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [quizzes, setQuizzes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [viewMode, setViewMode] = useState('grid');

  const [search, setSearch] = useState(navData?.search || '');
  const [categoryId, setCategoryId] = useState(navData?.categoryId || null);
  const [subjectId, setSubjectId] = useState(null);
  const [difficulty, setDifficulty] = useState(null);
  const [language, setLanguage] = useState(null);
  const [sort, setSort] = useState('trending');
  const [searchInput, setSearchInput] = useState(navData?.search || '');

  useEffect(() => {
    api.get('/categories')
      .then((res) => setCategories(res.data))
      .catch((err) => setError(getErrorMessage(err)));
  }, []);

  useEffect(() => {
    if (!categoryId) {
      setSubjects([]);
      return;
    }
    api.get('/subjects', { params: { categoryId } })
      .then((res) => setSubjects(res.data))
      .catch(() => setSubjects([]));
    setSubjectId(null);
  }, [categoryId]);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        const params = { sort };
        if (search.trim()) params.search = search.trim();
        if (categoryId) params.categoryId = categoryId;
        if (subjectId) params.subjectId = subjectId;
        if (difficulty) params.difficulty = difficulty;
        if (language) params.language = language;
        const res = await api.get('/quizzes', { params });
        setQuizzes(res.data);
      } catch (err) {
        setError(getErrorMessage(err));
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [search, categoryId, subjectId, difficulty, language, sort]);

  const activeFilters = useMemo(() => {
    const filters = [];
    if (search.trim()) filters.push({ key: 'search', label: `"${search.trim()}"` });
    if (categoryId) {
      const cat = categories.find((c) => c.id === categoryId);
      filters.push({ key: 'category', label: `${cat?.icon || ''} ${cat?.name || 'Category'}` });
    }
    if (subjectId) {
      const sub = subjects.find((s) => s.id === subjectId);
      filters.push({ key: 'subject', label: sub?.name || 'Subject' });
    }
    if (difficulty) filters.push({ key: 'difficulty', label: difficulty });
    if (language) filters.push({ key: 'language', label: language });
    return filters;
  }, [search, categoryId, subjectId, difficulty, language, categories, subjects]);

  const removeFilter = (key) => {
    if (key === 'search') {
      setSearch('');
      setSearchInput('');
    } else if (key === 'category') {
      setCategoryId(null);
    } else if (key === 'subject') {
      setSubjectId(null);
    } else if (key === 'difficulty') {
      setDifficulty(null);
    } else if (key === 'language') {
      setLanguage(null);
    }
  };

  const clearAll = () => {
    setSearch('');
    setSearchInput('');
    setCategoryId(null);
    setSubjectId(null);
    setDifficulty(null);
    setLanguage(null);
  };

  const submitSearch = () => setSearch(searchInput);

  const sortLabels = {
    trending: t('sortTrending'),
    new: t('sortNewest'),
    popular: t('sortMostAttempted'),
    rating: t('sortHighestRated'),
  };

  return (
    <main className="explore">
      <div className="explore-head">
        <h1>{t('exploreTitle')}</h1>
        <p>{t('exploreDesc')}</p>
      </div>

      <section className="search-section">
        <div className="search-box">
          <input
            type="text"
            placeholder={t('searchPlaceholder')}
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && submitSearch()}
          />
          <button className="btn btn-primary" onClick={submitSearch}>{t('search')}</button>
        </div>
      </section>

      <div className="filter-bar">
        <div className="filter-row">
          <span className="filter-label">{t('category')}</span>
          <div className="chip-group">
            <button
              className={`chip ${!categoryId ? 'active' : ''}`}
              onClick={() => setCategoryId(null)}
            >
              {t('all')}
            </button>
            {categories.map((c) => (
              <button
                key={c.id}
                className={`chip ${categoryId === c.id ? 'active' : ''}`}
                onClick={() => setCategoryId(categoryId === c.id ? null : c.id)}
              >
                {c.icon} {c.name}
              </button>
            ))}
          </div>
        </div>

        <div className="filter-row">
          <span className="filter-label">{t('subject')}</span>
          <select
            className="filter-select"
            value={subjectId || ''}
            onChange={(e) => setSubjectId(e.target.value ? Number(e.target.value) : null)}
            disabled={!categoryId}
          >
            <option value="">{categoryId ? t('allSubjects') : t('pickCategoryFirst')}</option>
            {subjects.map((s) => (
              <option key={s.id} value={s.id}>{s.name}</option>
            ))}
          </select>

          <span className="filter-label">{t('difficulty')}</span>
          <div className="chip-group">
            {DIFFICULTIES.map((d) => (
              <button
                key={d}
                className={`chip ${difficulty === d ? 'active' : ''}`}
                onClick={() => setDifficulty(difficulty === d ? null : d)}
              >
                {d}
              </button>
            ))}
          </div>
        </div>

        <div className="filter-row">
          <span className="filter-label">{t('language')}</span>
          <div className="chip-group">
            {LANGUAGES.map((l) => (
              <button
                key={l}
                className={`chip ${language === l ? 'active' : ''}`}
                onClick={() => setLanguage(language === l ? null : l)}
              >
                {l}
              </button>
            ))}
          </div>

          <span className="filter-label">{t('sortBy')}</span>
          <select
            className="filter-select"
            value={sort}
            onChange={(e) => setSort(e.target.value)}
          >
            {SORTS.map((s) => (
              <option key={s} value={s}>{sortLabels[s]}</option>
            ))}
          </select>
        </div>

        {activeFilters.length > 0 && (
          <div className="active-filters">
            {activeFilters.map((f) => (
              <span className="active-filter" key={f.key}>
                {f.label}
                <button onClick={() => removeFilter(f.key)} aria-label={`${t('remove')} ${f.label}`}>×</button>
              </span>
            ))}
            <button className="clear-all" onClick={clearAll}>{t('clearAll')}</button>
          </div>
        )}
      </div>

      {error && (
        <div className="error-banner">
          {error}
          <button onClick={() => setError(null)}>×</button>
        </div>
      )}

      <section className="section">
        <div className="section-head">
          <h2>{quizzes.length} {quizzes.length === 1 ? t('quizFound') : t('quizzesFound')}</h2>
          <ViewToggle value={viewMode} onChange={setViewMode} />
        </div>

        {loading ? (
          <div className="grid-skeleton">
            {[1, 2, 3, 4, 5, 6].map((i) => <div key={i} className="skeleton"></div>)}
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
          <div className="empty-state">
            <h2>{t('noResultsFound')}</h2>
            <p>{t('tryDifferentFilters')}</p>
            <button className="btn btn-outline" onClick={clearAll}>{t('clearAllFilters')}</button>
          </div>
        )}
      </section>
    </main>
  );
}

export default Explore;
