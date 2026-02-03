import React from 'react';
import { X } from 'lucide-react';

const ModalNewAccount = ({ isOpen, onClose, onSubmit, clients, clientId, setClientId, balance, setBalance }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white w-full max-w-md rounded-[2.5rem] shadow-2xl p-10">
        <div className="flex justify-between items-center mb-8">
          <h2 className="text-2xl font-extrabold text-slate-900">Nouveau Compte</h2>
          <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-full"><X size={20} /></button>
        </div>

        <form onSubmit={onSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-2">Sélectionner Client</label>
            <select 
              className="w-full p-4 rounded-2xl bg-slate-50 border-none outline-none focus:ring-2 focus:ring-blue-500"
              value={clientId}
              onChange={(e) => setClientId(e.target.value)}
            >
              {clients.map(c => (
                <option key={c._id} value={c._id}>{c.fullName}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-2">Solde Initial ($)</label>
            <input 
              type="number"
              className="w-full p-4 rounded-2xl bg-slate-50 border-none outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="0.00"
              value={balance}
              onChange={(e) => setBalance(e.target.value)}
            />
          </div>
          <button type="submit" className="w-full py-4 rounded-2xl bg-blue-600 text-white font-bold shadow-xl shadow-blue-100">
            Créer le compte
          </button>
        </form>
      </div>
    </div>
  );
};

export default ModalNewAccount;