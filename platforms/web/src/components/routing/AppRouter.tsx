import React from 'react';
import { Navigate, Route, BrowserRouter as Router, Routes } from 'react-router-dom';
import { ProtectedRoute } from '../auth';

// Layout components
import DashboardLayout from '../layout/DashboardLayout';
import AuthLayout from '../layout/AuthLayout';

// Page components
import LoginPage from '../pages/LoginPage';
import DashboardPage from '../pages/DashboardPage';
import BookmarksPage from '../pages/BookmarksPage';
import CollectionsPage from '../pages/CollectionsPage';
import SearchPage from '../pages/SearchPage';
import SettingsPage from '../pages/SettingsPage';
import AuthCallbackPage from '../pages/AuthCallbackPage';
import AIChatPage from '../pages/AIChatPage';
import LearningPathsPage from '../pages/LearningPathsPage';
import AITrainingPage from '../pages/AITrainingPage';
import AnalyticsPage from '../pages/AnalyticsPage';
import EnhancedBookmarksPage from '../pages/EnhancedBookmarksPage';
import SmartActionsPage from '../pages/SmartActionsPage';
import EnhancedSearchPage from '../pages/EnhancedSearchPage';

const AppRouter: React.FC = () => {
  return (
    <Router>
      <Routes>
        {/* Public Routes */}
        <Route
          path="/login"
          element={
            <ProtectedRoute requireAuth={false}>
              <AuthLayout>
                <LoginPage />
              </AuthLayout>
            </ProtectedRoute>
          }
        />
        
        <Route
          path="/auth/callback"
          element={
            <AuthLayout>
              <AuthCallbackPage />
            </AuthLayout>
          }
        />

        {/* Protected Routes */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <DashboardLayout>
                <DashboardPage />
              </DashboardLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/bookmarks"
          element={
            <ProtectedRoute>
              <DashboardLayout>
                <BookmarksPage />
              </DashboardLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/bookmarks-enhanced"
          element={
            <ProtectedRoute>
              <DashboardLayout>
                <EnhancedBookmarksPage />
              </DashboardLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/collections"
          element={
            <ProtectedRoute>
              <DashboardLayout>
                <CollectionsPage />
              </DashboardLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/search"
          element={
            <ProtectedRoute>
              <DashboardLayout>
                <SearchPage />
              </DashboardLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/search-enhanced"
          element={
            <ProtectedRoute>
              <DashboardLayout>
                <EnhancedSearchPage />
              </DashboardLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/learning"
          element={
            <ProtectedRoute>
              <DashboardLayout>
                <LearningPathsPage />
              </DashboardLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/analytics"
          element={
            <ProtectedRoute>
              <DashboardLayout>
                <AnalyticsPage />
              </DashboardLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/chat"
          element={
            <ProtectedRoute>
              <DashboardLayout>
                <AIChatPage />
              </DashboardLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/ai-training"
          element={
            <ProtectedRoute>
              <DashboardLayout>
                <AITrainingPage />
              </DashboardLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/smart-actions"
          element={
            <ProtectedRoute>
              <DashboardLayout>
                <SmartActionsPage />
              </DashboardLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/settings"
          element={
            <ProtectedRoute>
              <DashboardLayout>
                <SettingsPage />
              </DashboardLayout>
            </ProtectedRoute>
          }
        />

        {/* Root redirect */}
        <Route path="/" element={<Navigate to="/dashboard" replace />} />

        {/* Catch all route */}
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </Router>
  );
};

export default AppRouter;