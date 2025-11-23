import React from 'react';
import { 
  HashRouter, 
  Routes, 
  Route 
} from 'react-router-dom';
import { AppProvider, useAppStore } from './context/AppContext';
import { AuthPage } from './pages/AuthPage';
import { Layout } from './components/layout/Layout';
import { Dashboard } from './pages/Dashboard';
import { Transactions } from './pages/Transactions';
import { Customers } from './pages/Customers';
import { Reports } from './pages/Reports';
import { Utility } from './pages/Utility';

const AppContent = () => {
  const { activeUserId } = useAppStore();

  if (!activeUserId) {
    return (
       <HashRouter>
         <Routes>
            <Route path="*" element={<AuthPage />} />
         </Routes>
       </HashRouter>
    );
  }

  return (
    <HashRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
           <Route index element={<Dashboard />} />
           <Route path="transactions" element={<Transactions />} />
           <Route path="customers" element={<Customers />} />
           <Route path="reports" element={<Reports />} />
           <Route path="utility" element={<Utility />} />
        </Route>
      </Routes>
    </HashRouter>
  );
};

const App = () => {
  return (
    <AppProvider>
       <AppContent />
    </AppProvider>
  );
};

export default App;