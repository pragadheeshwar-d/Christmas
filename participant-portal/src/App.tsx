import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { DemoSessionProvider, useDemoSession } from './services/demoSession';
import { ToastContainer } from './components/common/ToastContainer';
import { LoginPage } from './pages/Login/LoginPage';
import { DashboardPage } from './pages/Dashboard/DashboardPage';
import { ExamPage } from './pages/Exam/ExamPage';
import { SubmissionPage } from './pages/Submission/SubmissionPage';
import { IndividualResultsPage } from './pages/Results/IndividualResultsPage';
import { TeamResultsPage } from './pages/Results/TeamResultsPage';
import { LeaderboardPage } from './pages/Leaderboard/LeaderboardPage';

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { participant, authLoading } = useDemoSession();
  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4 text-sm font-semibold text-slate-600">
        Verifying participant session...
      </div>
    );
  }
  if (!participant) {
    return <Navigate to="/login" replace />;
  }
  return <>{children}</>;
}

function AppRoutes() {
  const { participant, quizState } = useDemoSession();

  return (
    <Routes>
      <Route
        path="/login"
        element={
          participant ? (
            <Navigate to={quizState === 'COMPLETED' ? '/submission' : '/dashboard'} replace />
          ) : (
            <LoginPage />
          )
        }
      />
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <DashboardPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/exam"
        element={
          <ProtectedRoute>
            <ExamPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/submission"
        element={
          <ProtectedRoute>
            <SubmissionPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/leaderboard"
        element={
          <ProtectedRoute>
            <LeaderboardPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/results/individual"
        element={
          <ProtectedRoute>
            <IndividualResultsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/results/team"
        element={
          <ProtectedRoute>
            <TeamResultsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="*"
        element={<Navigate to={participant ? '/dashboard' : '/login'} replace />}
      />
    </Routes>
  );
}

export function App() {
  return (
    <DemoSessionProvider>
      <BrowserRouter>
        <AppRoutes />
        <ToastContainer />
      </BrowserRouter>
    </DemoSessionProvider>
  );
}

export default App;
