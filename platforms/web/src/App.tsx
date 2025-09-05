import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { BookmarkProvider } from './contexts/BookmarkContext';
import { BrainSparkDashboard } from './pages/BrainSparkDashboard';
import { EnhancedBookmarksPage } from './pages/EnhancedBookmarksPage';
import { AnalyticsPage } from './pages/AnalyticsPage';
import { EnhancedSearchPage } from './pages/EnhancedSearchPage';
import { SmartActionsPage } from './pages/SmartActionsPage';
import { AITrainingPage } from './pages/AITrainingPage';
import LearningPathsPage from './pages/LearningPathsPage';
import ComponentShowcase from './components/ui/ComponentShowcase';
import SimpleTestPage from './components/ui/SimpleTestPage';
import { Navigation } from './components/layout/Navigation';

function App() {
  return (
    <AuthProvider>
      <BookmarkProvider>
        <Router>
          <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-purple-50">
            {/* Development buttons for showcase/test pages */}
            <div className="absolute top-4 right-4 z-50 flex space-x-2">
              <a
                href="/showcase"
                className="px-4 py-2 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-lg hover:from-purple-700 hover:to-pink-700 transition-all duration-200 shadow-lg hover:shadow-xl text-sm font-medium"
              >
                🎨 Showcase
              </a>
              <a
                href="/test"
                className="px-4 py-2 bg-gradient-to-r from-green-600 to-blue-600 text-white rounded-lg hover:from-green-700 hover:to-blue-700 transition-all duration-200 shadow-lg hover:shadow-xl text-sm font-medium"
              >
                🧪 Test
              </a>
            </div>

            <Routes>
              {/* Main application routes */}
              <Route path="/" element={<BrainSparkDashboard />} />
              <Route path="/dashboard" element={<BrainSparkDashboard />} />
              <Route path="/bookmarks" element={<EnhancedBookmarksPage />} />
              <Route path="/analytics" element={<AnalyticsPage />} />
              <Route path="/search" element={<EnhancedSearchPage />} />
              <Route path="/smart-actions" element={<SmartActionsPage />} />
              <Route path="/ai-training" element={<AITrainingPage />} />
              <Route path="/learning-paths" element={<LearningPathsPage />} />

              {/* Development routes */}
              <Route path="/showcase" element={<ComponentShowcase />} />
              <Route path="/test" element={<SimpleTestPage />} />
            </Routes>
          </div>
        </Router>
      </BookmarkProvider>
    </AuthProvider>
  );
}

export default App;
