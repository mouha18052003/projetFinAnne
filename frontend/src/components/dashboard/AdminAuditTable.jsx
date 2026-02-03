const AuditTable = ({ logs }) => (
  <div className="overflow-x-auto">
    <table className="w-full text-left border-separate border-spacing-y-4">
      <thead>
        <tr className="text-slate-400 text-sm font-bold tracking-widest uppercase">
          <th className="px-6 py-2">Action</th>
          <th className="px-6 py-2">Utilisateur</th>
          <th className="px-6 py-2">Entité</th>
          <th className="px-6 py-2">Détails des données</th>
        </tr>
      </thead>
      <tbody>
        {logs.map((log) => (
          <tr key={log._id} className="group">
            <td className="px-6 py-6 bg-white border-y border-l border-slate-50 rounded-l-[1.5rem] shadow-sm">
              <span className="bg-slate-100 text-slate-900 px-4 py-2 rounded-xl font-black text-xs uppercase">
                {log.action}
              </span>
            </td>
            <td className="px-6 py-6 bg-white border-y border-slate-50 italic text-slate-500 font-medium">
              {log.userId?.email || 'system@bank.com'}
            </td>
            <td className="px-6 py-6 bg-white border-y border-slate-50 font-bold text-slate-900">
              {log.entityType}
            </td>
            <td className="px-6 py-6 bg-white border-y border-r border-slate-50 rounded-r-[1.5rem] shadow-sm">
              <div className="flex gap-2 flex-wrap">
                {log.details && Object.entries(log.details).map(([key, val]) => (
                  <span key={key} className="bg-blue-50 text-blue-700 px-3 py-1 rounded-lg text-[10px] font-black uppercase border border-blue-100">
                    {key}: {val}
                  </span>
                ))}
              </div>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);

export default AuditTable;