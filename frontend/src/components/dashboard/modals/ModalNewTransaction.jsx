// src/components/dashboard/modals/ModalNewTransaction.jsx
import React from 'react';
import { X } from 'lucide-react';

export default function ModalNewTransaction({ isOpen, onClose, onSubmit, formData, setFormData, accounts }) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-[2rem] w-full max-w-lg p-8 shadow-2xl relative">
        {/* Bouton Fermer (X) */}
        <button onClick={onClose} className="absolute right-6 top-6 text-slate-400 hover:text-slate-600">
          <X size={24} />
        </button>

        <h2 className="text-2xl font-bold text-slate-900 mb-6">Créer une Nouvelle Transaction</h2>

        <form onSubmit={onSubmit} className="space-y-5">
          {/* TYPE DE TRANSACTION */}
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">Type de Transaction</label>
            <select 
              className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:ring-2 focus:ring-blue-500"
              value={formData.type}
              onChange={(e) => setFormData({...formData, type: e.target.value})}
            >
              <option value="Transfert">Transfert</option>
              <option value="Dépôt">Dépôt</option>
              <option value="Retrait">Retrait</option>
            </select>
          </div>

          {/* COMPTE SOURCE (Caché si Dépôt) */}
          {formData.type !== 'Dépôt' && (
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                {formData.type === 'Retrait' ? 'Compte à Débiter' : 'Compte Source'}
              </label>
              <select 
                className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:ring-2 focus:ring-blue-500"
                value={formData.fromAccountId}
                onChange={(e) => setFormData({...formData, fromAccountId: e.target.value})}
                required
              >
                <option value="">Sélectionner un compte</option>
                {accounts.map(acc => (
                  <option key={acc._id} value={acc._id}>{acc.accountNumber} - {acc.clientId?.fullName}</option>
                ))}
              </select>
            </div>
          )}

          {/* COMPTE DESTINATION (Caché si Retrait) */}
          {formData.type !== 'Retrait' && (
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                {formData.type === 'Dépôt' ? 'Compte Destination' : 'Compte Destination'}
              </label>
              <select 
                className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:ring-2 focus:ring-blue-500"
                value={formData.toAccountId}
                onChange={(e) => setFormData({...formData, toAccountId: e.target.value})}
                required
              >
                <option value="">Sélectionner un compte</option>
                {accounts.map(acc => (
                  <option key={acc._id} value={acc._id}>{acc.accountNumber} - {acc.clientId?.fullName}</option>
                ))}
              </select>
            </div>
          )}

          {/* MONTANT */}
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">Montant (USD)</label>
            <input 
              type="number"
              step="0.01"
              placeholder="0.00"
              className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:ring-2 focus:ring-blue-500"
              value={formData.amount}
              onChange={(e) => setFormData({...formData, amount: e.target.value})}
              required
            />
          </div>

          {/* BOUTONS D'ACTION */}
          <div className="flex gap-3 mt-6">
            <button 
              type="button" 
              onClick={onClose}
              className="flex-1 px-6 py-4 border border-slate-200 rounded-2xl font-bold text-slate-600 hover:bg-slate-50 transition-all"
            >
              Annuler
            </button>
            <button 
              type="submit" 
              className="flex-[2] bg-blue-600 text-white py-4 rounded-2xl font-bold text-lg shadow-lg hover:bg-blue-700 transition-all"
            >
              Confirmer la Transaction
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}