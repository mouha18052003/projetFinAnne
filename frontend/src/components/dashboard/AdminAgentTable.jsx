import React from 'react';

const AgentTable = ({ agents }) => {
  return (
    <div className="bg-white rounded-[2rem] shadow-md border border-gray-50 overflow-hidden">
      <table className="w-full text-left">
        <thead className="bg-slate-50 border-b border-gray-50 text-gray-500 font-bold">
          <tr>
            <th className="px-8 py-5">ID Agent</th>
            <th className="px-8 py-5">Nom</th>
            <th className="px-8 py-5">Email</th>
            <th className="px-8 py-5">Statut</th>
            <th className="px-8 py-5">Créé le</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-50">
          {agents.map((agent) => (
            <tr key={agent._id} className="hover:bg-slate-50 transition-colors">
              <td className="px-8 py-6 font-bold text-slate-700">A00{agent._id.slice(-1)}</td>
              <td className="px-8 py-6 flex items-center gap-3 font-bold text-slate-800">
                <div className="w-10 h-10 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center">
                  {agent.name.charAt(0)}
                </div>
                {agent.name}
              </td>
              <td className="px-8 py-6 text-gray-600">{agent.email}</td>
              <td className="px-8 py-6">
                <span className="bg-green-100 text-green-700 px-4 py-1.5 rounded-full text-sm font-bold">Actif</span>
              </td>
              <td className="px-8 py-6 text-gray-500">
                {new Date(agent.createdAt).toLocaleDateString()}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default AgentTable;