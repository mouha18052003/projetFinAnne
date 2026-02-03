import React, { useEffect, useState } from 'react';
import { useApi } from '../../services/api';
import AdminSummary from '../../components/dashboard/AdminSummary';
import AdminAccountsTable from '../../components/dashboard/AdminAccountsTable';
import ModalNewAccount from '../../components/dashboard/modals/ModalNewAccount';
import { Plus, Search, Wallet, Landmark, PiggyBank } from 'lucide-react';

export default function AgentAccounts() {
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
    // 1. Charger les clients de l'agent (pour le menu déroulant)
    const clientData = await api.get('/clients'); 
    setClients(clientData);
    
    // Initialiser le premier client par défaut
    if (clientData && clientData.length > 0) {
      setClientId(clientData[0]._id);
    }

    // 2. Charger les comptes (Appel à getMyAccounts côté backend)
    // Utilisez la route standard /accounts que vous avez configurée
    const accData = await api.get('/accounts'); 
    setAccounts(accData);

  } catch (err) { 
    console.error("Erreur de chargement :", err.message);
    // Optionnel : initialiser à vide en cas d'erreur pour éviter les bugs d'affichage
    setAccounts([]);
  }
};

  useEffect(() => { loadData(); }, []);

  const handleCreateAccount = async (e) => {
    e.preventDefault();
    try {
      const body = { clientId, initialBalance: parseFloat(initialBalance) || 0 };
      await api.post('/accounts', body);
      setIsModalOpen(false);
      setInitialBalance('');
      loadData();
    } catch (err) { 
      alert("Erreur lors de la création : " + err.message); 
    }
  };

  // Calcul des statistiques du portefeuille de l'agent
  const totalBalance = accounts.reduce((s, a) => s + (a.balance || 0), 0);
  const formattedBalance = `${totalBalance.toLocaleString('fr-FR')} €`;
  
  const accountStats = [
    { 
      label: "Mes Comptes", 
      value: accounts.length, 
      icon: <Wallet size={24}/>, 
      color: "bg-blue-500", 
      textColor: "text-blue-600"
    },
    { 
      label: "Comptes Actifs", 
      value: accounts.filter(a => a.status?.toUpperCase() === 'ACTIVE').length, 
      icon: <Landmark size={24}/>, 
      color: "bg-green-500",
      textColor: "text-green-600"
    },
    { 
      label: "Volume Géré", 
      value: formattedBalance, 
      icon: <PiggyBank size={24}/>, 
      color: "bg-purple-500",
      textColor: "text-purple-600",
      valueClass: formattedBalance.length > 10 ? "text-2xl" : "text-4xl"
    }
  ];

  const filteredAccounts = accounts.filter(a => 
    a.accountNumber?.includes(searchTerm) || 
    a.clientId?.fullName?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="p-8 bg-slate-50 min-h-screen space-y-8">
      {/* 1. Header identique à l'admin */}
      <div className="flex flex-col md:flex-row justify-between items-start gap-4">
        <div>
          <h1 className="text-4xl font-extrabold text-slate-900 tracking-tight">Comptes</h1>
          <p className="text-slate-500 text-lg mt-1">Gérer les comptes bancaires de vos clients</p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)} 
          className="flex items-center gap-2 bg-[#2563eb] text-white px-6 py-3.5 rounded-xl font-bold shadow-lg shadow-blue-200 hover:bg-blue-700 hover:-translate-y-0.5 transition-all active:scale-95"
        >
          <Plus size={20} /> <span>Nouveau Compte</span>
        </button>
      </div>

      {/* 2. Stats de l'agent */}
      <div className="w-full">
        <AdminSummary cards={accountStats} />
      </div>

      {/* 3. Recherche */}
      <div className="relative group">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-500 transition-colors" size={20} />
        <input 
          type="text" 
          placeholder="Rechercher par numéro ou nom client..."
          className="w-full pl-12 pr-4 py-4 bg-white border border-slate-200 rounded-2xl shadow-sm outline-none focus:ring-2 focus:ring-blue-500 transition-all text-slate-600"
          value={searchTerm} 
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      {/* 4. Tableau */}
      <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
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