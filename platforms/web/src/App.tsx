import type { FC } from 'react';
import { AuthProvider } from './contexts/AuthContext';
import { AppProvider } from './contexts/AppContext';
import { BookmarkProvider } from './contexts/BookmarkContext';
import AppRouter from './components/routing/AppRouter';
import ErrorBoundary from './components/common/ErrorBoundary';
import './App.css';

const App: FC = () => {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <AppProvider>
          <BookmarkProvider>
            <div className="min-h-screen bg-cream-50 paper-texture">
              <AppRouter />
            </div>
          </BookmarkProvider>
        </AppProvider>
      </AuthProvider>
    </ErrorBoundary>
  );
};

export default App;
