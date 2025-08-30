import React from 'react';
import { SmartActionsEngine } from '../components/ai/SmartActionsEngine';
import { DashboardLayout } from '../components/layout/DashboardLayout';

const SmartActionsPage: React.FC = () => {
  const handleActionExecute = (action: any) => {
    console.log('Executing action:', action);
    // Here you would implement the actual action execution logic
    alert(`Executing: ${action.title}`);
  };

  const handleActionDismiss = (action: any) => {
    console.log('Dismissing action:', action);
    // Here you would implement the action dismissal logic
    alert(`Dismissed: ${action.title}`);
  };

  return (
    <DashboardLayout>
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-7xl mx-auto">
          <SmartActionsEngine
            onActionExecute={handleActionExecute}
            onActionDismiss={handleActionDismiss}
          />
        </div>
      </div>
    </DashboardLayout>
  );
};

export default SmartActionsPage;
