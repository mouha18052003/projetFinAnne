import React from 'react';
import SummaryCard from './SummaryCard';

// On utilise "cards" comme accessoire (prop)
const AdminSummary = ({ cards }) => {
  return (
    <div className="mb-10">
      {/* On ajuste la grille : 2 par ligne sur Dashboard (4 cartes), 3 sur Agent (3 cartes) */}
      <div className={`grid grid-cols-1 sm:grid-cols-2 ${cards.length === 3 ? 'lg:grid-cols-3' : 'lg:grid-cols-2'} gap-8 max-w-5xl`}>
        {cards.map((card, index) => (
          <SummaryCard
            key={index}
            icon={card.icon}
            text={card.label}
            number={card.value}
            color={card.color}
            textColor={card.textColor}
          />
        ))}
      </div>
    </div>
  );
};

export default AdminSummary;