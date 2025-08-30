import React from 'react';
import { EnhancedSearchInterface } from '../components/search/EnhancedSearchInterface';
import { DashboardLayout } from '../components/layout/DashboardLayout';

const EnhancedSearchPage: React.FC = () => {
  const handleResultSelect = (result: any) => {
    console.log('Selected result:', result);
    // Here you would implement navigation to the selected item
    alert(`Selected: ${result.title}`);
  };

  return (
    <DashboardLayout>
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-7xl mx-auto">
          <EnhancedSearchInterface onResultSelect={handleResultSelect} />
        </div>
      </div>
    </DashboardLayout>
  );
};

export default EnhancedSearchPage;
