import React, { useState } from 'react';
import { AppLayout } from './components/layout/AppLayout';
import { Dashboard } from './components/pages/Dashboard';
import { BudgetPlan } from './components/pages/BudgetPlan';
import { DebtManagement } from './components/pages/DebtManagement';
import { AllTransactions } from './components/pages/AllTransactions';
import { AIAssistant } from './components/pages/AIAssistant';
import { Reports } from './components/pages/Reports';
import { Reminders } from './components/pages/Reminders';
import { Settings } from './components/pages/Settings';

export default function App() {
  const [activePath, setActivePath] = useState('dashboard');

  const renderContent = () => {
    switch (activePath) {
      case 'dashboard': return <Dashboard />;
      case 'budget': return <BudgetPlan />;
      case 'debts': return <DebtManagement />;
      case 'transactions': return <AllTransactions />;
      case 'ai': return <AIAssistant />;
      case 'reports': return <Reports />;
      case 'reminders': return <Reminders />;
      case 'settings': return <Settings />;
      default: return <Dashboard />;
    }
  };

  return (
    <AppLayout activePath={activePath} onNavigate={setActivePath}>
      {renderContent()}
    </AppLayout>
  );
}
