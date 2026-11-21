import React, { useState } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Search, Eye } from 'lucide-react';
import { calculateSessionStats, filterByDateRange } from '@/utils/reportCalculations';
import SessaoDetailModal from './SessaoDetailModal';

const SessaoReportTab = ({ sessoes, obreiros, presencas }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [selectedSession, setSelectedSession] = useState(null);

  const filteredSessions = filterByDateRange(sessoes, startDate, endDate)
    .filter(s => s.descricao.toLowerCase().includes(searchTerm.toLowerCase()));

  const statsData = filteredSessions.map(s => {
    const stats = calculateSessionStats(s.id, obreiros, presencas);
    return { ...s, ...stats };
  });

  // Sort by date desc
  statsData.sort((a, b) => new Date(b.data) - new Date(a.data));

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-4 items-end bg-gray-50 p-4 rounded-xl border border-gray-100">
        <div className="flex-1 min-w-[200px]">
          <label className="text-xs font-bold text-gray-500 mb-1 block">Buscar Sessão</label>
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"/>
            <Input 
              placeholder="Descrição ou tipo..." 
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
          Limpar
        </Button>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#0a192f] text-white">
              <tr>
                <th className="p-3 font-bold">Data</th>
                <th className="p-3 font-bold">Sessão</th>
                <th className="p-3 font-bold text-center">Ativos</th>
                <th className="p-3 font-bold text-center">Presentes</th>
                <th className="p-3 font-bold text-center">Ausentes</th>
                <th className="p-3 font-bold text-center">Taxa</th>
                <th className="p-3 font-bold text-center">Detalhes</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {statsData.map(s => (
                <tr key={s.id} className="hover:bg-blue-50/50">
                  <td className="p-3 text-gray-600">{new Date(s.data).toLocaleDateString('pt-BR')}</td>
                  <td className="p-3 font-medium text-gray-900">{s.descricao}</td>
                  <td className="p-3 text-center text-gray-600">{s.totalAtivos}</td>
                  <td className="p-3 text-center text-green-600 font-bold">{s.presentes}</td>
                  <td className="p-3 text-center text-red-600 font-bold">{s.ausentes}</td>
                  <td className="p-3 text-center">
                    <span className={`px-2 py-1 rounded text-xs font-bold ${
                      s.taxa >= 75 ? 'bg-green-100 text-green-700' : 
                      s.taxa >= 50 ? 'bg-amber-100 text-amber-700' : 'bg-red-100 text-red-700'
                    }`}>
                      {s.taxa}%
                    </span>
                  </td>
                  <td className="p-3 text-center">
                    <Button variant="ghost" size="icon" onClick={() => setSelectedSession(s)} className="h-8 w-8 text-blue-600">
                      <Eye className="w-4 h-4"/>
                    </Button>
                  </td>
                </tr>
              ))}
              {statsData.length === 0 && <tr><td colSpan="7" className="p-6 text-center text-gray-500">Nenhum dado encontrado.</td></tr>}
            </tbody>
          </table>
        </div>
      </div>

      <SessaoDetailModal 
        isOpen={!!selectedSession}
        onClose={() => setSelectedSession(null)}
        session={selectedSession}
        obreiros={obreiros}
        presencas={presencas}
      />
    </div>
  );
};

export default SessaoReportTab;