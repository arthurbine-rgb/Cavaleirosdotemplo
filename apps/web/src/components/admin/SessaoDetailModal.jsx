import React from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { calculateSessionStats } from '@/utils/reportCalculations';
import { Calendar, Users, FileText } from 'lucide-react';

const SessaoDetailModal = ({ isOpen, onClose, session, obreiros, presencas }) => {
  if (!session) return null;

  const stats = calculateSessionStats(session.id, obreiros, presencas);
  
  const chartData = [
    { name: 'Presentes', value: stats.presentes, color: '#22c55e' },
    { name: 'Ausentes', value: stats.ausentes, color: '#ef4444' },
    { name: 'Justificados', value: stats.justificados, color: '#f59e0b' }
  ];

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[700px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-[#0a192f] text-xl flex items-center gap-2">
            <Calendar className="w-5 h-5 text-blue-600"/> Sessão: {session.descricao}
          </DialogTitle>
          <p className="text-sm text-gray-500 mt-1">{new Date(session.data).toLocaleDateString('pt-BR')} - {session.local}</p>
        </DialogHeader>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 py-4">
          <div className="sm:col-span-1 h-48">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={chartData} innerRadius={40} outerRadius={70} paddingAngle={2} dataKey="value">
                  {chartData.map((entry, index) => <Cell key={`cell-${index}`} fill={entry.color} />)}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
          
          <div className="sm:col-span-2 space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-gray-50 p-3 rounded-lg border border-gray-100 text-center">
                <p className="text-xs text-gray-500 font-bold uppercase mb-1">Total Ativos</p>
                <p className="text-xl font-bold text-[#0a192f]">{stats.totalAtivos}</p>
              </div>
              <div className="bg-blue-50 p-3 rounded-lg border border-blue-100 text-center">
                <p className="text-xs text-blue-700 font-bold uppercase mb-1">Taxa de Presença</p>
                <p className="text-xl font-bold text-blue-700">{stats.taxa}%</p>
              </div>
            </div>
            
            {session.observacoes && (
              <div className="bg-amber-50 p-3 rounded-lg border border-amber-100">
                <p className="text-xs text-amber-700 font-bold uppercase mb-1 flex items-center gap-1"><FileText className="w-3 h-3"/> Observações</p>
                <p className="text-sm text-gray-700">{session.observacoes}</p>
              </div>
            )}
          </div>
        </div>

        <div className="space-y-4 mt-2">
          <h3 className="font-bold text-gray-800 flex items-center gap-2">
            <Users className="w-4 h-4 text-[#ffd700]"/> Lista de Irmãos
          </h3>
          <div className="max-h-60 overflow-y-auto border border-gray-200 rounded-lg">
            <table className="w-full text-left text-sm">
              <thead className="bg-gray-50 sticky top-0">
                <tr>
                  <th className="p-2 font-bold">Irmão</th>
                  <th className="p-2 font-bold text-center">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {obreiros.filter(o => o.status === 'Ativo').sort((a,b)=>a.nome.localeCompare(b.nome)).map(o => {
                  const p = presencas.find(pr => pr.sessao_id === session.id && pr.obreiro_id === o.id);
                  const status = p ? p.status : 'Ausente';
                  const statusColors = {
                    'Presente': 'text-green-600 bg-green-50',
                    'Ausente': 'text-red-600 bg-red-50',
                    'Justificado': 'text-amber-600 bg-amber-50'
                  };
                  return (
                    <tr key={o.id} className="hover:bg-gray-50">
                      <td className="p-2 font-medium text-gray-800">{o.nome}</td>
                      <td className="p-2 text-center">
                        <span className={`px-2 py-1 rounded text-xs font-bold ${statusColors[status]}`}>
                          {status}
                        </span>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default SessaoDetailModal;