import React, { useState, useEffect } from 'react';
import AdminLayout from '@/components/AdminLayout';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from '@/components/ui/button';
import { getStorageData, isConfirmacaoAberta } from '@/utils/storageHelpers';
import { ClipboardCheck, Calendar, History, Eye, PlusCircle } from 'lucide-react';
import ConfirmacaoDetalhesModal from '@/components/admin/ConfirmacaoDetalhesModal';
import RegistrarPresencaModal from '@/components/admin/RegistrarPresencaModal';

const ConfirmacoesPresencaDashboard = () => {
  const [sessoes, setSessoes] = useState([]);
  const [obreiros, setObreiros] = useState([]);
  const [confirmacoes, setConfirmacoes] = useState([]);
  
  const [selectedSession, setSelectedSession] = useState(null);
  const [isRegistrarOpen, setIsRegistrarOpen] = useState(false);

  const loadData = () => {
    setSessoes(getStorageData('sessoes').sort((a,b) => new Date(b.data) - new Date(a.data)));
    setObreiros(getStorageData('obreiros').filter(o => o.status === 'Ativo'));
    setConfirmacoes(getStorageData('confirmacoes_presenca'));
  };

  useEffect(() => {
    loadData();
  }, []);

  const getStats = (sessionId) => {
    const sessionConfs = confirmacoes.filter(c => c.session_id === sessionId);
    const total = obreiros.length;
    
    // Merge pending
    let confirmados = 0;
    let naoConfirmados = 0;
    let pendentes = 0;
    let ausentes = 0;

    obreiros.forEach(o => {
      const conf = sessionConfs.find(c => c.obreiro_id === o.id);
      const status = conf ? conf.status : 'Pendente';
      if (status === 'Confirmado') confirmados++;
      else if (status === 'Não Confirmado') naoConfirmados++;
      else if (status === 'Ausente') ausentes++;
      else pendentes++;
    });

    const taxa = total > 0 ? ((confirmados / total) * 100).toFixed(1) : 0;

    return { total, confirmados, naoConfirmados, pendentes, ausentes, taxa };
  };

  const sessoesAbertas = sessoes.filter(s => isConfirmacaoAberta(s.data));
  const sessoesFechadas = sessoes.filter(s => !isConfirmacaoAberta(s.data));

  const renderTable = (sessaoList, showAbertas) => (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead className="bg-[#0a192f] text-white">
            <tr>
              <th className="p-3 font-bold text-sm">Data</th>
              <th className="p-3 font-bold text-sm">Sessão</th>
              <th className="p-3 font-bold text-sm text-center">Confirmados</th>
              <th className="p-3 font-bold text-sm text-center">Não Confirmados</th>
              <th className="p-3 font-bold text-sm text-center">Pendentes</th>
              {!showAbertas && <th className="p-3 font-bold text-sm text-center">Ausentes</th>}
              <th className="p-3 font-bold text-sm text-center">Taxa (%)</th>
              <th className="p-3 font-bold text-sm text-center">Ações</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {sessaoList.map(s => {
              const stats = getStats(s.id);
              return (
                <tr key={s.id} className="hover:bg-blue-50/50">
                  <td className="p-3 font-medium text-gray-900">{new Date(s.data).toLocaleDateString('pt-BR')}</td>
                  <td className="p-3 text-sm text-gray-700">{s.descricao}</td>
                  <td className="p-3 text-center font-bold text-green-600">{stats.confirmados}</td>
                  <td className="p-3 text-center font-bold text-red-600">{stats.naoConfirmados}</td>
                  <td className="p-3 text-center font-bold text-amber-600">{stats.pendentes}</td>
                  {!showAbertas && <td className="p-3 text-center font-bold text-gray-500">{stats.ausentes}</td>}
                  <td className="p-3 text-center font-bold text-[#0a192f]">{stats.taxa}%</td>
                  <td className="p-3 text-center">
                    <Button variant="ghost" size="sm" onClick={() => setSelectedSession(s)} className="text-blue-600 hover:text-blue-800 hover:bg-blue-100">
                      <Eye className="w-4 h-4 mr-1"/> Detalhes
                    </Button>
                  </td>
                </tr>
              );
            })}
            {sessaoList.length === 0 && (
              <tr><td colSpan={showAbertas ? 7 : 8} className="p-6 text-center text-gray-500">Nenhuma sessão encontrada.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );

  return (
    <AdminLayout>
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6 bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
        <div className="flex items-center gap-4">
          <div className="bg-[#0a192f] p-4 rounded-xl shadow-inner">
            <ClipboardCheck className="w-8 h-8 text-[#ffd700]" />
          </div>
          <div>
            <h1 className="text-3xl font-extrabold text-[#0a192f] tracking-tight">Chancelaria: Confirmações</h1>
            <p className="text-gray-500 font-medium mt-1">Gestão de presenças e confirmações pré-sessão</p>
          </div>
        </div>
        <Button onClick={() => setIsRegistrarOpen(true)} className="bg-[#ffd700] text-[#0a192f] hover:bg-[#e6c200] font-bold shadow-md h-11">
          <PlusCircle className="w-5 h-5 mr-2" /> Lançamento Manual
        </Button>
      </div>

      <Tabs defaultValue="abertas" className="w-full">
        <TabsList className="mb-6 bg-white border border-gray-200 shadow-sm rounded-xl p-1 flex flex-wrap h-auto gap-1">
          <TabsTrigger value="abertas" className="rounded-lg data-[state=active]:bg-[#0a192f] data-[state=active]:text-[#ffd700] py-2.5 px-4 font-bold">
            <Calendar className="w-4 h-4 mr-2"/> Sessões Abertas (Futuras)
          </TabsTrigger>
          <TabsTrigger value="fechadas" className="rounded-lg data-[state=active]:bg-[#0a192f] data-[state=active]:text-[#ffd700] py-2.5 px-4 font-bold">
            <History className="w-4 h-4 mr-2"/> Histórico (Fechadas)
          </TabsTrigger>
        </TabsList>

        <TabsContent value="abertas">
          {renderTable(sessoesAbertas, true)}
        </TabsContent>
        
        <TabsContent value="fechadas">
          {renderTable(sessoesFechadas, false)}
        </TabsContent>
      </Tabs>

      <ConfirmacaoDetalhesModal 
        isOpen={!!selectedSession}
        onClose={() => setSelectedSession(null)}
        session={selectedSession}
        obreiros={obreiros}
        confirmacoes={confirmacoes.filter(c => c.session_id === selectedSession?.id)}
        onUpdate={loadData}
      />

      <RegistrarPresencaModal 
        isOpen={isRegistrarOpen}
        onClose={() => setIsRegistrarOpen(false)}
        sessoes={sessoes}
        obreiros={obreiros}
        onUpdate={loadData}
      />
    </AdminLayout>
  );
};

export default ConfirmacoesPresencaDashboard;