import React, { useEffect, useState } from 'react';
import { useApi } from '../../services/api';
import AdminClientTable from '../../components/dashboard/AdminClientTable';
import ModalNewClient from '../../components/dashboard/modals/ModalNewClient';
import { Plus, Search } from 'lucide-react';

export default function AgentClient() {
  const api = useApi();
  const [clients, setClients] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({ fullName: '', email: '', phone: '', address: '' });

  const loadClients = async () => {
    try {
      const data = await api.get('/clients');
      setClients(data);
    } catch (err) { console.error(err); }
  };

  useEffect(() => { loadClients(); }, []);

  const handleCreateClient = async (e) => {
    e.preventDefault();
    try {
      await api.post('/clients', formData);
      setIsModalOpen(false);
      setFormData({ fullName: '', email: '', phone: '', address: '' });
      await loadClients();
    } catch (err) { alert("Erreur lors de la création : " + err.message); }
  };

  const filteredClients = clients.filter(c => 
    c.fullName.toLowerCase().includes(searchTerm.toLowerCase()) || 
    c.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="p-8 bg-slate-50 min-h-screen space-y-8">
      {/* Header - Portefeuille Clients Agent supprimé */}
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-4xl font-extrabold text-slate-900 tracking-tight">Clients</h1>
          <p className="text-slate-500 text-lg mt-1">Gérer les comptes clients et informations</p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-2 bg-[#2563eb] text-white px-6 py-3 rounded-xl font-bold shadow-md hover:bg-blue-700 transition-all"
        >
          <Plus size={20} />
          <span>Nouveau Client</span>
        </button>
      </div>

      {/* Barre de recherche */}
      <div className="relative">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
        <input
          type="text"
          placeholder="Rechercher par nom, email, ou ID client..."
          className="w-full pl-12 pr-4 py-4 bg-white border border-slate-200 rounded-2xl shadow-sm focus:ring-2 focus:ring-blue-500 outline-none text-slate-600 transition-all"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      {/* Tableau des données */}
      <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
        <AdminClientTable clients={filteredClients} />
      </div>

      <ModalNewClient 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        onSubmit={handleCreateClient}
        formData={formData}
        setFormData={setFormData}
      />
    </div>
  );
}