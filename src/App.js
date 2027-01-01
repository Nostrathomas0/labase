// App.js
import './firebaseInit';
import './App.css';
import './styles/mobile-layout.css';
import './styles/auth.css';
import { useEffect, useState } from 'react';
import { AuthProvider } from './components/AuthContext';
import { BrowserRouter as Router, Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import { isStandalone, takeLanding } from './utils/installPrompt';
import ProtectedRoute from './components/ProtectedRoute';
import { ProgressManager } from './utils/ProgressManager';

// Layout
import MainHeader from './components/layout/MainHeader';
import HamburgerNavigation from './components/layout/HamburgerNavigation';

// Views — every lesson, level and exam is driven by src/catalogue/catalogue.js
import HomePage from './components/HomePage';
import LoginPage from './views/LoginPage';
import LevelPage from './views/LevelPage';
import LessonPage from './views/LessonPage';
import GlossaryPage from './views/GlossaryPage';
import ExamsHomePage from './views/ExamsHomePage';
import ExamTypePage from './views/ExamTypePage';
import SessionPage from './views/SessionPage';
import InstallPage from './views/InstallPage';
import LevelTestPage from './views/LevelTestPage';

// First open of the installed app: go where /install?go=… said (e.g. the student's class session)
function AfterInstallLanding() {
  const navigate = useNavigate();
  useEffect(() => {
    if (!isStandalone()) return;
    const to = takeLanding();
    if (to) navigate(to, { replace: true });
  }, [navigate]);
  return null;
}

function App() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [progressManager] = useState(() => new ProgressManager());

  const toggleSidebar = () => setSidebarOpen(!sidebarOpen);
  const closeSidebar = () => setSidebarOpen(false);

  return (
    <Router>
      <AuthProvider>
        <AfterInstallLanding />
        <div className="app">
          <MainHeader onToggleSidebar={toggleSidebar} progressManager={progressManager} />

          <HamburgerNavigation
            isOpen={sidebarOpen}
            onClose={closeSidebar}
            progressManager={progressManager}
          />

          {sidebarOpen && <div className="sidebar-overlay" onClick={closeSidebar} />}

          <main className="main-content">
            <Routes>
              <Route path="/login" element={<LoginPage />} />
              <Route path="/install" element={<InstallPage />} />
              <Route path="/" element={<ProtectedRoute><HomePage progressManager={progressManager} /></ProtectedRoute>} />
              <Route path="/level-test" element={<ProtectedRoute><LevelTestPage /></ProtectedRoute>} />

              {/* Exams — static paths outrank the :level routes below */}
              <Route path="/exams" element={<ProtectedRoute><ExamsHomePage /></ProtectedRoute>} />
              <Route path="/exams/:examId" element={<ProtectedRoute><ExamTypePage /></ProtectedRoute>} />

              {/* Class sessions — /session/<id> from content/sessions */}
              <Route
                path="/session/:sessionId"
                element={<ProtectedRoute><SessionPage progressManager={progressManager} /></ProtectedRoute>}
              />

              {/* Grammar — /A1, /A1/nouns, etc. Unknown levels/lessons redirect home */}
              <Route path="/glossary" element={<ProtectedRoute><GlossaryPage /></ProtectedRoute>} />
              <Route path="/:level" element={<ProtectedRoute><LevelPage /></ProtectedRoute>} />
              <Route
                path="/:level/:slug"
                element={<ProtectedRoute><LessonPage progressManager={progressManager} /></ProtectedRoute>}
              />

              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
        </div>
      </AuthProvider>
    </Router>
  );
}

export default App;
