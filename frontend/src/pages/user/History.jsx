import React, { useEffect, useState } from 'react';
import { useApi } from '../../services/api';
import { History as HistoryIcon, ArrowUpRight, ArrowDownLeft, RefreshCcw, Search } from 'lucide-react';

export default function History() {
  const api = useApi();
  const [transactions, setTransactions] = useState([]);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");

  const fetchMyHistory = async () => {
    try {
      const data = await api.get('/accounts/transactions/me'); 
      setTransactions(data || []);
    } catch (err) {
      setError("Impossible de charger votre historique personnel.");
    }
  };

  useEffect(() => { fetchMyHistory(); }, []);

  const filteredTransactions = transactions.filter(t => 
    t.fromAccountId?.accountNumber?.includes(searchTerm) || 
    t.toAccountId?.accountNumber?.includes(searchTerm) ||
    t.type?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="p-8 bg-slate-50 min-h-screen space-y-8">
      <div>
        <h1 className="text-4xl font-extrabold text-slate-900 tracking-tight flex items-center gap-3">
          <HistoryIcon size={36} className="text-blue-600" /> Mon Historique
        </h1>
        <p className="text-slate-500 text-lg mt-1">Liste de toutes les opérations que vous avez traitées.</p>
      </div>

      <div className="relative group">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-500 transition-colors" size={20} />
        <input 
          type="text" 
          placeholder="Filtrer par numéro de compte ou type (DEPOSIT, WITHDRAW...)"
          className="w-full pl-12 pr-4 py-4 bg-white border-none rounded-2xl shadow-sm outline-none focus:ring-2 focus:ring-blue-500 transition-all text-slate-700"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      {error && (
        <div className="bg-red-50 text-red-600 p-4 rounded-2xl border border-red-100 font-medium">
          {error}
        </div>
      )}

      <div className="bg-white rounded-[2.5rem] shadow-sm border border-slate-100 overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50/50 border-b border-slate-100">
              <th className="px-6 py-5 text-sm font-bold text-slate-500 uppercase tracking-wider">Type</th>
              <th className="px-6 py-5 text-sm font-bold text-slate-500 uppercase tracking-wider">Montant</th>
              <th className="px-6 py-5 text-sm font-bold text-slate-500 uppercase tracking-wider">Détails Comptes</th>
              <th className="px-6 py-5 text-sm font-bold text-slate-500 uppercase tracking-wider">Date & Heure</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {filteredTransactions.map((t) => (
              <tr key={t._id} className="hover:bg-slate-50/50 transition-colors group">
                <td className="px-6 py-5">
                  {/* Mise à jour des conditions pour correspondre au format 'DEPOSIT', etc. */}
                  <span className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-bold uppercase tracking-wide
                    ${(t.type === 'DEPOSIT' || t.type === 'Dépôt') ? 'bg-green-100 text-green-700' : 
                      (t.type === 'WITHDRAW' || t.type === 'Retrait') ? 'bg-orange-100 text-orange-700' : 
                      'bg-blue-100 text-blue-700'}`}>
                    {(t.type === 'DEPOSIT' || t.type === 'Dépôt') ? <ArrowDownLeft size={14} /> : 
                     (t.type === 'WITHDRAW' || t.type === 'Retrait') ? <ArrowUpRight size={14} /> : 
                     <RefreshCcw size={14} />}
                    {t.type}
                  </span>
                </td>
                <td className="px-6 py-5 font-bold text-lg text-slate-900">
                  {t.amount?.toLocaleString('fr-FR')} €
                </td>
                <td className="px-6 py-5">
                  <div className="flex flex-col gap-1">
                    {/* Pour les dépôts, l'argent va VERS un compte, donc on affiche toAccountId */}
                    {(t.type === 'DEPOSIT' || t.type === 'Dépôt') ? (
                       <span className="text-sm text-slate-600 flex items-center gap-1">
                         <span className="font-semibold text-slate-400">VERS:</span> {t.fromAccountId?.accountNumber || t.toAccountId?.accountNumber}
                       </span>
                    ) : (
                      <>
                        {t.fromAccountId && (
                          <span className="text-sm text-slate-600 flex items-center gap-1">
                            <span className="font-semibold text-slate-400">DE:</span> {t.fromAccountId.accountNumber}
                          </span>
                        )}
                        {t.toAccountId && (
                          <span className="text-sm text-slate-600 flex items-center gap-1">
                            <span className="font-semibold text-slate-400">VERS:</span> {t.toAccountId.accountNumber}
                          </span>
                        )}
                      </>
                    )}
                  </div>
                </td>
                <td className="px-6 py-5 text-slate-500 font-medium">
                  {new Date(t.createdAt).toLocaleDateString('fr-FR', {
                    day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit'
                  })}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {filteredTransactions.length === 0 && (
          <div className="p-20 text-center">
            <p className="text-slate-400 font-medium text-lg">Aucune transaction trouvée.</p>
          </div>
        )}
      </div>
    </div>
  );
}