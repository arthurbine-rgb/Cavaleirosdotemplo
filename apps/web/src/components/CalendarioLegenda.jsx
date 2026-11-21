import React from 'react';
import { Info, Users, Star, Crown, AlertCircle, Pause } from 'lucide-react';
import { SESSION_TYPES, SESSION_TYPE_COLORS, SESSION_TYPE_ICONS } from '@/utils/storageHelpers';

const DynamicIcon = ({ name, className }) => {
  switch (name) {
    case 'Users': return <Users className={className} />;
    case 'Star': return <Star className={className} />;
    case 'Crown': return <Crown className={className} />;
    case 'AlertCircle': return <AlertCircle className={className} />;
    case 'Pause': return <Pause className={className} />;
    default: return null;
  }
};

const CalendarioLegenda = () => {
  return (
    <div className="mt-12 mb-8 bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex flex-col md:flex-row items-center justify-between gap-6">
      <div className="flex flex-col gap-4">
        <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wider flex items-center gap-2">
          <Info className="w-4 h-4 text-blue-500" /> Legenda de Cores
        </h3>
        <div className="flex flex-wrap gap-4 text-sm font-medium">
          {SESSION_TYPES.map(type => (
            <div key={type} className="flex items-center gap-2 bg-gray-50 px-3 py-1.5 rounded-lg border border-gray-100">
              <span className={`w-6 h-6 rounded-full text-white flex items-center justify-center shadow-sm ${SESSION_TYPE_COLORS[type] || 'bg-gray-500'}`}>
                 <DynamicIcon name={SESSION_TYPE_ICONS[type]} className="w-3 h-3" />
              </span>
              <span className="text-gray-700">{type}</span>
            </div>
          ))}
        </div>
      </div>
      
      <div className="text-sm text-gray-500 bg-gray-50 p-4 rounded-xl border border-gray-100 max-w-sm md:text-right shrink-0">
        <p>Em caso de dúvidas sobre as sessões ou calendários, entre em contato com a secretaria da loja.</p>
        <a href="/contact" className="text-blue-600 font-bold hover:underline mt-1 inline-block">Falar com a Secretaria</a>
      </div>
    </div>
  );
};

export default CalendarioLegenda;