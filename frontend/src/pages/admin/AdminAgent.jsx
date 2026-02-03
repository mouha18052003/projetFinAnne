import React, { useState, useEffect } from 'react';
import { useApi } from '../../services/api';
import AdminSummary from '../../components/dashboard/AdminSummary';
import ModalNewAgent from '../../components/dashboard/modals/ModalNewAgent'
import AgentTable from '../../components/dashboard/AdminAgentTable'; // Ton composant AdminAgentTable
import { Users, UserCheck, UserX, Plus, Search } from 'lucide-react';

export default function AdminAgent() {
  const api = useApi();
  
  // États pour les données
  const [agents, setAgents] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  
  // États pour le Modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({ 
    name: '', 
    email: '', 
    password: '', 
    role: 'ADMIN' // Défini par défaut pour la gestion des agents
  });

  // Chargement des données
  const loadAgents = async () => {
    try {
      const data = await api.get('/admin/users');
      // On filtre pour ne garder que les profils agents/admin si nécessaire
      setAgents(data);
    } catch (err) {
      console.error("Erreur chargement agents:", err);
    }
  };

  useEffect(() => {
    loadAgents();
  }, []);

  // Configuration des 3 cartes de stats (Design Figma)
  const agentStatsCards = [
    {
      label: "Total Agents",
      value: agents.length,
      icon: <Users size={24} />,
      color: "bg-blue-500", // Remis en bleu
      textColor: "text-blue-600"
    },
    {
      label: "Agents Actifs",
      value: agents.length, // À adapter selon ton champ status
      icon: <UserCheck size={24} />,
     color: "bg-green-500", // Remis en vert
      textColor: "text-green-600"
    },
    {
      label: "Agents Inactifs",
      value: 0,
      icon: <UserX size={24} />,
      color: "bg-red-500",
      textColor: "text-red-600"
    }
  ];

  // Gestion de la création
  const handleCreateAgent = async (e) => {
    e.preventDefault();
    try {
      await api.post('/admin/users', formData);
      setIsModalOpen(false); // Ferme le modal
      setFormData({ name: '', email: '', password: '', role: 'ADMIN' }); // Reset
      loadAgents(); // Recharge la liste
    } catch (err) {
      alert("Erreur lors de la création : " + err.message);
    }
  };

  // Filtrage pour la recherche
  const filteredAgents = agents.filter(agent => 
    agent.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    agent.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="p-8 bg-slate-50 min-h-screen space-y-8">
      
      {/* 1. Header : Titre + Bouton Nouvel Agent */}
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-4xl font-bold text-slate-900">Gestion des Agents</h1>
          <p className="text-slate-500 text-lg mt-1">Créer et gérer les comptes agents</p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-2 bg-blue-600 text-white px-6 py-3 rounded-xl font-bold shadow-lg shadow-blue-200 hover:bg-blue-700 transition-all"
        >
          <Plus size={20} />
          <span>Nouvel Agent</span>
        </button>
      </div>

      {/* 2. Barre de recherche (Design Figma) */}
      <div className="relative group">
        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
          <Search className="text-slate-400 group-focus-within:text-blue-500 transition-colors" size={22} />
        </div>
        <input
          type="text"
          placeholder="Rechercher par nom, email, ou ID d'agent..."
          className="w-full pl-12 pr-4 py-4 bg-white border-none rounded-2xl shadow-sm focus:ring-2 focus:ring-blue-500 outline-none text-lg text-slate-700 transition-all"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      {/* 3. Les 3 Cartes de Statistiques */}
      <AdminSummary cards={agentStatsCards} />

      {/* 4. Tableau des Agents */}
      <div className="mt-4">
        <AgentTable agents={filteredAgents} />
      </div>

      {/* 5. Le Modal de création */}
      <ModalNewAgent
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        onSubmit={handleCreateAgent}
        formData={formData}
        setFormData={setFormData}
      />
      
    </div>
  );
}