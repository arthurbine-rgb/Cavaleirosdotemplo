import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon, List, Clock, MapPin, Users, Star, Crown, AlertCircle, Pause } from 'lucide-react';
import { SESSION_TYPE_COLORS, SESSION_TYPE_ICONS } from '@/utils/storageHelpers';
import { formatToDDMM } from '@/utils/dateUtils';

const DynamicIcon = ({ name, className }) => {
  switch (name) {
    case 'Users': return <Users className={className} />;
    case 'Star': return <Star className={className} />;
    case 'Crown': return <Crown className={className} />;
    case 'AlertCircle': return <AlertCircle className={className} />;
    case 'Pause': return <Pause className={className} />;
    default: return <CalendarIcon className={className} />;
  }
};

const CalendarioEventosManager = ({ eventos, onEventClick }) => {
  const [view, setView] = useState('Mes'); // 'Mes', 'Lista'
  const [currentDate, setCurrentDate] = useState(new Date());

  const prevMonth = () => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
  const nextMonth = () => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
  const goToday = () => setCurrentDate(new Date());

  const monthNames = ["Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho", "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"];
  
  const getTypeColor = (tipo) => SESSION_TYPE_COLORS[tipo] || 'bg-gray-500 text-white';
  
  const getBorderColor = (tipo) => {
    switch(tipo) {
      case 'Reunião Ordinária': return 'border-l-blue-500';
      case 'Reunião Extraordinária': return 'border-l-amber-500';
      case 'Sessão Magna': return 'border-l-emerald-500';
      case 'Feriado': return 'border-l-red-500';
      case 'Recesso': return 'border-l-gray-500';
      default: return 'border-l-gray-500';
    }
  };

  const renderMonthGrid = () => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    
    const days = [];
    // Padding days
    for (let i = 0; i < firstDay; i++) {
      days.push(<div key={`empty-${i}`} className="bg-gray-50/50 border border-gray-100 min-h-[100px]"></div>);
    }
    
    // Month days
    for (let d = 1; d <= daysInMonth; d++) {
      const dayDateStr = `${year}-${String(month+1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      const dayEvents = eventos.filter(e => e.data === dayDateStr); // DB schema uses 'data'
      
      const isToday = new Date().toDateString() === new Date(year, month, d).toDateString();

      days.push(
        <div key={d} className={`bg-white border border-gray-100 min-h-[100px] p-2 flex flex-col gap-1 transition-all hover:shadow-md hover:z-10 relative ${isToday ? 'ring-2 ring-blue-500 ring-inset' : ''}`}>
          <span className={`text-xs font-bold self-end w-6 h-6 flex items-center justify-center rounded-full ${isToday ? 'bg-blue-500 text-white' : 'text-gray-500'}`}>{d}</span>
          <div className="flex flex-col gap-1 mt-1">
            {dayEvents.map(e => (
              <button 
                key={e.id} 
                onClick={() => onEventClick(e)}
                className={`text-left text-[10px] sm:text-xs font-medium p-1 sm:p-1.5 rounded truncate transition-opacity hover:opacity-80 text-white flex items-center gap-1 ${getTypeColor(e.tipo)}`}
                title={e.descricao}
              >
                <DynamicIcon name={SESSION_TYPE_ICONS[e.tipo]} className="w-3 h-3 shrink-0 hidden sm:block" />
                <span className="truncate">{e.hora ? `${e.hora} - ` : ''}{e.descricao}</span>
              </button>
            ))}
          </div>
        </div>
      );
    }

    return (
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="grid grid-cols-7 bg-gray-50 border-b border-gray-200 text-center text-xs font-bold text-gray-500 uppercase tracking-wider py-3">
          <div>Dom</div><div>Seg</div><div>Ter</div><div>Qua</div><div>Qui</div><div>Sex</div><div>Sáb</div>
        </div>
        <div className="grid grid-cols-7 auto-rows-fr">
          {days}
        </div>
      </div>
    );
  };

  const renderListView = () => {
    if (eventos.length === 0) {
      return <div className="text-center p-12 bg-white rounded-xl border border-gray-100 text-gray-500">Nenhum evento encontrado para os filtros selecionados.</div>;
    }

    return (
      <div className="space-y-4">
        {eventos.map(e => {
          const displayDate = formatToDDMM(e.data);
          
          return (
            <div 
              key={e.id} 
              onClick={() => onEventClick(e)}
              className={`bg-white p-5 rounded-xl border border-gray-100 border-l-4 shadow-sm hover:shadow-md transition-all cursor-pointer flex flex-col sm:flex-row gap-4 justify-between group ${getBorderColor(e.tipo)}`}
            >
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2">
                  <span className={`text-[10px] uppercase tracking-wider font-bold px-2 py-0.5 rounded-full text-white flex items-center gap-1 ${getTypeColor(e.tipo)}`}>
                    <DynamicIcon name={SESSION_TYPE_ICONS[e.tipo]} className="w-3 h-3" />
                    {e.tipo}
                  </span>
                  {e.status === 'Cancelada' && <span className="text-[10px] uppercase tracking-wider font-bold px-2 py-0.5 rounded-full bg-red-100 text-red-700">Cancelada</span>}
                </div>
                <h4 className="text-lg font-bold text-gray-900 group-hover:text-blue-600 transition-colors">{e.descricao}</h4>
                <div className="flex flex-wrap items-center gap-4 mt-2 text-sm text-gray-600 font-medium">
                  <span className="flex items-center gap-1"><CalendarIcon className="w-4 h-4"/> {displayDate}</span>
                  {e.hora && <span className="flex items-center gap-1"><Clock className="w-4 h-4"/> {e.hora}</span>}
                  {e.local && <span className="flex items-center gap-1"><MapPin className="w-4 h-4"/> {e.local}</span>}
                </div>
              </div>
              <div className="flex items-center sm:justify-end">
                <Button variant="ghost" className="text-blue-600 font-bold group-hover:bg-blue-50">Detalhes &gt;</Button>
              </div>
            </div>
          );
        })}
      </div>
    );
  };

  return (
    <div className="w-full">
      <div className="flex flex-col sm:flex-row justify-between items-center gap-4 mb-6">
        <div className="flex items-center gap-2 bg-white rounded-lg p-1 border border-gray-200 shadow-sm">
          <Button variant={view === 'Mes' ? 'default' : 'ghost'} size="sm" onClick={() => setView('Mes')} className={view === 'Mes' ? 'bg-[#0a192f] text-[#ffd700]' : ''}>
            <CalendarIcon className="w-4 h-4 mr-2"/> Mês
          </Button>
          <Button variant={view === 'Lista' ? 'default' : 'ghost'} size="sm" onClick={() => setView('Lista')} className={view === 'Lista' ? 'bg-[#0a192f] text-[#ffd700]' : ''}>
            <List className="w-4 h-4 mr-2"/> Lista
          </Button>
        </div>

        {view === 'Mes' && (
          <div className="flex items-center gap-4 bg-white px-4 py-2 rounded-xl border border-gray-200 shadow-sm">
            <button onClick={prevMonth} className="p-1 text-gray-400 hover:text-blue-600 transition-colors"><ChevronLeft className="w-5 h-5"/></button>
            <span className="font-bold text-gray-800 min-w-[120px] text-center">
              {monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}
            </span>
            <button onClick={nextMonth} className="p-1 text-gray-400 hover:text-blue-600 transition-colors"><ChevronRight className="w-5 h-5"/></button>
            <Button variant="outline" size="sm" onClick={goToday} className="ml-2 h-8">Hoje</Button>
          </div>
        )}
      </div>

      <div className="min-h-[500px]">
        {view === 'Mes' ? renderMonthGrid() : renderListView()}
      </div>
    </div>
  );
};

export default CalendarioEventosManager;