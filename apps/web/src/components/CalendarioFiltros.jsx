import React from 'react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Filter } from 'lucide-react';
import { SESSION_TYPES, SESSION_TYPE_COLORS } from '@/utils/storageHelpers';

const CalendarioFiltros = ({ filters, setFilters, locations }) => {
  const handleFilterChange = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  return (
    <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm flex flex-col md:flex-row items-center gap-4 w-full">
      <div className="flex items-center gap-2 text-gray-500 shrink-0">
        <Filter className="w-5 h-5" />
        <span className="font-bold uppercase text-xs tracking-wider">Filtros</span>
      </div>
      
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 w-full">
        <Select value={filters.tipo} onValueChange={(val) => handleFilterChange('tipo', val)}>
          <SelectTrigger className="w-full bg-gray-50 border-gray-200">
            <SelectValue placeholder="Tipo de Sessão" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="Todos">Todos os Tipos</SelectItem>
            {SESSION_TYPES.map(type => (
              <SelectItem key={type} value={type}>
                <div className="flex items-center gap-2">
                  <div className={`w-3 h-3 rounded-full ${SESSION_TYPE_COLORS[type] || 'bg-gray-400'}`}></div>
                  {type}
                </div>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select value={filters.local} onValueChange={(val) => handleFilterChange('local', val)}>
          <SelectTrigger className="w-full bg-gray-50 border-gray-200">
            <SelectValue placeholder="Local" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="Todos">Todos os Locais</SelectItem>
            {locations.map((loc, idx) => (
              <SelectItem key={idx} value={loc}>{loc}</SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select value={filters.periodo} onValueChange={(val) => handleFilterChange('periodo', val)}>
          <SelectTrigger className="w-full bg-gray-50 border-gray-200">
            <SelectValue placeholder="Período" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="Todos">Todo o Período</SelectItem>
            <SelectItem value="7 dias">Próximos 7 dias</SelectItem>
            <SelectItem value="30 dias">Próximos 30 dias</SelectItem>
            <SelectItem value="90 dias">Próximos 90 dias</SelectItem>
          </SelectContent>
        </Select>

        <Select value={filters.status} onValueChange={(val) => handleFilterChange('status', val)}>
          <SelectTrigger className="w-full bg-gray-50 border-gray-200">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="Todas">Todos Status</SelectItem>
            <SelectItem value="Ativa">Ativas</SelectItem>
            <SelectItem value="Cancelada">Canceladas</SelectItem>
          </SelectContent>
        </Select>
      </div>
    </div>
  );
};

export default CalendarioFiltros;