import React, { useEffect, useState } from 'react';
import { useApi } from '../../services/api';
import AdminSummary from '../../components/dashboard/AdminSummary';
import AdminTransactionTable from '../../components/dashboard/AdminTransactionTable';
import ModalNewTransaction from '../../components/dashboard/modals/ModalNewTransaction';
import { Plus, Search, ArrowLeftRight, Landmark, ChevronDown, Check } from 'lucide-react';

export default function TransactionsAdmin() {
  const api = useApi();
  const [transactions, setTransactions] = useState([]);
  const [accounts, setAccounts] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [showTypeDropdown, setShowTypeDropdown] = useState(false);
  const [selectedType, setSelectedType] = useState('Tous les Types');
  const [searchTerm, setSearchTerm] = useState('');

  const [formData, setFormData] = useState({ type: 'Transfert', fromAccountId: '', toAccountId: '', amount: '' });

  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    try {
      const [transRes, accsRes] = await Promise.all([
        api.get('/admin/transactions'), 
        api.get('/admin/accounts')
      ]);
      
      // EXTRACTION DES DONNÉES : On s'assure d'avoir des tableaux
      const actualTrans = Array.isArray(transRes) ? transRes : (transRes.transactions || []);
      const actualAccs = Array.isArray(accsRes) ? accsRes : (accsRes.accounts || []);

      setTransactions(actualTrans);
      setAccounts(actualAccs);
    } catch (err) {
      console.error("Erreur fetchData:", err);
      setTransactions([]);
    }
  };

  // LOGIQUE DE FILTRAGE
  const filteredTransactions = transactions.filter(t => {
    const matchesType = selectedType === 'Tous les Types' || t.type === selectedType;
    const matchesSearch = t._id.toLowerCase().includes(searchTerm.toLowerCase()) || 
                         t.fromAccountId?.accountNumber?.includes(searchTerm);
    return matchesType && matchesSearch;
  });

  const handleCreateTransaction = async (e) => {
    e.preventDefault();
    const payload = {
      type: formData.type,
      amount: Number(formData.amount)
    };

    if (formData.type === 'Transfert') {
      payload.fromAccountId = formData.fromAccountId;
      payload.toAccountId = formData.toAccountId;
    } else if (formData.type === 'Dépôt') {
      payload.accountId = formData.toAccountId; 
    } else if (formData.type === 'Retrait') {
      payload.accountId = formData.fromAccountId;
    }

    try {
      await api.post('/admin/do-transaction', payload);
      setIsModalOpen(false);
      setFormData({ type: 'Transfert', fromAccountId: '', toAccountId: '', amount: '' });
      fetchData();
    } catch (err) {
      alert("Erreur : " + (err.response?.data?.message || "Échec"));
    }
  };

  // STATISTIQUES BASÉES SUR LES DONNÉES RÉELLES
  const transStats = [
    { 
      label: "Total Transactions", 
      value: transactions.length, // Affiche 15 si le tableau est bien chargé
      icon: <ArrowLeftRight />, 
      color: "bg-blue-600",
      textColor: "text-blue-600"
    },
    { 
      label: "Montant Total", 
      value: `${transactions.reduce((s, t) => s + (t.amount || 0), 0).toLocaleString('fr-FR')} €`, 
      icon: <Landmark />, 
      color: "bg-purple-600" ,
      textColor: "text-purple-600"
    }
  ];

  return (
    <div className="p-8 bg-slate-50 min-h-screen space-y-8">
      <div className="flex justify-between items-start">
        <h1 className="text-4xl font-extrabold text-slate-900">Transactions</h1>
        <button onClick={() => setIsModalOpen(true)} className="bg-blue-600 text-white px-6 py-4 rounded-2xl font-bold shadow-lg flex items-center gap-2">
          <Plus size={20} /> Nouvelle Transaction
        </button>
      </div>

      <AdminSummary cards={transStats} />

      <div className="flex gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
          <input 
            type="text" 
            placeholder="Rechercher par ID ou compte..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-12 pr-4 py-4 bg-white border border-slate-100 rounded-2xl shadow-sm outline-none"
          />
        </div>

        <div className="relative">
          <button 
            onClick={() => setShowTypeDropdown(!showTypeDropdown)}
            className="flex items-center gap-4 bg-white px-6 py-4 rounded-2xl shadow-sm border border-slate-100 font-semibold text-slate-700 hover:bg-slate-50 min-w-[180px]"
          >
            {selectedType} <ChevronDown size={18} className="text-slate-400" />
          </button>

          {showTypeDropdown && (
            <div className="absolute right-0 mt-2 w-56 bg-white border border-slate-100 rounded-2xl shadow-xl z-10 py-2">
              {['Tous les Types', 'Transfert', 'Dépôt', 'Retrait'].map((type) => (
                <button 
                  key={type}
                  onClick={() => { setSelectedType(type); setShowTypeDropdown(false); }}
                  className="w-full flex items-center justify-between px-6 py-3 text-left hover:bg-slate-50 font-medium text-slate-600"
                >
                  {type} {selectedType === type && <Check size={16} className="text-blue-600" />}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* On passe les transactions filtrées au tableau */}
      <AdminTransactionTable transactions={filteredTransactions} />

      <ModalNewTransaction 
        isOpen={isModalOpen} onClose={() => setIsModalOpen(false)}
        onSubmit={handleCreateTransaction} formData={formData}
        setFormData={setFormData} accounts={accounts}
      />
    </div>
  );
}