import React, { useEffect, useState } from 'react';
import { useApi } from '../../services/api';
import AdminSummary from '../../components/dashboard/AdminSummary';
import AdminTransactionTable from '../../components/dashboard/AdminTransactionTable';
import ModalNewTransaction from '../../components/dashboard/modals/ModalNewTransaction';
import { Plus, Search, ArrowLeftRight, Landmark, ChevronDown, Check } from 'lucide-react';

export default function AgentTransactions() {
  const api = useApi();
  const [transactions, setTransactions] = useState([]);
  const [accounts, setAccounts] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedType, setSelectedType] = useState('Tous les Types');
  const [searchTerm, setSearchTerm] = useState("");
  const [showTypeDropdown, setShowTypeDropdown] = useState(false);

  const [formData, setFormData] = useState({ 
    type: 'Transfert', fromAccountId: '', toAccountId: '', amount: '' 
  });

  const fetchData = async () => {
    try {
      // L'agent appelle maintenant les routes globales autorisées
      const [trans, accs] = await Promise.all([
        api.get('/accounts/transactions'), 
        api.get('/accounts') 
      ]);
      setTransactions(trans);
      setAccounts(accs);
    } catch (err) { console.error(err); }
  };

  useEffect(() => { fetchData(); }, []);

  const handleCreateTransaction = async (e) => {
    e.preventDefault();
    let endpoint = formData.type === 'Dépôt' ? '/accounts/deposit' : 
                   formData.type === 'Retrait' ? '/accounts/withdraw' : '/accounts/transfer';
    
    const payload = {
      amount: Number(formData.amount),
      ...(formData.type === 'Transfert' ? { fromAccountId: formData.fromAccountId, toAccountId: formData.toAccountId } :
         formData.type === 'Dépôt' ? { accountId: formData.toAccountId } : { accountId: formData.fromAccountId })
    };

    try {
      await api.post(endpoint, payload);
      setIsModalOpen(false);
      setFormData({ type: 'Transfert', fromAccountId: '', toAccountId: '', amount: '' });
      fetchData();
    } catch (err) {
      alert(err.response?.data?.message || "Erreur transaction");
    }
  };

  // Filtrage global (Banque complète)
  const filteredTransactions = transactions.filter(t => {
    const matchesSearch = 
      t.accountNumber?.includes(searchTerm) || 
      t.clientId?.fullName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      t.type?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = selectedType === 'Tous les Types' || t.type === selectedType;
    return matchesSearch && matchesType;
  });

  return (
    <div className="p-8 bg-slate-50 min-h-screen space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-4xl font-extrabold text-slate-900 tracking-tight">Guichet Transactions</h1>
          <p className="text-slate-500 text-lg">Opérations sur tous les comptes de la banque</p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="bg-[#2563eb] text-white px-8 py-4 rounded-2xl font-bold shadow-xl hover:bg-blue-700 transition-all flex items-center gap-2"
        >
          <Plus size={22} /> Nouvelle Opération
        </button>
      </div>

      <AdminSummary cards={[
        { label: "Transactions (Global)", value: transactions.length, icon: <ArrowLeftRight />, color: "bg-blue-600", textColor: "text-blue-600" },
        { label: "Flux Total", value: `${transactions.reduce((s, t) => s + (t.amount || 0), 0).toLocaleString()} €`, icon: <Landmark />, color: "bg-emerald-600", textColor: "text-emerald-600" }
      ]} />

      <div className="flex gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
          <input 
            type="text" 
            placeholder="Rechercher un compte, un client ou une référence..."
            className="w-full pl-12 pr-4 py-4 bg-white border border-slate-200 rounded-2xl shadow-sm outline-none focus:ring-2 focus:ring-blue-500"
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        {/* Menu Type identique à l'admin ici... */}
      </div>

      <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
        <AdminTransactionTable transactions={filteredTransactions} />
      </div>

      <ModalNewTransaction 
        isOpen={isModalOpen} onClose={() => setIsModalOpen(false)}
        onSubmit={handleCreateTransaction} formData={formData}
        setFormData={setFormData} accounts={accounts}
      />
    </div>
  );
}