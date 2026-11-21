import React from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Clock, MapPin, AlignLeft, Calendar as CalendarIcon } from 'lucide-react';
import CalendarioIntegracoes from './CalendarioIntegracoes';
import { formatToDDMM } from '@/utils/dateUtils';

const SessaoDetalhesModal = ({ isOpen, onClose, session }) => {
  if (!session) return null;

  const typeColorMap = {
    'Reunião Ordinária': 'bg-blue-100 text-blue-800 border-blue-200',
    'Reunião Extraordinária': 'bg-amber-100 text-amber-800 border-amber-200',
    'Sessão Magna': 'bg-emerald-100 text-emerald-800 border-emerald-200',
    'Feriado': 'bg-red-100 text-red-800 border-red-200',
  };
  const badgeClass = typeColorMap[session.tipo] || 'bg-gray-100 text-gray-800 border-gray-200';

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-[500px] bg-white rounded-2xl shadow-xl border-0 p-0 overflow-hidden">
        <div className="bg-[#0a192f] p-6 text-white">
          <span className={`inline-block px-3 py-1 rounded-full text-xs font-bold border mb-3 ${badgeClass} bg-opacity-90`}>
            {session.tipo}
          </span>
          <DialogTitle className="text-2xl font-bold text-white mb-1">
            {session.descricao}
          </DialogTitle>
          <DialogDescription className="text-gray-300">
            Detalhes da sessão
          </DialogDescription>
        </div>

        <div className="p-6 space-y-5">
          <div className="flex items-start gap-4">
            <div className="p-2 bg-blue-50 text-blue-600 rounded-lg shrink-0">
              <CalendarIcon className="w-5 h-5" />
            </div>
            <div>
              <p className="text-sm font-bold text-gray-500 uppercase">Data</p>
              <p className="font-semibold text-gray-900">{formatToDDMM(session.data)}</p>
            </div>
          </div>

          {session.hora && (
            <div className="flex items-start gap-4">
              <div className="p-2 bg-amber-50 text-amber-600 rounded-lg shrink-0">
                <Clock className="w-5 h-5" />
              </div>
              <div>
                <p className="text-sm font-bold text-gray-500 uppercase">Horário</p>
                <p className="font-semibold text-gray-900">{session.hora}</p>
              </div>
            </div>
          )}

          {session.local && (
            <div className="flex items-start gap-4">
              <div className="p-2 bg-emerald-50 text-emerald-600 rounded-lg shrink-0">
                <MapPin className="w-5 h-5" />
              </div>
              <div>
                <p className="text-sm font-bold text-gray-500 uppercase">Local</p>
                <p className="font-semibold text-gray-900">{session.local}</p>
              </div>
            </div>
          )}

          {session.observacoes && (
            <div className="flex items-start gap-4">
              <div className="p-2 bg-gray-50 text-gray-600 rounded-lg shrink-0">
                <AlignLeft className="w-5 h-5" />
              </div>
              <div className="w-full">
                <p className="text-sm font-bold text-gray-500 uppercase">Observações</p>
                <p className="text-sm text-gray-700 bg-gray-50 p-3 rounded-lg mt-1 border border-gray-100">
                  {session.observacoes}
                </p>
              </div>
            </div>
          )}

          <div className="mt-4">
            <p className="text-xs font-bold text-gray-500 uppercase mb-2">Adicionar ao seu Calendário</p>
            <CalendarioIntegracoes session={session} />
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default SessaoDetalhesModal;