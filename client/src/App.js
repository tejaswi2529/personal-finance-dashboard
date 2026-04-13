import React, { useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import Login from './components/Login';
import Register from './components/Register';
import Dashboard from './components/Dashboard';
import Transactions from './components/Transactions';

const AppContent = () => {
  const { user } = useAuth();
  const [page, setPage] = useState('dashboard');
  const [authPage, setAuthPage] = useState('login');

  if (!user) {
    return authPage === 'login' ? (
      <Login onSwitch={() => setAuthPage('register')} />
    ) : (
      <Register onSwitch={() => setAuthPage('login')} />
    );
  }

  return page === 'dashboard' ? (
    <Dashboard onNavigate={setPage} />
  ) : (
    <Transactions onNavigate={setPage} />
  );
};

const App = () => {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
};

export default App;