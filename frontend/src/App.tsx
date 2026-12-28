import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MotionConfig } from 'framer-motion';
import { AppLayout } from './layouts/AppLayout';
import { LandingPage } from './pages/LandingPage';
import { Round2Page } from './pages/Round2Page';
import { QuizPage } from './pages/QuizPage';
import { InstructionsPage } from './pages/InstructionsPage';
import { ExamPage } from './pages/ExamPage';
import { SubmissionPage } from './pages/SubmissionPage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import { VerifyCertificatePage } from './pages/VerifyCertificatePage';
import { LeaderboardPage } from './pages/LeaderboardPage';

const queryClient = new QueryClient();

export function App() {
  return (
    <MotionConfig reducedMotion="user">
      <QueryClientProvider client={queryClient}>
        <BrowserRouter>
          <AppLayout>
            <Routes>
              <Route path="/" element={<LandingPage />} />
        <Route path="/round2" element={<Round2Page />} />
              <Route path="/quiz" element={<QuizPage />} />
              <Route path="/instructions" element={<InstructionsPage />} />
              <Route path="/exam" element={<ExamPage />} />
              <Route path="/submission" element={<SubmissionPage />} />
              <Route path="/admin" element={<AdminDashboardPage />} />
              <Route path="/leaderboard" element={<LeaderboardPage />} />
              <Route path="/verify" element={<VerifyCertificatePage />} />
              <Route path="/verify/:code" element={<VerifyCertificatePage />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </AppLayout>
        </BrowserRouter>
      </QueryClientProvider>
    </MotionConfig>
  );
}

export default App;
