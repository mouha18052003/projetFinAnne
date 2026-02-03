import React, { useEffect, useState } from 'react';
import { useApi } from '../../services/api';
import AdminSummary from '../../components/dashboard/AdminSummary';
import AdminTransactionsTable from '../../components/dashboard/AdminTransactionsTable';
import { Users, Repeat, DollarSign, TrendingUp } from 'lucide-react';

export default function AdminDashboard() {
  const api = useApi();

  const [stats, setStats] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchDashboardData = async () => {
  try {
    const tx = await api.get('/admin/transactions');
    const accounts = await api.get('/accounts'); // Vérifiez que cette route renvoie bien tous les comptes
    const clients = await api.get('/admin/clients');

    console.log("Comptes reçus :", accounts); // Regardez dans la console F12 si c'est vide

    // Remplacez votre bloc setStats dans useEffect par celui-ci :
// Dans AdminDashboard.jsx, modifiez le setStats :
setStats({
  transactions: tx?.length || 0,
  customers: clients?.length || 0,
  totalTransferred: (tx || []).reduce((sum, t) => sum + (Number(t.amount) || 0), 0),
  
  // Correction pour forcer le calcul sur les balances uniquement
  totalBalance: (accounts || []).reduce((sum, acc) => {
    // Si l'objet est une transaction (contient 'type'), on l'ignore
    if (acc.type && !acc.balance) return sum; 
    
    return sum + (Number(acc.balance) || 0);
  }, 0),
});

    setTransactions(tx?.slice(0, 5) || []);
  } catch (err) {
    console.error("Dashboard Fetch Error:", err);
    setError(err.message || "Une erreur est survenue.");
  }
};

    fetchDashboardData();
  }, [api]);

  // --- CONFIGURATION DES CARTES POUR LE RENDU FIGMA ---
  const dashboardCards = stats ? [
    {
      label: "Active Customers",
      value: stats.customers,
      icon: <Users size={24} />,
      color: "bg-blue-500",
      textColor: "text-blue-600"
    },
    {
      label: "Total Transactions",
      value: stats.transactions,
      icon: <Repeat size={24} />,
      color: "bg-emerald-500",
      textColor: "text-emerald-600"
    },
    {
      label: "Total Transferred",
      value: `$${stats.totalTransferred.toLocaleString()}`,
      icon: <DollarSign size={24} />,
      color: "bg-purple-500",
      textColor: "text-purple-600"
    },
    {
      label: "Total Balance",
      value: `$${stats.totalBalance.toLocaleString()}`,
      icon: <TrendingUp size={24} />,
      color: "bg-orange-500",
      textColor: "text-orange-600"
    }
  ] : [];

  if (error) return (
    <div className="p-8">
      <div className="bg-red-50 border-l-4 border-red-500 p-4 text-red-700">
        Erreur : {error}
      </div>
    </div>
  );

  if (!stats) return (
    <div className="flex justify-center items-center h-64 text-gray-500 animate-pulse">
      Chargement du tableau de bord...
    </div>
  );

  return (
    <div className="p-8 space-y-8 bg-slate-50 min-h-screen">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-slate-900">Tableau de bord</h1>
        <p className="text-slate-500 mt-1 text-lg">Aperçu des opérations bancaires</p>
      </div>
      
      {/* Grille de statistiques (Passage du tableau dashboardCards) */}
      <AdminSummary cards={dashboardCards} />
      
      {/* Section Tableau */}
      <div className="bg-white rounded-[2rem] shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-6 border-b border-gray-50">
          <h2 className="text-xl font-bold text-slate-800">Transactions Récentes</h2>
        </div>
        <AdminTransactionsTable transactions={transactions} />
      </div>
    </div>
  );
}