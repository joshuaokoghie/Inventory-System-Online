import React, { useState } from 'react';
import AuthGate, { useAuth } from './auth/AuthGate';
import { OWNER_ONLY_PAGES } from './types/ownerPages';
import Layout from './components/Layout/Layout';
import Dashboard from './pages/Dashboard';
import PointOfSale from './pages/PointOfSale';
import Inventory from './pages/Inventory';
import Sales from './pages/Ledger';
import Services from './pages/Services';
import { PageType } from './types/navigation';
import AdminPage from './pages/Admin';
import Settings from './pages/Settings';
import Account from './pages/Account';
import SalesHistory from './pages/SalesHistory';

function Shell() {
  const { isMainAdmin } = useAuth();
  const [currentPage, setCurrentPage] = useState<PageType>('pos');
  // A branch admin never gets an owner-only page; show the till instead.
  const page: PageType = !isMainAdmin && OWNER_ONLY_PAGES.includes(currentPage) ? 'pos' : currentPage;

  const renderPage = () => {
    switch (page) {
      case 'dashboard':
        return <Dashboard />;
      case 'pos':
        return <PointOfSale />;
      case 'inventory':
        return <Inventory />;
        case 'SalesHistory':
        return <SalesHistory />;
      case 'Ledger':
        return <Sales />;
      case 'services':
        return <Services />;
      case 'admin':
        return <AdminPage />;
      case 'settings':
        return <Settings />;
      case 'account':
        return <Account />;
      default:
        return <PointOfSale />;
    }
  };

  return (
    <Layout activePage={page} setActivePage={setCurrentPage}>
      {renderPage()}
    </Layout>
  );
}

function App() {
  return (
    <AuthGate>
      <Shell />
    </AuthGate>
  );
}

export default App;