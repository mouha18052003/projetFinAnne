// src/components/dashboard/AdminTransactionTable.jsx
import React from 'react';

export default function AdminTransactionTable({ transactions }) {
  return (
    <div className="bg-white rounded-[2rem] shadow-sm border border-slate-100 overflow-hidden">
      <table className="w-full text-left border-collapse">
        <thead className="bg-slate-50 border-b border-slate-100">
          <tr className="text-slate-500 font-semibold text-sm">
            <th className="px-6 py-4">ID</th>
            <th className="px-6 py-4">Type</th>
            <th className="px-6 py-4">Montant</th>
            <th className="px-6 py-4">De</th>
            <th className="px-6 py-4">Vers</th>
            <th className="px-6 py-4">Créée par</th>
            <th className="px-6 py-4">Date</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-50">
          {transactions.map((t) => (
            <tr key={t._id} className="hover:bg-slate-50/50 transition-colors text-sm">
              <td className="px-6 py-4 font-mono text-xs text-blue-600">
                T{t._id.slice(-5).toUpperCase()}
              </td>
              <td className="px-6 py-4">
                <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                  t.type === 'Transfert' ? 'bg-blue-100 text-blue-700' : 'bg-orange-100 text-orange-700'
                }`}>
                  {t.type}
                </span>
              </td>
              <td className="px-6 py-4 font-bold text-slate-900">
                {t.amount.toLocaleString('fr-FR', { minimumFractionDigits: 2 })} €
              </td>
              <td className="px-6 py-4 text-slate-600 font-medium">
                {t.fromAccountId?.accountNumber || 'Système'}
              </td>
              <td className="px-6 py-4 text-slate-600 font-medium">
                {t.toAccountId?.accountNumber || '-'}
              </td>
              <td className="px-6 py-4 text-slate-500">
                {t.createdBy?.email || 'N/A'}
              </td>
              <td className="px-6 py-4 text-slate-400">
                {new Date(t.createdAt).toLocaleString('fr-FR')}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}