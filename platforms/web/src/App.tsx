import React, { useState } from 'react';
import { AuthProvider } from './contexts/AuthContext';
import { BookmarkProvider } from './contexts/BookmarkContext';
import { EnhancedDashboard } from './components/dashboard/EnhancedDashboard';
import ComponentShowcase from './components/ui/ComponentShowcase';
import SimpleTestPage from './components/ui/SimpleTestPage';

function App() {
  const [currentView, setCurrentView] = useState<'dashboard' | 'showcase' | 'test'>('dashboard');

  if (currentView === 'showcase') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50">
        <div className="p-4 flex space-x-4">
          <button
            onClick={() => setCurrentView('dashboard')}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            ← Back to Dashboard
          </button>
          <button
            onClick={() => setCurrentView('test')}
            className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
          >
            🧪 Test Page
          </button>
        </div>
        <ComponentShowcase />
      </div>
    );
  }

  if (currentView === 'test') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50">
        <div className="p-4 flex space-x-4">
          <button
            onClick={() => setCurrentView('dashboard')}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            ← Back to Dashboard
          </button>
          <button
            onClick={() => setCurrentView('showcase')}
            className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
          >
            🎨 Showcase
          </button>
        </div>
        <SimpleTestPage />
      </div>
    );
  }

  return (
    <AuthProvider>
      <BookmarkProvider>
        <div className="relative">
          <div className="absolute top-4 right-4 z-50 flex space-x-2">
            <button
              onClick={() => setCurrentView('showcase')}
              className="px-4 py-2 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-lg hover:from-purple-700 hover:to-pink-700 transition-all duration-200 shadow-lg hover:shadow-xl"
            >
              🎨 Showcase
            </button>
            <button
              onClick={() => setCurrentView('test')}
              className="px-4 py-2 bg-gradient-to-r from-green-600 to-blue-600 text-white rounded-lg hover:from-green-700 hover:to-blue-700 transition-all duration-200 shadow-lg hover:shadow-xl"
            >
              🧪 Test
            </button>
          </div>
          <EnhancedDashboard />
        </div>
      </BookmarkProvider>
    </AuthProvider>
  );
}

export default App;
