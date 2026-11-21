import React, { useState, useEffect, useContext } from 'react';
import AreaRestritaLayout from '@/components/AreaRestritaLayout';
import { AuthContext } from '@/contexts/AuthContext';
import { getStorageData, isConfirmacaoAberta, getConfirmacaoDeadline, updateConfirmacaoStatus } from '@/utils/storageHelpers';
import { Button } from '@/components/ui/button';
import { Calendar, CheckCircle, XCircle, Clock, MapPin, Building } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

const ConfirmacaoPresencaPage = () => {
  const { user } = useContext(AuthContext);
  const [sessions, setSessions] = useState([]);
  const [confirmations, setConfirmations] = useState([]);
  const { toast } = useToast();
  const [now, setNow] = useState(new Date());

  const loadData = () => {
    const sessoesData = getStorageData('sessoes');
    const confirmacoesData = getStorageData('confirmacoes_presenca').filter(c => c.obreiro_id === user?.id);
    
    // Sort upcoming sessions first
    const today = new Date();
    today.setHours(0,0,0,0);
    
    const upcoming = sessoesData
      .filter(s => new Date(`${s.data}T23:59:59`) >= today)
      .sort((a,b) => new Date(a.data) - new Date(b.data));
      
    setSessions(upcoming);
    setConfirmations(confirmacoesData);
  };

  useEffect(() => {
    if (user) loadData();
    const interval = setInterval(() => setNow(new Date()), 60000);
    return () => clearInterval(interval);
  }, [user]);

  const handleConfirm = (sessionId, status) => {
    updateConfirmacaoStatus(sessionId, user.id, status);
    toast({ title: 'Sucesso', description: `Presença marcada como: ${status}` });
    loadData();
  };

  return (
    <AreaRestritaLayout>
      <div className="mb-6 flex items-center gap-4 bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
        <div className="bg-[#0a192f] p-4 rounded-xl shadow-inner"><Calendar className="w-8 h-8 text-[#ffd700]" /></div>
        <div>
          <h1 className="text-3xl font-extrabold text-[#0a192f] tracking-tight">Minhas Confirmações</h1>
          <p className="text-gray-500 font-medium mt-1">Gerencie sua presença nas próximas sessões</p>
        </div>
      </div>

      <div className="grid gap-6">
        {sessions.map(sessao => {
          const conf = confirmations.find(c => c.session_id === sessao.id);
          const status = conf ? conf.status : 'Pendente';
          const deadline = getConfirmacaoDeadline(sessao.data);
          const isAberta = now < deadline;
          
          let statusBadge = null;
          if (status === 'Confirmado') statusBadge = <span className="bg-green-100 text-green-800 px-3 py-1 rounded-full text-xs font-bold border border-green-200">Confirmado</span>;
          else if (status === 'Não Confirmado') statusBadge = <span className="bg-red-100 text-red-800 px-3 py-1 rounded-full text-xs font-bold border border-red-200">Não Comparecerá</span>;
          else statusBadge = <span className="bg-amber-100 text-amber-800 px-3 py-1 rounded-full text-xs font-bold border border-amber-200">Pendente</span>;

          return (
            <div key={sessao.id} className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-shadow">
              <div className="bg-gray-50 px-6 py-4 border-b border-gray-200 flex justify-between items-center">
                <div className="flex items-center gap-3">
                  <span className="text-sm font-bold text-gray-500 uppercase tracking-wide">
                    {new Date(`${sessao.data}T20:00:00`).toLocaleDateString('pt-BR')}
                  </span>
                  {statusBadge}
                </div>
                {!isAberta && <span className="text-xs font-bold text-red-600 bg-red-50 px-2 py-1 rounded border border-red-100">Fechada</span>}
              </div>
              
              <div className="p-6 grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="md:col-span-2 space-y-4">
                  <h3 className="text-xl font-bold text-[#0a192f] flex items-center gap-2">
                    <Building className="w-5 h-5 text-[#ffd700]" /> {sessao.descricao}
                  </h3>
                  <p className="flex items-center gap-2 text-gray-600"><MapPin className="w-4 h-4" /> {sessao.local}</p>
                  
                  {isAberta && (
                    <div className="flex items-center gap-2 text-sm font-medium text-amber-600 bg-amber-50 p-2 rounded-lg inline-flex border border-amber-100">
                      <Clock className="w-4 h-4" /> Prazo final: {deadline.toLocaleTimeString('pt-BR', {hour: '2-digit', minute:'2-digit'})} do dia {deadline.toLocaleDateString('pt-BR')}
                    </div>
                  )}
                </div>
                
                <div className="flex flex-col justify-center gap-3 border-t md:border-t-0 md:border-l border-gray-100 pt-4 md:pt-0 md:pl-6">
                  {isAberta ? (
                    <>
                      <Button onClick={() => handleConfirm(sessao.id, 'Confirmado')} className={`h-11 ${status === 'Confirmado' ? 'bg-green-700 hover:bg-green-800' : 'bg-green-600 hover:bg-green-700'} text-white font-bold flex items-center gap-2`}>
                        <CheckCircle className="w-4 h-4"/> Confirmar Presença
                      </Button>
                      <Button onClick={() => handleConfirm(sessao.id, 'Não Confirmado')} variant="outline" className={`h-11 ${status === 'Não Confirmado' ? 'border-red-500 text-red-700 bg-red-50' : 'border-gray-300 text-gray-700 hover:bg-red-50 hover:text-red-700 hover:border-red-300'} font-bold flex items-center gap-2`}>
                        <XCircle className="w-4 h-4"/> Não Comparecerei
                      </Button>
                    </>
                  ) : (
                    <div className="text-center text-gray-500 text-sm p-4 bg-gray-50 rounded-lg border border-gray-200 border-dashed">
                      Confirmações encerradas para esta sessão. Procure a chancelaria para justificativas.
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })}
        {sessions.length === 0 && (
          <div className="bg-white p-12 text-center rounded-xl border border-gray-200">
            <Calendar className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-bold text-gray-600">Nenhuma sessão futura encontrada.</h3>
          </div>
        )}
      </div>
    </AreaRestritaLayout>
  );
};

export default ConfirmacaoPresencaPage;