import { Routes, Route, Navigate, useNavigate, useLocation } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { Activity, LayoutDashboard, History as HistoryIcon } from 'lucide-react';
import { Dashboard } from './pages/Dashboard';
import { History } from './pages/History';

function App() {
  const navigate = useNavigate();
  const location = useLocation();

  return (
    <div className="app-container">
      <Toaster position="top-right" />
      
      <header className="header">
          <div className="header-title">
            <div className="icon-wrapper">
              <Activity size={28} />
            </div>
            Smart Live Power Monitor
          </div>

          <div className="nav-menu">
            <button 
              className={`nav-button ${location.pathname === '/' ? 'active' : ''}`}
              onClick={() => navigate('/')}
            >
              <LayoutDashboard size={18} />
              <span className="nav-text">Dashboard</span>
            </button>
            <button 
              className={`nav-button ${location.pathname === '/history' ? 'active' : ''}`}
              onClick={() => navigate('/history')}
            >
              <HistoryIcon size={18} />
              <span className="nav-text">History</span>
            </button>
          </div>
        </header>

      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/history" element={<History />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </div>
  );
}

export default App;
