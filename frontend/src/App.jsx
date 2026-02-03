import React from 'react';
import { Routes, Route, Navigate, Link } from 'react-router-dom';
import { ProtectedRoute } from './components/ProtectedRoute';
import { Layout } from './components/Layout';
import { useAuth } from './context/AuthContext';
import Login from './pages/Login';
import AdminDashboard from './pages/admin/AdminDashboard';
import AccountsAdmin from './pages/admin/AccountsAdmin';
import TransactionsAdmin from './pages/admin/TransactionsAdmin';
import AuditLogs from './pages/admin/AuditLogs';
import AdminUsers from './pages/admin/AdminAgent';
import AdminClients from './pages/admin/AdminClients';
import UserDashboard from './pages/user/UserDashboard';
import Accounts from './pages/user/Accounts';
import Transactions from './pages/user/Transactions';
import History from './pages/user/History';
import AgentClients from './pages/user/AgentClient';

function HomeRedirect() {
  const { isAuthenticated, role } = useAuth();
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  return <Navigate to={role === 'ADMIN' ? '/admin' : '/user'} replace />;
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<HomeRedirect />} />
      <Route path="/login" element={<Login />} />

      <Route
        path="/admin/*"
        element={
          <ProtectedRoute role="ADMIN">
            <Layout>
              <Routes>
                <Route index element={<AdminDashboard />} />
                <Route path="users" element={<AdminUsers />} />
                <Route path="clients" element={<AdminClients />} />
                <Route path="accounts" element={<AccountsAdmin />} />
                <Route path="transactions" element={<TransactionsAdmin />} />
                <Route path="audit" element={<AuditLogs />} />
              </Routes>
            </Layout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/user/*"
        element={
          <ProtectedRoute role="USER">
            <Layout>
              <Routes>
                <Route index element={<UserDashboard />} />
                 <Route path="userClient" element={<AgentClients />} />
                <Route path="accounts" element={<Accounts />} />
                <Route path="transactions" element={<Transactions />} />
                <Route path="history" element={<History />} />
              </Routes>
            </Layout>
          </ProtectedRoute>
        }
      />
    </Routes>
  );
}
