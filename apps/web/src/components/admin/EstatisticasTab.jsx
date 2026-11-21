import React from 'react';
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, PieChart, Pie, Cell, Legend } from 'recharts';
import { calculateObreiroStats, calculateSessionStats } from '@/utils/reportCalculations';
import { Users, Calendar, Percent, TrendingUp } from 'lucide-react';
import { SESSION_TYPE_COLORS_HEX, SESSION_TYPES } from '@/utils/storageHelpers';

const EstatisticasTab = ({ sessoes, obreiros, presencas }) => {
  const activeObreiros = obreiros.filter(o => o.status === 'Ativo');
  
  const obreiroStats = activeObreiros.map(o => ({
    ...o,
    ...calculateObreiroStats(o.id, sessoes, presencas)
  })).sort((a, b) => b.frequencia - a.frequencia);

  const sessionStats = sessoes.map(s => ({
    ...s,
    ...calculateSessionStats(s.id, activeObreiros, presencas)
  })).sort((a, b) => new Date(a.data) - new Date(b.data));

  const totalSessions = sessoes.length;
  const avgAttendance = sessionStats.reduce((sum, s) => sum + parseFloat(s.taxa), 0) / (totalSessions || 1);
  
  const topObreiro = obreiroStats[0];
  
  // Data for charts
  const lineChartData = sessionStats.slice(-10).map(s => ({
    name: new Date(s.data).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' }),
    Taxa: parseFloat(s.taxa)
  }));

  const pieData = [
    { name: 'Presentes', value: obreiroStats.reduce((sum, o) => sum + o.presentes, 0), color: '#22c55e' },
    { name: 'Ausentes', value: obreiroStats.reduce((sum, o) => sum + o.ausentes, 0), color: '#ef4444' },
    { name: 'Justificados', value: obreiroStats.reduce((sum, o) => sum + o.justificados, 0), color: '#f59e0b' }
  ];

  const top10BarData = obreiroStats.slice(0, 10).map(o => ({
    name: o.nome.split(' ')[0],
    Frequencia: parseFloat(o.frequencia)
  }));

  // Sessions by Type Data
  const sessionsByTypeCount = sessoes.reduce((acc, s) => {
    const tipo = s.tipo || 'Reunião Ordinária';
    acc[tipo] = (acc[tipo] || 0) + 1;
    return acc;
  }, {});

  const sessionsByTypeData = Object.keys(sessionsByTypeCount).map(tipo => ({
    name: tipo,
    Quantidade: sessionsByTypeCount[tipo],
    color: SESSION_TYPE_COLORS_HEX[tipo] || '#9ca3af'
  })).sort((a,b) => b.Quantidade - a.Quantidade);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm flex items-center gap-4">
          <div className="bg-blue-100 p-3 rounded-lg"><Calendar className="w-6 h-6 text-blue-600"/></div>
          <div><p className="text-sm text-gray-500 font-bold uppercase">Total Sessões</p><p className="text-2xl font-black text-[#0a192f]">{totalSessions}</p></div>
        </div>
        <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm flex items-center gap-4">
          <div className="bg-indigo-100 p-3 rounded-lg"><Users className="w-6 h-6 text-indigo-600"/></div>
          <div><p className="text-sm text-gray-500 font-bold uppercase">Irmãos Ativos</p><p className="text-2xl font-black text-[#0a192f]">{activeObreiros.length}</p></div>
        </div>
        <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm flex items-center gap-4">
          <div className="bg-green-100 p-3 rounded-lg"><Percent className="w-6 h-6 text-green-600"/></div>
          <div><p className="text-sm text-gray-500 font-bold uppercase">Média Geral</p><p className="text-2xl font-black text-[#0a192f]">{avgAttendance.toFixed(1)}%</p></div>
        </div>
        <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm flex items-center gap-4">
          <div className="bg-amber-100 p-3 rounded-lg"><TrendingUp className="w-6 h-6 text-amber-600"/></div>
          <div className="overflow-hidden">
            <p className="text-sm text-gray-500 font-bold uppercase truncate">Maior Frequência</p>
            <p className="text-lg font-black text-[#0a192f] truncate" title={topObreiro?.nome}>{topObreiro?.nome?.split(' ')[0] || '-'} ({topObreiro?.frequencia}%)</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
          <h3 className="font-bold text-gray-800 mb-4">Sessões por Tipo</h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={sessionsByTypeData} layout="vertical" margin={{ left: 40 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} />
                <XAxis type="number" tick={{fontSize: 12}} allowDecimals={false} />
                <YAxis type="category" dataKey="name" tick={{fontSize: 11}} width={120} />
                <Tooltip formatter={(value) => `${value} Sessões`} />
                <Bar dataKey="Quantidade" radius={[0,4,4,0]}>
                  {sessionsByTypeData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
          <h3 className="font-bold text-gray-800 mb-4">Taxa de Presença (Últimas 10 Sessões)</h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={lineChartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" tick={{fontSize: 12}} />
                <YAxis domain={[0, 100]} tick={{fontSize: 12}} />
                <Tooltip formatter={(value) => `${value}%`} />
                <Line type="monotone" dataKey="Taxa" stroke="#0a192f" strokeWidth={3} dot={{r:4}} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
          <h3 className="font-bold text-gray-800 mb-4">Distribuição Geral de Frequência</h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={pieData} innerRadius={60} outerRadius={90} paddingAngle={2} dataKey="value">
                  {pieData.map((entry, index) => <Cell key={`cell-${index}`} fill={entry.color} />)}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
          <h3 className="font-bold text-gray-800 mb-4">Top 10 Irmãos por Frequência</h3>
          <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={top10BarData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="name" tick={{fontSize: 12}} />
                  <YAxis domain={[0, 100]} tick={{fontSize: 12}} />
                  <Tooltip formatter={(value) => `${value}%`} />
                  <Bar dataKey="Frequencia" fill="#ffd700" radius={[4,4,0,0]} />
                </BarChart>
              </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EstatisticasTab;