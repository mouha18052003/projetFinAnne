const AuditSummaryCard = ({ label, value, icon, bgColor }) => (
  <div className="bg-white p-8 rounded-[2rem] border border-slate-100 shadow-sm flex-1">
    <div className={`w-12 h-12 ${bgColor} rounded-2xl flex items-center justify-center text-white mb-4 shadow-lg`}>
      {icon}
    </div>
    <p className="text-slate-400 text-xs font-bold tracking-widest uppercase mb-2">{label}</p>
    <h3 className="text-4xl font-black text-slate-900">{value}</h3>
  </div>
);

export default AuditSummaryCard;