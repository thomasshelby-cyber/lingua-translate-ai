import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { useThemeStore } from './stores/themeStore';
import { useAuthStore } from './stores/authStore';
import Layout from './components/Layout';
import ProtectedRoute from './components/ProtectedRoute';
import UpgradeGate from './components/UpgradeGate';
import { LoadingLogo } from './components/LinguaBotLogo';
import LandingPage from './pages/LandingPage';
import DictionaryPage from './pages/DictionaryPage';
import AIAssistantPage from './pages/AIAssistantPage';
import VocabularyPage from './pages/VocabularyPage';
import QuizPage from './pages/QuizPage';
import DashboardPage from './pages/DashboardPage';
import AdminPage from './pages/AdminPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import ProfilePage from './pages/ProfilePage';
import AchievementsPage from './pages/AchievementsPage';
import LeaderboardPage from './pages/LeaderboardPage';
import AIWordGeneratorPage from './pages/AIWordGeneratorPage';
import WritingToolsPage from './pages/WritingToolsPage';
import TelegramPage from './pages/TelegramPage';
import ConnectTelegramPage from './pages/ConnectTelegramPage';
import FlashcardsPage from './pages/FlashcardsPage';
import SupportPage from './pages/SupportPage';

function App() {
  const { isDark, setTheme } = useThemeStore();
  const { loadSession } = useAuthStore();
  const [splashDone, setSplashDone] = useState(false);

  useEffect(() => {
    setTheme(isDark);

    // Absolute timeout: app always escapes the splash within 3 s regardless of
    // network state. loadSession has its own try/catch so it never rejects, but
    // we race both to be safe.
    const absoluteTimeout = setTimeout(() => setSplashDone(true), 3000);

    loadSession()
      .catch((err) => console.warn('[app] loadSession failed:', err))
      .finally(() => {
        clearTimeout(absoluteTimeout);
        // Minimum 600ms splash so it doesn't flash on fast networks.
        setTimeout(() => setSplashDone(true), 600);
      });

    return () => clearTimeout(absoluteTimeout);
  }, []);

  if (!splashDone) {
    return (
      <div className="fixed inset-0 flex items-center justify-center bg-white dark:bg-surface-950 z-[100]">
        <LoadingLogo />
      </div>
    );
  }

  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<LandingPage />} />
          <Route path="/dictionary" element={<DictionaryPage />} />
          <Route path="/ai-assistant" element={<AIAssistantPage />} />
          <Route path="/vocabulary" element={<UpgradeGate feature="vocabulary_save" title="Vocabulary Library" description="Sign up to save words, track your progress, and build a personal vocabulary library."><VocabularyPage /></UpgradeGate>} />
          <Route path="/quiz" element={<UpgradeGate feature="quiz" title="Quiz Center" description="Sign up for free to access vocabulary quizzes and test your knowledge."><QuizPage /></UpgradeGate>} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/achievements" element={<AchievementsPage />} />
          <Route path="/leaderboard" element={<LeaderboardPage />} />
          <Route path="/word-generator" element={<AIWordGeneratorPage />} />
          <Route path="/writing-tools" element={<WritingToolsPage />} />
          <Route path="/telegram" element={<UpgradeGate feature="telegram" title="Telegram Integration" description="Sign up to connect your Telegram account for seamless learning on the go."><TelegramPage /></UpgradeGate>} />
          <Route path="/connect-telegram" element={<UpgradeGate feature="telegram" title="Connect Telegram" description="Sign up to link your Telegram account."><ConnectTelegramPage /></UpgradeGate>} />
          <Route path="/flashcards" element={<UpgradeGate feature="flashcards" title="Flashcards" description="Sign up for free to use flashcards for efficient vocabulary memorization."><FlashcardsPage /></UpgradeGate>} />
          <Route path="/support" element={<SupportPage />} />
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <DashboardPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <ProfilePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin"
            element={
              <ProtectedRoute requireAdmin>
                <AdminPage />
              </ProtectedRoute>
            }
          />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
