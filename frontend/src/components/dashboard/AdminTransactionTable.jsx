// src/components/dashboard/AdminTransactionTable.jsx
import React from 'react';
import { ExternalLink, ShieldCheck } from 'lucide-react';

export default function AdminTransactionTable({ transactions = [] }) {
  // Sécurité pour éviter le crash si transactions est undefined
  const data = Array.isArray(transactions) ? transactions : [];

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
            <th className="px-6 py-4">Date</th>
            <th className="px-6 py-4">Preuve Blockchain</th> {/* Nouvelle Colonne */}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-50">
          {data.length > 0 ? (
            data.map((t) => (
              <tr key={t._id} className="hover:bg-slate-50/50 transition-colors text-sm">
                <td className="px-6 py-4 font-mono text-xs text-blue-600">
                  T{t._id?.slice(-5).toUpperCase()}
                </td>
                <td className="px-6 py-4">
                  <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                    t.type === 'Transfert' ? 'bg-blue-100 text-blue-700' : 'bg-orange-100 text-orange-700'
                  }`}>
                    {t.type}
                  </span>
                </td>
                <td className="px-6 py-4 font-bold text-slate-900">
                  {t.amount?.toLocaleString('fr-FR', { minimumFractionDigits: 2 })} €
                </td>
                <td className="px-6 py-4 text-slate-600 font-medium">
                  {t.fromAccountId?.accountNumber || 'Système'}
                </td>
                <td className="px-6 py-4 text-slate-600 font-medium">
                  {t.toAccountId?.accountNumber || '-'}
                </td>
                <td className="px-6 py-4 text-slate-400">
                  {t.createdAt ? new Date(t.createdAt).toLocaleString('fr-FR') : '-'}
                </td>

                {/* CELLULE PREUVE BLOCKCHAIN */}
                <td className="px-6 py-4">
                  {t.blockchainHash ? (
                    <a 
                      href={`https://amoy.polygonscan.com/tx/${t.blockchainHash}`} 
                      target="_blank" 
                      rel="noopener noreferrer" 
                      className="flex items-center gap-2 bg-purple-50 text-purple-700 px-3 py-2 rounded-xl border border-purple-100 hover:bg-purple-100 transition-all w-fit font-bold text-[11px]"
                    >
                      <ShieldCheck size={14} />
                      Certifiée
                      <ExternalLink size={12} className="opacity-50" />
                    </a>
                  ) : (
                    <span className="text-slate-300 italic text-xs">Non notarisée</span>
                  )}
                </td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan="7" className="px-6 py-10 text-center text-slate-400 italic">
                Aucune transaction à afficher.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}