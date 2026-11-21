import React from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Calendar, Clock, AlertCircle, CheckCircle } from 'lucide-react';

const EmailReminderDetailModal = ({ reminder, session, isOpen, onClose, onCancel }) => {
  if (!reminder || !session) return null;

  const typeMap = {
    '5_dias': '5 Dias Antes',
    '1_dia': '1 Dia Antes',
    '6_horas': '6 Horas Antes'
  };

  const statusColor = {
    'pendente': 'text-amber-600 bg-amber-50',
    'enviado': 'text-green-600 bg-green-50',
    'erro': 'text-red-600 bg-red-50'
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle className="text-[#0a192f] text-xl flex items-center gap-2">
            <Calendar className="w-5 h-5 text-[#ffd700]"/> Detalhes do Agendamento
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-gray-50 p-3 rounded-lg border border-gray-100">
              <span className="text-xs text-gray-500 font-bold uppercase tracking-wider block mb-1">Sessão</span>
              <p className="font-semibold text-sm text-[#0a192f]">{session.descricao}</p>
              <p className="text-xs text-gray-500 mt-1">{new Date(session.data).toLocaleDateString('pt-BR')}</p>
            </div>
            
            <div className="bg-gray-50 p-3 rounded-lg border border-gray-100">
              <span className="text-xs text-gray-500 font-bold uppercase tracking-wider block mb-1">Tipo Lembrete</span>
              <p className="font-semibold text-sm text-[#0a192f]">{typeMap[reminder.tipo_lembrete]}</p>
            </div>
          </div>

          <div className="bg-gray-50 p-3 rounded-lg border border-gray-100 flex items-center justify-between">
            <div>
              <span className="text-xs text-gray-500 font-bold uppercase tracking-wider block mb-1 flex items-center gap-1">
                <Clock className="w-3 h-3"/> Agendado Para
              </span>
              <p className="font-semibold text-sm text-[#0a192f]">
                {new Date(reminder.data_envio_agendada).toLocaleString('pt-BR')}
              </p>
            </div>
            <div className={`px-3 py-1 rounded-full text-xs font-bold uppercase ${statusColor[reminder.status]}`}>
              {reminder.status}
            </div>
          </div>

          {reminder.status === 'enviado' && reminder.data_envio_real && (
            <div className="flex items-center gap-2 text-sm text-green-700 bg-green-50 p-3 rounded-lg border border-green-100">
              <CheckCircle className="w-4 h-4"/> 
              Enviado em: {new Date(reminder.data_envio_real).toLocaleString('pt-BR')}
            </div>
          )}

          <div className="text-sm text-gray-500 border-t border-gray-100 pt-4 mt-2">
            <p className="flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-blue-500 shrink-0 mt-0.5"/>
              Este lembrete será enviado para todos os irmãos com status "Ativo" e e-mail cadastrado no sistema no momento do envio.
            </p>
          </div>
        </div>

        <DialogFooter className="gap-2 sm:gap-0">
          <Button variant="outline" onClick={onClose} className="border-gray-200">Fechar</Button>
          {reminder.status === 'pendente' && (
            <Button variant="destructive" onClick={() => onCancel(reminder.id)} className="font-bold">
              Cancelar Lembrete
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default EmailReminderDetailModal;