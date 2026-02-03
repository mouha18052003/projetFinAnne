import React from 'react';

const SummaryCard = ({ icon, text, number, color, textColor }) => {
  // On vérifie si le nombre est long (ex: balance de plusieurs millions)
  const isLongNumber = String(number).length > 10;

  return (
    <div className="flex items-center justify-between bg-white p-6 rounded-[2rem] shadow-md border border-gray-100 min-h-[140px] overflow-hidden">
      
      {/* 1. Partie gauche : Textes - On ajoute flex-1 et min-w-0 */}
      <div className="flex flex-col gap-2 flex-1 min-w-0 mr-2">
        <p className="text-gray-500 font-medium text-lg truncate">
          {text}
        </p>
        <p className={`font-bold leading-tight break-all ${
          isLongNumber ? 'text-2xl' : 'text-4xl'
        } ${textColor || 'text-slate-900'}`}>
          {number}
        </p>
      </div>

      {/* 2. Partie droite : Icône - On ajoute shrink-0 pour la bloquer */}
      <div className={`${color} p-5 rounded-2xl text-white shadow-lg flex items-center justify-center shrink-0`}>
        {React.cloneElement(icon, { size: 32, strokeWidth: 2.5 })}
      </div>
    </div>
  );
};

export default SummaryCard;