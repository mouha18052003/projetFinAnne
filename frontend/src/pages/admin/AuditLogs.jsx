import React, { useEffect, useState } from 'react';
import { useApi } from '../../services/api';
import { Search, TrendingUp, Activity } from 'lucide-react';
// Vérifiez bien que le nom du fichier est AuditSummaryCard.jsx (avec un 't')
import AuditSummaryCard from '../../components/dashboard/AudiSummaryCard'; 
import AuditTable from '../../components/dashboard/AdminAuditTable';

export default function AuditLogs() {
  const api = useApi();
  const [logs, setLogs] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [error, setError] = useState(null);

  useEffect(() => {
    (async () => {
      try {
        const data = await api.get('/admin/audit-logs');
        setLogs(data);
      } catch (err) {
        setError(err.message);
      }
    })();
  }, []);

  const filteredLogs = logs.filter(log => {
    const search = searchTerm.toLowerCase();
    return (
      log.action?.toLowerCase().includes(search) ||
      log.userId?.email?.toLowerCase().includes(search) ||
      log.entityType?.toLowerCase().includes(search)
    );
  });

  const totalAmount = logs.reduce((sum, log) => sum + (log.details?.amount || 0), 0);

  return (
    <div className="p-8 bg-slate-50 min-h-screen">
      {/* Header Section */}
      <div className="mb-10">
        <h1 className="text-4xl font-black text-slate-900 mb-2">Rapports & Audit</h1>
        <p className="text-slate-500 font-medium text-lg">Analyse des performances et traçabilité complète du système</p>
      </div>

      {/* Summary Cards Section */}
      <div className="flex flex-col md:flex-row gap-6 mb-12">
        <AuditSummaryCard 
          label="Volume Total des Transactions" 
          value={`$${totalAmount.toLocaleString()}`} 
          icon={<TrendingUp size={24} />} 
          bgColor="bg-blue-600"
        />
        <AuditSummaryCard 
          label="Total Actions Auditées" 
          value={logs.length} 
          icon={<Activity size={24} />} 
          bgColor="bg-purple-600"
        />
      </div>

      {/* Main Content Card */}
      <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm p-8">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">Logs d'audit</h2>
            <p className="text-slate-400 text-sm font-medium">Historique détaillé des actions avec données restructurées</p>
          </div>

          <div className="w-full md:w-auto">
            {/* Barre de Recherche Corrigée */}
            <div className="relative group">
              <div className="absolute inset-y-0 left-0 pl-5 flex items-center pointer-events-none">
                <Search 
                  className="text-slate-400 group-focus-within:text-blue-500 transition-colors" 
                  size={20} 
                  strokeWidth={2} 
                />
              </div>
              <input 
                type="text" 
                placeholder="Rechercher une action..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="block w-full md:w-96 pl-14 pr-6 py-4 bg-[#F1F3F9] border-2 border-transparent rounded-[1.2rem] outline-none focus:bg-white focus:border-blue-500/20 focus:ring-4 focus:ring-blue-500/5 transition-all text-slate-600 font-semibold placeholder:text-slate-400"
              />
            </div>
          </div>
        </div>

        {error && <p className="text-red-600 font-bold mb-4">Erreur: {error}</p>}
        
        <AuditTable logs={filteredLogs} />
      </div>
    </div>
  );
}