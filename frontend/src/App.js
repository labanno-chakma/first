import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Home from './pages/Home';
import Explore from './pages/Explore';
import Login from './pages/Login';
import Register from './pages/Register';
import QuizDetails from './pages/QuizDetails';
import QuizPlay from './pages/QuizPlay';
import QuizResult from './pages/QuizResult';
import Dashboard from './pages/Dashboard';
import Achievements from './pages/Achievements';
import Leaderboard from './pages/Leaderboard';
import Challenges from './pages/Challenges';
import { getStoredUser, clearSession } from './api';
import './App.css';

function App() {
  const [view, setView] = useState('home');
  const [navData, setNavData] = useState(null);
  const [user, setUser] = useState(null);

  useEffect(() => {
    const stored = getStoredUser();
    if (stored) setUser(stored);
  }, []);

  const navigate = (newView, data = null) => {
    setView(newView);
    setNavData(data);
    window.scrollTo(0, 0);
  };

  const handleLogin = (authData) => {
    setUser(authData);
    navigate('home');
  };

  const handleLogout = () => {
    clearSession();
    setUser(null);
    navigate('home');
  };

  const renderView = () => {
    switch (view) {
      case 'login':
        return <Login onLogin={handleLogin} onNavigate={navigate} />;
      case 'explore':
        return <Explore navData={navData} onNavigate={navigate} />;
      case 'register':
        return <Register onLogin={handleLogin} onNavigate={navigate} />;
      case 'quiz-details':
        return <QuizDetails navData={navData} onNavigate={navigate} user={user} />;
      case 'quiz-play':
        return <QuizPlay navData={navData} onNavigate={navigate} user={user} />;
      case 'quiz-result':
        return <QuizResult navData={navData} onNavigate={navigate} />;
      case 'dashboard':
        return <Dashboard user={user} onNavigate={navigate} />;
      case 'achievements':
        return <Achievements user={user} onNavigate={navigate} />;
      case 'leaderboard':
        return <Leaderboard user={user} onNavigate={navigate} />;
      case 'challenges':
        return <Challenges user={user} onNavigate={navigate} />;
      default:
        return <Home user={user} onNavigate={navigate} />;
    }
  };

  const hideFooter = view === 'quiz-play';

  return (
    <div className="app">
      <Navbar view={view} onNavigate={navigate} user={user} onLogout={handleLogout} />
      {renderView()}
      {!hideFooter && <Footer onNavigate={navigate} />}
    </div>
  );
}

export default App;
