import React from 'react';
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, PieChart, Pie, Cell, Legend } from 'recharts';

const COLORS = ['#22c55e', '#ef4444', '#f59e0b', '#6b7280'];

const ConfirmacoesReportTab = ({ sessoes, obreiros, confirmacoes }) => {
  const activeObreiros = obreiros.filter(o => o.status === 'Ativo');
  
  // Aggregate stats over all sessions
  let totalConfirmados = 0;
  let totalNaoConfirmados = 0;
  let totalPendentes = 0;
  let totalAusentes = 0;

  const sessionTrend = sessoes.slice().sort((a,b) => new Date(a.data) - new Date(b.data)).map(s => {
    const sConfs = confirmacoes.filter(c => c.session_id === s.id);
    let cCount = 0;
    sConfs.forEach(c => {
      if (c.status === 'Confirmado') cCount++;
    });
    
    // For global stats
    activeObreiros.forEach(o => {
      const conf = sConfs.find(c => c.obreiro_id === o.id);
      const st = conf ? conf.status : 'Pendente';
      if (st === 'Confirmado') totalConfirmados++;
      else if (st === 'Não Confirmado') totalNaoConfirmados++;
      else if (st === 'Ausente') totalAusentes++;
      else totalPendentes++;
    });

    return {
      name: new Date(s.data).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' }),
      Taxa: activeObreiros.length > 0 ? parseFloat(((cCount / activeObreiros.length) * 100).toFixed(1)) : 0
    };
  });

  const pieData = [
    { name: 'Confirmados/Presentes', value: totalConfirmados, color: COLORS[0] },
    { name: 'Não Confirmados/Faltas', value: totalNaoConfirmados, color: COLORS[1] },
    { name: 'Pendentes', value: totalPendentes, color: COLORS[2] },
    { name: 'Ausentes (Sem Justif.)', value: totalAusentes, color: COLORS[3] }
  ];

  // Top Members
  const obreiroStats = activeObreiros.map(o => {
    const oConfs = confirmacoes.filter(c => c.obreiro_id === o.id && c.status === 'Confirmado');
    return {
      name: o.nome.split(' ')[0],
      Confirmacoes: oConfs.length
    };
  }).sort((a,b) => b.Confirmacoes - a.Confirmacoes).slice(0, 10);

  const globalRate = (totalConfirmados + totalNaoConfirmados + totalPendentes + totalAusentes) > 0 
    ? ((totalConfirmados / (totalConfirmados + totalNaoConfirmados + totalPendentes + totalAusentes)) * 100).toFixed(1) 
    : 0;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm text-center">
          <p className="text-sm text-gray-500 font-bold uppercase mb-2">Taxa de Confirmação Global</p>
          <p className="text-4xl font-black text-green-600">{globalRate}%</p>
        </div>
        <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm text-center">
          <p className="text-sm text-gray-500 font-bold uppercase mb-2">Total de Sessões Analisadas</p>
          <p className="text-4xl font-black text-[#0a192f]">{sessoes.length}</p>
        </div>
        <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm text-center">
          <p className="text-sm text-gray-500 font-bold uppercase mb-2">Taxa de Pendências</p>
          <p className="text-4xl font-black text-amber-500">
            {totalPendentes > 0 ? ((totalPendentes / (totalConfirmados + totalNaoConfirmados + totalPendentes + totalAusentes)) * 100).toFixed(1) : 0}%
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-100">
          <h3 className="font-bold text-gray-800 mb-4">Evolução da Taxa de Confirmação (%)</h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={sessionTrend.slice(-15)}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" tick={{fontSize: 12}} />
                <YAxis domain={[0, 100]} tick={{fontSize: 12}} />
                <Tooltip formatter={(value) => `${value}%`} />
                <Line type="monotone" dataKey="Taxa" stroke="#2563eb" strokeWidth={3} dot={{r:4}} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-100">
          <h3 className="font-bold text-gray-800 mb-4">Distribuição de Status (Global)</h3>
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
      </div>

      <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-100">
        <h3 className="font-bold text-gray-800 mb-4">Top 10 Irmãos por Confirmações Positivas</h3>
        <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={obreiroStats}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" tick={{fontSize: 12}} />
                <YAxis tick={{fontSize: 12}} allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="Confirmacoes" fill="#0a192f" radius={[4,4,0,0]} />
              </BarChart>
            </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};

export default ConfirmacoesReportTab;