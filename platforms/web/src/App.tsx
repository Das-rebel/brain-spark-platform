import React from 'react';
import { AuthProvider } from './contexts/AuthContext';
import { BookmarkProvider } from './contexts/BookmarkContext';
import { EnhancedDashboard } from './components/dashboard/EnhancedDashboard';

function App() {
  return (
    <AuthProvider>
      <BookmarkProvider>
        <EnhancedDashboard />
      </BookmarkProvider>
    </AuthProvider>
  );
}

export default App;
