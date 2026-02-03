import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

import {
  LayoutDashboard,
  UserCog,
  Users,
  Wallet,
  ArrowLeftRight,
  FileText,
  History,
  LogOut,
} from 'lucide-react';

export function Layout({ children }) {
  const { user, logout } = useAuth();

  const isAdmin = user?.role === 'ADMIN';
  const basePath = isAdmin ? '/admin' : '/user';

  const linkClass = ({ isActive }) =>
    `flex items-center gap-3 px-4 py-3 rounded-lg transition
     ${
       isActive
         ? 'bg-blue-600 text-white'
         : 'text-slate-300 hover:bg-slate-700'
     }`;

  return (
    <div className="min-h-screen flex bg-slate-100">

      {/* SIDEBAR FIXE */}
      <aside className="w-64 fixed inset-y-0 left-0 bg-gradient-to-b from-slate-900 to-slate-800 text-white flex flex-col">

        {/* Header */}
        <div className="px-6 py-6 border-b border-slate-700">
          <h1 className="text-2xl font-bold text-blue-400">BankSys</h1>
          <p className="text-xs text-slate-400">
            Plateforme Bancaire Académique
          </p>
        </div>

        {/* Navigation */}
        {user && (
          <nav className="flex-1 px-3 py-6 space-y-2 text-sm overflow-y-auto">

            <NavLink to={basePath} end className={linkClass}>
              <LayoutDashboard size={18} />
              Tableau de Bord
            </NavLink>

            {isAdmin && (
              <>
                <NavLink to="/admin/users" className={linkClass}>
                  <UserCog size={18} />
                  Agents
                </NavLink>

                <NavLink to="/admin/clients" className={linkClass}>
                  <Users size={18} />
                  Clients
                </NavLink>
              </>
            )}

            {!isAdmin && (
      <NavLink to="/user/userClient" className={linkClass}>
        <Users size={18} />
        Mes Clients
      </NavLink>
    )}

            <NavLink to={`${basePath}/accounts`} className={linkClass}>
              <Wallet size={18} />
              Comptes
            </NavLink>

            <NavLink to={`${basePath}/transactions`} className={linkClass}>
              <ArrowLeftRight size={18} />
              Transactions
            </NavLink>

            {isAdmin ? (
              <NavLink to="/admin/audit" className={linkClass}>
                <FileText size={18} />
                Rapports
              </NavLink>
            ) : (
              <NavLink to="/user/history" className={linkClass}>
                <History size={18} />
                Historique
              </NavLink>
            )}
          </nav>
        )}

        {/* FOOTER FIXE */}
        {user && (
          <div className="px-5 py-5 border-t border-slate-700">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-full bg-blue-600 flex items-center justify-center font-bold">
                {user.name?.charAt(0)}
              </div>
              <div>
                <div className="text-sm font-semibold">{user.name}</div>
                <div className="text-xs text-slate-400">{user.role}</div>
              </div>
            </div>

            <button
              onClick={logout}
              className="w-full flex items-center justify-center gap-2 py-2 rounded-lg bg-red-500 hover:bg-red-600 text-sm font-medium"
            >
              <LogOut size={18} />
              Déconnexion
            </button>
          </div>
        )}
      </aside>

      {/* CONTENU PRINCIPAL */}
      <main className="ml-64 flex-1 p-8 overflow-y-auto">
        {children}
      </main>
    </div>
  );
}
