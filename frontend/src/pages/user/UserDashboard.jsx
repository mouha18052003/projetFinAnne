import React, { useEffect, useState } from 'react';
import { useApi } from '../../services/api';
import AdminSummary from '../../components/dashboard/AdminSummary';
import AgentTransactionsTable from '../../components/dashboard/AgentTransactionsTable';
import { Users, Repeat, CheckCircle, TrendingUp } from 'lucide-react';

export default function AgentDashboard() {
  const api = useApi();
  const [stats, setStats] = useState({ transactions: 0, totalVolume: 0 });
  const [myTransactions, setMyTransactions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAgentData = async () => {
      try {
        setLoading(true);
        // On récupère tes transactions via ton contrôleur
        const txs = await api.get('/transactions');
        
        setMyTransactions(txs || []);
        
        setStats({
          transactions: txs.length,
          totalVolume: txs.reduce((sum, t) => sum + (t.amount || 0), 0),
        });
      } catch (err) {
        console.error("Erreur Agent Data:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchAgentData();
  }, []); // [] pour éviter la boucle infinie

  const agentCards = [
    {
      label: "Mes Opérations",
      value: stats.transactions,
      icon: <Repeat size={24} />,
      color: "bg-blue-500",
      textColor: "text-blue-600"
    },
    {
      label: "Volume Traité",
      value: `${stats.totalVolume.toLocaleString()} €`,
      icon: <CheckCircle size={24} />,
      color: "bg-emerald-500",
      textColor: "text-emerald-600"
    },
    {
      label: "Clients Servis",
      value: new Set(myTransactions.map(t => t.fromAccountId?._id)).size,
      icon: <Users size={24} />,
      color: "bg-purple-500",
      textColor: "text-purple-600"
    },
    {
      label: "Statut Session",
      value: "Actif",
      icon: <TrendingUp size={24} />,
      color: "bg-orange-500",
      textColor: "text-orange-600"
    }
  ];

  if (loading) return <div className="p-8 animate-pulse font-black text-slate-400">CHARGEMENT...</div>;

  return (
    <div className="p-8 space-y-10 bg-slate-50 min-h-screen">
      <div>
        <h1 className="text-4xl font-black text-slate-900 uppercase tracking-tighter">Espace Agent</h1>
        <p className="text-slate-500 font-medium text-lg">Aperçu de vos performances guichet</p>
      </div>

      <AdminSummary cards={agentCards} />

      {/* Intégration du composant Table que nous venons de créer */}
      <AgentTransactionsTable transactions={myTransactions.slice(0, 5)} />
    </div>
  );
}