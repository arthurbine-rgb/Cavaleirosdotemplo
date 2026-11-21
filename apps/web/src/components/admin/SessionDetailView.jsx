import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Calendar, MapPin, FileText, Users, DollarSign, Edit, CheckSquare, ArrowLeft } from 'lucide-react';
import { getDuplaById, getStorageData } from '@/utils/storageHelpers';

const SessionDetailView = ({ session, agape, presencas, onEdit, onPresence, onBack }) => {
  const [duplaInfo, setDuplaInfo] = useState(null);

  useEffect(() => {
    if (session?.dupla_id || agape?.dupla_id) {
      const dId = session.dupla_id || agape.dupla_id;
      const dupla = getDuplaById(dId);
      if (dupla) {
        const obreiros = getStorageData('obreiros');
        const o1 = obreiros.find(o => o.id === dupla.obreiro1_id);
        const o2 = obreiros.find(o => o.id === dupla.obreiro2_id);
        setDuplaInfo({ o1, o2 });
      }
    }
  }, [session, agape]);

  if (!session) return null;

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
      <div className="bg-[#0a192f] p-6 text-white flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-[#ffd700]">{session.descricao}</h2>
          <p className="text-blue-200 flex items-center gap-2 mt-1">
            <Calendar className="w-4 h-4"/> {new Date(session.data).toLocaleDateString('pt-BR')}
          </p>
        </div>
        <Button onClick={onBack} variant="outline" className="border-blue-400 text-blue-100 hover:bg-blue-800 hover:text-white">
          <ArrowLeft className="w-4 h-4 mr-2"/> Voltar
        </Button>
      </div>

      <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="space-y-6">
          <div>
            <h3 className="text-lg font-bold text-gray-800 border-b pb-2 mb-4 flex items-center gap-2">
              <FileText className="w-5 h-5 text-blue-600"/> Detalhes da Sessão
            </h3>
            <div className="space-y-3">
              <p className="flex items-start gap-3"><MapPin className="w-5 h-5 text-gray-400 shrink-0"/><span className="text-gray-700 font-medium">{session.local}</span></p>
              {session.observacoes && (
                <div className="bg-gray-50 p-4 rounded-lg text-sm text-gray-600 border border-gray-200">
                  <span className="font-bold text-gray-700 block mb-1">Observações Internas:</span>
                  {session.observacoes}
                </div>
              )}
            </div>
          </div>

          <div>
             <h3 className="text-lg font-bold text-gray-800 border-b pb-2 mb-4 flex items-center gap-2">
              <CheckSquare className="w-5 h-5 text-green-600"/> Frequência
            </h3>
            <div className="bg-green-50 text-green-800 p-4 rounded-lg font-bold flex justify-between items-center border border-green-100">
              <span>Membros Presentes:</span>
              <span className="text-2xl">{presencas?.filter(p => p.status === 'Presente').length || 0}</span>
            </div>
            <Button onClick={onPresence} className="w-full mt-3 bg-green-600 hover:bg-green-700 text-white font-bold">
              <CheckSquare className="w-4 h-4 mr-2"/> Gerenciar Presenças
            </Button>
          </div>
        </div>

        <div>
          <h3 className="text-lg font-bold text-gray-800 border-b pb-2 mb-4 flex items-center gap-2">
            <Users className="w-5 h-5 text-amber-500"/> Ágape Vinculado
          </h3>
          {agape || session.dupla_id ? (
            <div className="bg-amber-50 p-5 rounded-xl border border-amber-100 space-y-4">
              <div className="mb-4">
                <span className="block text-gray-500 font-medium text-sm mb-2">Dupla Responsável:</span>
                {duplaInfo ? (
                   <div className="font-bold text-[#0a192f] flex flex-col gap-1 bg-white p-3 rounded border border-amber-200 shadow-sm">
                     <span>• {duplaInfo.o1?.nome || 'Irmão não encontrado'}</span>
                     <span>• {duplaInfo.o2?.nome || 'Irmão não encontrado'}</span>
                   </div>
                ) : (
                  <span className="font-bold text-gray-400 italic">Nenhuma dupla selecionada</span>
                )}
              </div>
              
              <div className="border-t border-amber-200 pt-4 flex justify-between items-center">
                <span className="font-bold text-amber-800 flex items-center gap-1">
                  <DollarSign className="w-4 h-4"/> Valor Total
                </span>
                <span className="text-xl font-bold text-green-700">
                  R$ {Number(agape?.valor_total || 0).toFixed(2).replace('.', ',')}
                </span>
              </div>
            </div>
          ) : (
            <p className="text-gray-500 italic">Nenhum ágape vinculado a esta sessão.</p>
          )}
          
          <Button onClick={onEdit} className="w-full mt-6 bg-[#0a192f] text-[#ffd700] hover:bg-[#0a192f]/90 font-bold">
            <Edit className="w-4 h-4 mr-2"/> Editar Sessão / Ágape
          </Button>
        </div>
      </div>
    </div>
  );
};

export default SessionDetailView;