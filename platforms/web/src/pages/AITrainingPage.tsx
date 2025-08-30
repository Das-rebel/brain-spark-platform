import React from 'react';
import { AITrainingInterface } from '../components/ai';
import { DashboardLayout } from '../components/layout/DashboardLayout';

const AITrainingPage: React.FC = () => {
  return (
    <DashboardLayout>
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-7xl mx-auto">
          <AITrainingInterface />
        </div>
      </div>
    </DashboardLayout>
  );
};

export default AITrainingPage;
