import React from 'react';
import { EnhancedBookmarkManager } from '../components/bookmarks/EnhancedBookmarkManager';
import { DashboardLayout } from '../components/layout/DashboardLayout';

const EnhancedBookmarksPage: React.FC = () => {
  return (
    <DashboardLayout>
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-7xl mx-auto">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Enhanced Bookmark Manager</h1>
            <p className="text-gray-600">
              Advanced bookmark management with import/export, duplicate detection, and bulk operations
            </p>
          </div>
          <EnhancedBookmarkManager />
        </div>
      </div>
    </DashboardLayout>
  );
};

export default EnhancedBookmarksPage;
