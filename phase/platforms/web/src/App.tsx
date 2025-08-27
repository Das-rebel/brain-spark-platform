import type { FC } from 'react';
import { Dashboard } from './components/dashboard/Dashboard';

const App: FC = () => {
  return (
    <div className="min-h-screen bg-background">
      <Dashboard />
    </div>
  );
};

export default App;
