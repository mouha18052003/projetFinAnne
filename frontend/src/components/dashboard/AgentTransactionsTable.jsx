import React from 'react';

export default function AgentTransactionsTable({ transactions }) {
  return (
    <div className="bg-white rounded-[2rem] shadow-sm border border-slate-100 overflow-hidden">
      <div className="p-8 border-b border-slate-50 flex justify-between items-center">
        <h2 className="text-xl font-bold text-slate-800">Mes Transactions Récentes</h2>
        <button className="text-blue-600 font-bold text-sm hover:underline uppercase tracking-tight">
          Voir tout
        </button>
      </div>

      <div className="p-8 pt-0 overflow-x-auto">
        <table className="w-full text-left border-separate border-spacing-y-4">
          <thead>
            <tr className="text-slate-400 text-xs font-bold tracking-widest uppercase">
              <th className="px-6 py-2">Transaction ID</th>
              <th className="px-6 py-2">Type</th>
              <th className="px-6 py-2">Montant</th>
              <th className="px-6 py-2">Date</th>
              <th className="px-6 py-2">Statut</th>
            </tr>
          </thead>
          <tbody>
            {transactions.map((tx) => (
              <tr key={tx._id} className="group hover:bg-slate-50/50 transition-colors">
                <td className="px-6 py-6 bg-slate-50/30 border-y border-l border-slate-50 rounded-l-[1.5rem] font-bold text-slate-700">
                  {tx._id?.substring(0, 8).toUpperCase()}
                </td>
                <td className="px-6 py-6 bg-slate-50/30 border-y border-slate-50">
                  <span className={`px-4 py-2 rounded-xl font-black text-[10px] uppercase shadow-sm border ${
                    tx.type === 'deposit' ? 'bg-white text-emerald-600 border-emerald-100' : 
                    tx.type === 'withdraw' ? 'bg-white text-orange-600 border-orange-100' :
                    'bg-white text-blue-600 border-blue-100'
                  }`}>
                    {tx.type}
                  </span>
                </td>
                <td className="px-6 py-6 bg-slate-50/30 border-y border-slate-50 font-black text-slate-900">
                  {tx.amount.toLocaleString()} €
                </td>
                <td className="px-6 py-6 bg-slate-50/30 border-y border-slate-50 text-slate-500 font-medium">
                  {new Date(tx.createdAt).toLocaleDateString('fr-FR', {
                    day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit'
                  })}
                </td>
                <td className="px-6 py-6 bg-slate-50/30 border-y border-r border-slate-50 rounded-r-[1.5rem]">
                  <span className="flex items-center gap-2 text-emerald-600 font-bold">
                    <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                    {tx.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {transactions.length === 0 && (
          <div className="py-20 text-center text-slate-400 italic font-medium">
            Aucune opération enregistrée pour le moment.
          </div>
        )}
      </div>
    </div>
  );
}