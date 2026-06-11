import React, { useState } from 'react';
import Sidebar from './components/Sidebar';
import Dashboard from './pages/Dashboard';
import Metrics from './pages/Metrics';
import Logs from './pages/Logs';
import Alerts from './pages/Alerts';
import AnomalyIntelligence from './pages/AnomalyIntelligence';
import ChangeIntelligence from './pages/ChangeIntelligence';
import HealingDashboard from './pages/HealingDashboard';
import AIOpsAssistant from './pages/AIOpsAssistant';

export default function App() {
  const [currentPage, setCurrentPage] = useState('dashboard');

  const renderPage = () => {
    switch (currentPage) {
      case 'dashboard':
        return <Dashboard />;
      case 'metrics':
        return <Metrics />;
      case 'anomalies':
        return <AnomalyIntelligence />;
      case 'changeintel':
        return <ChangeIntelligence />;
      case 'healing':
        return <HealingDashboard />;
      case 'assistant':
        return <AIOpsAssistant />;
      case 'logs':
        return <Logs />;
      case 'alerts':
        return <Alerts />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-[#090D16] text-[#F9FAFB] font-sans">
      <Sidebar currentPage={currentPage} setCurrentPage={setCurrentPage} />
      <main className="flex-1 flex flex-col overflow-hidden">
        {renderPage()}
      </main>
    </div>
  );
}
