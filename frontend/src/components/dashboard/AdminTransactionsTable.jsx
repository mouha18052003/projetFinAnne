import React from 'react';

const AdminTransactionsTable = ({ transactions }) => {
  return (
    <div className="p-8 pt-4 overflow-x-auto">
      <table className="w-full text-left border-separate border-spacing-y-3">
        <thead>
          <tr className="text-slate-400 text-xs font-black uppercase tracking-widest">
            <th className="px-6 py-2">Transaction ID</th>
            <th className="px-6 py-2">Type</th>
            <th className="px-6 py-2">Amount</th>
            <th className="px-6 py-2">Date</th>
            <th className="px-6 py-2">Status</th>
            <th className="px-6 py-2">Executed By</th>
          </tr>
        </thead>
        <tbody>
          {transactions.map(tx => (
            <tr key={tx._id} className="group hover:bg-slate-50/50 transition-colors">
              <td className="px-6 py-5 bg-slate-50/50 border-y border-l border-slate-100 rounded-l-2xl font-bold text-slate-700">
                {tx._id?.substring(0, 5).toUpperCase()}
              </td>
              <td className="px-6 py-5 bg-slate-50/50 border-y border-slate-100">
                <span className={`px-3 py-1.5 rounded-xl text-[10px] font-black uppercase ${
                  tx.type === 'transfer' ? 'bg-blue-100 text-blue-600' : 
                  tx.type === 'deposit' ? 'bg-emerald-100 text-emerald-600' : 'bg-orange-100 text-orange-600'
                }`}>
                  {tx.type}
                </span>
              </td>
              <td className="px-6 py-5 bg-slate-50/50 border-y border-slate-100 font-black text-slate-900">
                ${Number(tx.amount).toLocaleString()}
              </td>
              <td className="px-6 py-5 bg-slate-50/50 border-y border-slate-100 text-slate-500 font-medium text-sm">
                {/* Correction du Invalid Date */}
                {tx.createdAt ? new Date(tx.createdAt).toLocaleDateString('en-US', {
                   month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit'
                }) : "No Date"}
              </td>
              <td className="px-6 py-5 bg-slate-50/50 border-y border-slate-100 font-bold text-emerald-600">
                <span className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                  {tx.status || 'completed'}
                </span>
              </td>
              <td className="px-6 py-5 bg-slate-50/50 border-y border-r border-slate-100 rounded-r-2xl text-slate-400 text-sm font-medium">
                {tx.createdBy?.email || "agent@bank.com"}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {transactions.length === 0 && (
        <div className="py-20 text-center text-slate-400 font-bold italic uppercase tracking-widest">
          Aucune transaction enregistrée
        </div>
      )}
    </div>
  );
};

export default AdminTransactionsTable;