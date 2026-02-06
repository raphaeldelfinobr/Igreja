import React, { useState } from 'react';
import { Layout } from './components/Layout';
import { Dashboard } from './pages/Dashboard';
import { Members } from './pages/Members';
import { Events } from './pages/Events';
import { Visitors } from './pages/Visitors';
import { Reports } from './pages/Reports';
import { ChurchProvider } from './context/ChurchContext';

const App: React.FC = () => {
  const [activePage, setActivePage] = useState('dashboard');

  const renderPage = () => {
    switch (activePage) {
      case 'dashboard': return <Dashboard />;
      case 'members': return <Members />;
      case 'events': return <Events />;
      case 'visitors': return <Visitors />;
      case 'reports': return <Reports />;
      default: return <Dashboard />;
    }
  };

  return (
    <ChurchProvider>
      <Layout activePage={activePage} onNavigate={setActivePage}>
        {renderPage()}
      </Layout>
    </ChurchProvider>
  );
};

export default App;