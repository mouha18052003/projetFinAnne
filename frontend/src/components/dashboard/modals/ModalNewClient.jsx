import React from 'react';
import { X } from 'lucide-react';

const ModalNewClient = ({ isOpen, onClose, onSubmit, formData, setFormData }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white w-full max-w-md rounded-[2.5rem] shadow-2xl p-10 animate-in fade-in zoom-in duration-200">
        <div className="flex justify-between items-center mb-8">
          <h2 className="text-2xl font-extrabold text-slate-900">Nouveau Client</h2>
          <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-full transition-colors">
            <X size={20} className="text-slate-400" />
          </button>
        </div>

        <form onSubmit={onSubmit} className="space-y-5">
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-2">Nom Complet</label>
            <input 
              required
              className="w-full p-4 rounded-2xl border-none bg-slate-50 focus:ring-2 focus:ring-blue-500 outline-none"
              placeholder="Ex: John Anderson"
              value={formData.fullName}
              onChange={e => setFormData({...formData, fullName: e.target.value})}
            />
          </div>
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-2">Email</label>
            <input 
              type="email" required
              className="w-full p-4 rounded-2xl border-none bg-slate-50 focus:ring-2 focus:ring-blue-500 outline-none"
              placeholder="john@example.com"
              value={formData.email}
              onChange={e => setFormData({...formData, email: e.target.value})}
            />
          </div>
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-2">Téléphone</label>
            <input 
              className="w-full p-4 rounded-2xl border-none bg-slate-50 focus:ring-2 focus:ring-blue-500 outline-none"
              placeholder="+1 555-0000"
              value={formData.phone}
              onChange={e => setFormData({...formData, phone: e.target.value})}
            />
          </div>
          <button 
            type="submit"
            className="w-full py-4 mt-4 rounded-2xl bg-blue-600 text-white font-bold hover:bg-blue-700 shadow-xl shadow-blue-100 transition-all"
          >
            Créer le compte client
          </button>
        </form>
      </div>
    </div>
  );
};

export default ModalNewClient;