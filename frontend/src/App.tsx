import React from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { useAuth } from './context/AuthContext.js';
import { AppLayout } from './components/layout/AppLayout.js';
import { LoadingSpinner } from './components/ui/LoadingSpinner.js';

// Pages
import { LandingPage } from './pages/LandingPage.js';
import { LoginPage } from './pages/LoginPage.js';
import { RegisterPage } from './pages/RegisterPage.js';
import { OnboardingPage } from './pages/OnboardingPage.js';
import { DashboardPage } from './pages/DashboardPage.js';
import { ProfilePage } from './pages/ProfilePage.js';
import { CareerDiscoveryPage } from './pages/CareerDiscoveryPage.js';
import { SkillGapAnalyzerPage } from './pages/SkillGapAnalyzerPage.js';
import { RoadmapPage } from './pages/RoadmapPage.js';
import { ResumeBuilderPage } from './pages/ResumeBuilderPage.js';
import { ResumeAnalyzerPage } from './pages/ResumeAnalyzerPage.js';
import { JobDiscoveryPage } from './pages/JobDiscoveryPage.js';
import { JobApplicationsPage } from './pages/JobApplicationsPage.js';
import { ProjectEvaluatorPage } from './pages/ProjectEvaluatorPage.js';
import { MockInterviewPage } from './pages/MockInterviewPage.js';
import { SkillProgressPage } from './pages/SkillProgressPage.js';
import { PlacementReadinessPage } from './pages/PlacementReadinessPage.js';
import { StudyPlannerPage } from './pages/StudyPlannerPage.js';
import { GraduationTrackerPage } from './pages/GraduationTrackerPage.js';
import { DailyReflectionPage } from './pages/DailyReflectionPage.js';
import { DailyPrioritiesPage } from './pages/DailyPrioritiesPage.js';
import { NotificationsPage } from './pages/NotificationsPage.js';
import { SettingsPage } from './pages/SettingsPage.js';
import { AdminPage } from './pages/AdminPage.js';

const ProtectedRoute: React.FC<{ children: React.ReactElement }> = ({ children }) => {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return <LoadingSpinner message="Authenticating session..." className="min-h-screen" />;
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // If user has not completed onboarding and is not already on onboarding page
  if (!user.onboardingCompleted && location.pathname !== '/onboarding' && user.role !== 'admin') {
    return <Navigate to="/onboarding" replace />;
  }

  return children;
};

const AdminRoute: React.FC<{ children: React.ReactElement }> = ({ children }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return <LoadingSpinner message="Checking administrative permissions..." className="min-h-screen" />;
  }

  if (!user || user.role !== 'admin') {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
};

export const App: React.FC = () => {
  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />

      {/* Onboarding Route */}
      <Route
        path="/onboarding"
        element={
          <ProtectedRoute>
            <OnboardingPage />
          </ProtectedRoute>
        }
      />

      {/* Protected Student Platform Routes within AppLayout */}
      <Route
        element={
          <ProtectedRoute>
            <AppLayout />
          </ProtectedRoute>
        }
      >
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/profile" element={<ProfilePage />} />
        <Route path="/careers" element={<CareerDiscoveryPage />} />
        <Route path="/skill-gaps" element={<SkillGapAnalyzerPage />} />
        <Route path="/roadmap" element={<RoadmapPage />} />
        <Route path="/resume-builder" element={<ResumeBuilderPage />} />
        <Route path="/resume-analyzer" element={<ResumeAnalyzerPage />} />
        <Route path="/jobs" element={<JobDiscoveryPage />} />
        <Route path="/applications" element={<JobApplicationsPage />} />
        <Route path="/projects" element={<ProjectEvaluatorPage />} />
        <Route path="/mock-interview" element={<MockInterviewPage />} />
        <Route path="/progress" element={<SkillProgressPage />} />
        <Route path="/readiness" element={<PlacementReadinessPage />} />
        <Route path="/study-planner" element={<StudyPlannerPage />} />
        <Route path="/graduation" element={<GraduationTrackerPage />} />
        <Route path="/reflections" element={<DailyReflectionPage />} />
        <Route path="/priorities" element={<DailyPrioritiesPage />} />
        <Route path="/notifications" element={<NotificationsPage />} />
        <Route path="/settings" element={<SettingsPage />} />

        {/* Protected Admin Routes */}
        <Route
          path="/admin"
          element={
            <AdminRoute>
              <AdminPage />
            </AdminRoute>
          }
        />
      </Route>

      {/* 404 Catch-All */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};
