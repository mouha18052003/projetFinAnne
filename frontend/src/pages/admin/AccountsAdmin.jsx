import React, { useEffect, useState } from 'react';
import { useApi } from '../../services/api';
import AdminSummary from '../../components/dashboard/AdminSummary';
import AdminAccountsTable from '../../components/dashboard/AdminAccountsTable';
import ModalNewAccount from '../../components/dashboard/modals/ModalNewAccount';
import { Plus, Search, Wallet, Landmark, PiggyBank } from 'lucide-react';

export default function AccountsAdmin() {
  const api = useApi();
  const [accounts, setAccounts] = useState([]);
  const [clients, setClients] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  // États formulaire
  const [clientId, setClientId] = useState('');
  const [initialBalance, setInitialBalance] = useState('');

  const loadData = async () => {
    try {
      const [accData, clientData] = await Promise.all([
        api.get('/admin/accounts'),
        api.get('/admin/clients'),
      ]);
      setAccounts(accData);
      setClients(clientData);
      if (clientData.length) setClientId(clientData[0]._id);
    } catch (err) { 
      console.error("Erreur de chargement:", err); 
    }
  };

  useEffect(() => { loadData(); }, []);

  const handleCreateAccount = async (e) => {
    e.preventDefault();
    try {
      const body = { clientId, initialBalance: parseFloat(initialBalance) || 0 };
      await api.post('/admin/accounts', body);
      setIsModalOpen(false);
      setInitialBalance('');
      loadData();
    } catch (err) { alert(err.message); }
  };

  // Calcul des statistiques avec gestion du débordement
  const totalBalance = accounts.reduce((s, a) => s + (a.balance || 0), 0);
  const formattedBalance = `${totalBalance.toLocaleString('fr-FR', { minimumFractionDigits: 0, maximumFractionDigits: 0 })} €`;
  const accountStats = [
    { 
      label: "Total Accounts", 
      value: accounts.length, 
      icon: <Wallet size={24}/>, 
      color: "bg-blue-500", 
      textColor: "text-blue-600"
    },
    { 
      label: "Active Accounts", 
      value: accounts.filter(a => a.status?.toUpperCase() === 'ACTIVE').length, 
      icon: <Landmark size={24}/>, 
      color: "bg-green-500",
      textColor: "text-green-600"
    },
    { 
      label: "Total Balance", 
      value: formattedBalance, 
      icon: <PiggyBank size={24}/>, 
      color: "bg-purple-500",
      textColor: "text-purple-600",
      // On ajoute une classe dynamique : si le texte est long (> 10 car.), on diminue la taille
      valueClass: formattedBalance.length > 10 ? "text-2xl" : "text-4xl"
    }
  ];

  const filteredAccounts = accounts.filter(a => 
    a.accountNumber?.includes(searchTerm) || 
    a.clientId?.fullName?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="p-8 bg-slate-50 min-h-screen space-y-8">
      {/* 1. Header */}
      <div className="flex flex-col md:flex-row justify-between items-start gap-4">
        <div>
          <h1 className="text-4xl font-extrabold text-slate-900 tracking-tight">Accounts</h1>
          <p className="text-slate-500 text-lg mt-1">View and manage customer bank accounts</p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)} 
          className="flex items-center gap-2 bg-blue-600 text-white px-6 py-3.5 rounded-xl font-bold shadow-lg shadow-blue-200 hover:bg-blue-700 hover:-translate-y-0.5 transition-all active:scale-95"
        >
          <Plus size={20} /> <span>Nouveau Compte</span>
        </button>
      </div>

      {/* 2. Cartes de Stats - Utilisation de flex-wrap ou grid responsive */}
      <div className="w-full">
        <AdminSummary cards={accountStats} />
      </div>

      {/* 3. Barre de recherche */}
      <div className="relative group">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-500 transition-colors" size={20} />
        <input 
          type="text" 
          placeholder="Search by account number or customer name..."
          className="w-full pl-12 pr-4 py-4 bg-white border-none rounded-2xl shadow-sm outline-none focus:ring-2 focus:ring-blue-500 transition-all text-slate-700"
          value={searchTerm} 
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      {/* 4. Tableau des comptes */}
      <div className="overflow-x-auto rounded-2xl shadow-sm border border-slate-100">
        <AdminAccountsTable accounts={filteredAccounts} />
      </div>

      {/* 5. Modal */}
      <ModalNewAccount 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleCreateAccount} 
        clients={clients}
        clientId={clientId} 
        setClientId={setClientId}
        balance={initialBalance} 
        setBalance={setInitialBalance}
      />
    </div>
  );
}