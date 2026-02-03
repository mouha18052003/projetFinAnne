import React from 'react';

const AdminAccountsTable = ({ accounts }) => {
  return (
    <div className="bg-white rounded-[2rem] shadow-sm border border-gray-100 overflow-hidden">
      <table className="w-full text-left">
        <thead className="bg-slate-50 border-b border-gray-50 text-gray-400 font-semibold">
          <tr>
            <th className="px-8 py-5">Account ID</th>
            <th className="px-8 py-5">Account Number</th>
            <th className="px-8 py-5">Customer</th>
            <th className="px-8 py-5">Balance</th>
            <th className="px-8 py-5">Status</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-50">
          {accounts.map((acc, index) => {
            // ✅ On normalise le statut pour éviter les problèmes de majuscules
            const statusLower = acc.status?.toLowerCase();
            
            return (
              <tr key={acc._id} className="hover:bg-slate-50 transition-colors">
                <td className="px-8 py-6 font-medium text-slate-700">A00{index + 1}</td>
                <td className="px-8 py-6 text-slate-600 font-mono text-sm tracking-wider">
                  {acc.accountNumber}
                </td>
                <td className="px-8 py-6 font-bold text-slate-800">
                  {/* ✅ Affiche le nom grâce au .populate() du backend */}
                  {acc.clientId?.fullName || "Non assigné"}
                </td>
                <td className="px-8 py-6 font-bold text-slate-900">
                  {/* Remplacement du $ par EUR si nécessaire */}
                  {acc.balance?.toLocaleString('fr-FR', { minimumFractionDigits: 2 })} €
                </td>
                <td className="px-8 py-6">
                  <span className={`px-4 py-1.5 rounded-full text-xs font-bold uppercase ${
                    statusLower === 'active' 
                      ? 'bg-green-100 text-green-600' 
                      : 'bg-red-100 text-red-600'
                  }`}>
                    {acc.status || 'INCONNU'}
                  </span>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};

export default AdminAccountsTable;