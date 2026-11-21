import React, { useState } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Search, Eye } from 'lucide-react';
import { calculateObreiroStats, filterByDateRange } from '@/utils/reportCalculations';
import ObreiroDetailModal from './ObreiroDetailModal';

const ObreiroReportTab = ({ obreiros, sessoes, presencas }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [selectedObreiro, setSelectedObreiro] = useState(null);

  const activeObreiros = obreiros.filter(o => o.status === 'Ativo');
  const filteredSessions = filterByDateRange(sessoes, startDate, endDate);

  const statsData = activeObreiros.map(o => {
    const stats = calculateObreiroStats(o.id, filteredSessions, presencas);
    return { ...o, ...stats };
  }).filter(o => o.nome.toLowerCase().includes(searchTerm.toLowerCase()));

  // Sort by frequency desc
  statsData.sort((a, b) => parseFloat(b.frequencia) - parseFloat(a.frequencia));

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-4 items-end bg-gray-50 p-4 rounded-xl border border-gray-100">
        <div className="flex-1 min-w-[200px]">
          <label className="text-xs font-bold text-gray-500 mb-1 block">Buscar Irmão</label>
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"/>
            <Input 
              placeholder="Nome do irmão..." 
              value={searchTerm} 
              onChange={e => setSearchTerm(e.target.value)}
              className="pl-9"
            />
          </div>
        </div>
        <div>
          <label className="text-xs font-bold text-gray-500 mb-1 block">Data Inicial</label>
          <Input type="date" value={startDate} onChange={e => setStartDate(e.target.value)} />
        </div>
        <div>
          <label className="text-xs font-bold text-gray-500 mb-1 block">Data Final</label>
          <Input type="date" value={endDate} onChange={e => setEndDate(e.target.value)} />
        </div>
        <Button variant="outline" onClick={() => {setStartDate(''); setEndDate(''); setSearchTerm('');}}>
          Limpar Filtros
        </Button>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#0a192f] text-white">
              <tr>
                <th className="p-3 font-bold">Irmão</th>
                <th className="p-3 font-bold text-center">Sessões</th>
                <th className="p-3 font-bold text-center">Presente</th>
                <th className="p-3 font-bold text-center">Ausente</th>
                <th className="p-3 font-bold text-center">Frequência</th>
                <th className="p-3 font-bold text-center">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {statsData.map(o => (
                <tr key={o.id} className="hover:bg-blue-50/50">
                  <td className="p-3 font-medium text-gray-900">{o.nome}</td>
                  <td className="p-3 text-center text-gray-600">{o.totalSessions}</td>
                  <td className="p-3 text-center text-green-600 font-bold">{o.presentes}</td>
                  <td className="p-3 text-center text-red-600 font-bold">{o.ausentes}</td>
                  <td className="p-3 text-center">
                    <span className={`px-2 py-1 rounded text-xs font-bold ${
                      o.frequencia >= 75 ? 'bg-green-100 text-green-700' : 
                      o.frequencia >= 50 ? 'bg-amber-100 text-amber-700' : 'bg-red-100 text-red-700'
                    }`}>
                      {o.frequencia}%
                    </span>
                  </td>
                  <td className="p-3 text-center">
                    <Button variant="ghost" size="icon" onClick={() => setSelectedObreiro(o)} className="h-8 w-8 text-blue-600">
                      <Eye className="w-4 h-4"/>
                    </Button>
                  </td>
                </tr>
              ))}
              {statsData.length === 0 && <tr><td colSpan="6" className="p-6 text-center text-gray-500">Nenhum dado encontrado.</td></tr>}
            </tbody>
          </table>
        </div>
      </div>

      <ObreiroDetailModal 
        isOpen={!!selectedObreiro}
        onClose={() => setSelectedObreiro(null)}
        obreiro={selectedObreiro}
        sessions={filteredSessions}
        presencas={presencas}
      />
    </div>
  );
};

export default ObreiroReportTab;