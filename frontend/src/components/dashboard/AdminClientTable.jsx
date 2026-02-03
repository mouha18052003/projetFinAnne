import React from 'react';

const AdminClientTable = ({ clients }) => {
  return (
    <div className="bg-white rounded-[2rem] shadow-sm border border-gray-100 overflow-hidden">
      <table className="w-full text-left">
        <thead className="bg-slate-50 border-b border-gray-50 text-gray-400 font-semibold">
          <tr>
            <th className="px-8 py-5">ID Client</th>
            <th className="px-8 py-5">Nom</th>
            <th className="px-8 py-5">Email</th>
            <th className="px-8 py-5">Téléphone</th>
            <th className="px-8 py-5">Statut</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-50">
          {clients.map((client, index) => (
            <tr key={client._id} className="hover:bg-slate-50 transition-colors">
              <td className="px-8 py-6 font-medium text-slate-700">C00{index + 1}</td>
              <td className="px-8 py-6 flex items-center gap-3 font-bold text-slate-800">
                {/* Utilisation de fullName au lieu de name + Sécurité ?. */}
                <div className="w-10 h-10 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center uppercase">
                  {client.fullName?.charAt(0) || '?'}
                </div>
                {client.fullName}
              </td>
              <td className="px-8 py-6 text-slate-500">{client.email}</td>
              <td className="px-8 py-6 text-slate-500">{client.phone || '-'}</td>
              <td className="px-8 py-6">
                <span className="bg-green-100 text-green-600 px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider">
                  Actif
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default AdminClientTable;