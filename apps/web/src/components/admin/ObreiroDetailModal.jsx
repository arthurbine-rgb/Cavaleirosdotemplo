import React from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { calculateObreiroStats } from '@/utils/reportCalculations';
import { User, Activity, Calendar as CalendarIcon, CheckCircle, XCircle, AlertCircle } from 'lucide-react';

const ObreiroDetailModal = ({ isOpen, onClose, obreiro, sessions, presencas }) => {
  if (!obreiro) return null;

  const stats = calculateObreiroStats(obreiro.id, sessions, presencas);
  
  const chartData = sessions.slice().sort((a, b) => new Date(a.data) - new Date(b.data)).map(s => {
    const p = presencas.find(pr => pr.sessao_id === s.id && pr.obreiro_id === obreiro.id);
    let val = 0;
    if (p) {
      if (p.status === 'Presente') val = 1;
      else if (p.status === 'Justificado') val = 0.5;
    }
    return {
      name: new Date(s.data).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' }),
      Status: val
    };
  });

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[700px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-[#0a192f] text-xl flex items-center gap-2">
            <User className="w-5 h-5 text-blue-600"/> Detalhes do Irmão: {obreiro.nome}
          </DialogTitle>
        </DialogHeader>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 py-4">
          <div className="bg-gray-50 p-3 rounded-lg border border-gray-100 text-center">
            <p className="text-xs text-gray-500 font-bold uppercase mb-1">Frequência</p>
            <p className="text-xl font-bold text-[#0a192f]">{stats.frequencia}%</p>
          </div>
          <div className="bg-green-50 p-3 rounded-lg border border-green-100 text-center">
            <p className="text-xs text-green-700 font-bold uppercase mb-1">Presente</p>
            <p className="text-xl font-bold text-green-700">{stats.presentes}</p>
          </div>
          <div className="bg-red-50 p-3 rounded-lg border border-red-100 text-center">
            <p className="text-xs text-red-700 font-bold uppercase mb-1">Ausente</p>
            <p className="text-xl font-bold text-red-700">{stats.ausentes}</p>
          </div>
          <div className="bg-amber-50 p-3 rounded-lg border border-amber-100 text-center">
            <p className="text-xs text-amber-700 font-bold uppercase mb-1">Justificado</p>
            <p className="text-xl font-bold text-amber-700">{stats.justificados}</p>
          </div>
        </div>

        <div className="space-y-4">
          <h3 className="font-bold text-gray-800 flex items-center gap-2">
            <Activity className="w-4 h-4 text-[#ffd700]"/> Evolução de Presenças
          </h3>
          <div className="h-48 w-full border border-gray-100 rounded-lg p-2 bg-white">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" tick={{fontSize: 10}} />
                <YAxis domain={[0, 1]} ticks={[0, 0.5, 1]} tickFormatter={v => v===1?'P':(v===0.5?'J':'A')} tick={{fontSize: 10}} />
                <Tooltip formatter={(value) => value===1?'Presente':(value===0.5?'Justificado':'Ausente')} />
                <Line type="step" dataKey="Status" stroke="#0a192f" strokeWidth={2} dot={{r: 3, fill: '#ffd700'}} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="space-y-4 mt-6">
          <h3 className="font-bold text-gray-800 flex items-center gap-2">
            <CalendarIcon className="w-4 h-4 text-[#ffd700]"/> Histórico de Sessões
          </h3>
          <div className="max-h-60 overflow-y-auto border border-gray-200 rounded-lg">
            <table className="w-full text-left text-sm">
              <thead className="bg-gray-50 sticky top-0">
                <tr>
                  <th className="p-2 font-bold">Data</th>
                  <th className="p-2 font-bold">Sessão</th>
                  <th className="p-2 font-bold text-center">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {sessions.sort((a,b)=>new Date(b.data)-new Date(a.data)).map(s => {
                  const p = presencas.find(pr => pr.sessao_id === s.id && pr.obreiro_id === obreiro.id);
                  const status = p ? p.status : 'Ausente';
                  return (
                    <tr key={s.id} className="hover:bg-gray-50">
                      <td className="p-2 text-gray-600">{new Date(s.data).toLocaleDateString('pt-BR')}</td>
                      <td className="p-2">{s.descricao}</td>
                      <td className="p-2 text-center">
                        {status === 'Presente' && <CheckCircle className="w-4 h-4 text-green-500 mx-auto"/>}
                        {status === 'Ausente' && <XCircle className="w-4 h-4 text-red-500 mx-auto"/>}
                        {status === 'Justificado' && <AlertCircle className="w-4 h-4 text-amber-500 mx-auto"/>}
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

export default ObreiroDetailModal;