import React from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Mail, AlertCircle, Clock, RefreshCw } from 'lucide-react';

const EmailHistoryDetailModal = ({ email, isOpen, onClose, onResend }) => {
  if (!email) return null;

  const statusColor = {
    'pendente': 'text-amber-600 bg-amber-50',
    'enviado': 'text-green-600 bg-green-50',
    'erro': 'text-red-600 bg-red-50'
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-[#0a192f] text-xl flex items-center gap-2">
            <Mail className="w-5 h-5 text-[#ffd700]"/> Visualização do E-mail
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4 py-2">
          <div className="flex justify-between items-start">
            <div className="space-y-1">
              <p className="text-sm"><span className="text-gray-500 font-bold w-12 inline-block">Para:</span> <span className="font-medium text-[#0a192f]">{email.destinatario_nome} &lt;{email.destinatario_email}&gt;</span></p>
              <p className="text-sm"><span className="text-gray-500 font-bold w-12 inline-block">Data:</span> <span className="text-gray-700">{new Date(email.criado_em).toLocaleString('pt-BR')}</span></p>
              <p className="text-sm"><span className="text-gray-500 font-bold w-12 inline-block">Ref:</span> <span className="text-blue-600 font-mono text-xs">{email.id}</span></p>
            </div>
            <div className={`px-3 py-1 rounded-md text-xs font-bold uppercase ${statusColor[email.status]}`}>
              {email.status}
            </div>
          </div>

          {email.status === 'erro' && (
            <div className="bg-red-50 text-red-700 p-3 rounded-lg border border-red-100 flex items-start gap-2 text-sm">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5"/>
              <div>
                <span className="font-bold block">Erro no Envio (Tentativa {email.tentativas}/3)</span>
                {email.erro_mensagem}
              </div>
            </div>
          )}

          {email.status === 'enviado' && email.enviado_em && (
            <div className="text-xs text-green-600 flex items-center gap-1 font-medium bg-green-50 p-2 rounded-md">
              <Clock className="w-3 h-3"/> Concluído em: {new Date(email.enviado_em).toLocaleString('pt-BR')}
            </div>
          )}

          <div className="border border-gray-200 rounded-lg overflow-hidden flex flex-col">
            <div className="bg-gray-100 p-3 border-b border-gray-200">
              <p className="text-sm font-bold text-gray-800">Assunto: {email.assunto}</p>
            </div>
            <div 
              className="p-4 bg-white text-sm"
              dangerouslySetInnerHTML={{ __html: email.corpo }}
            />
          </div>
        </div>

        <DialogFooter className="gap-2 sm:gap-0 mt-2">
          <Button variant="outline" onClick={onClose} className="border-gray-200">Fechar</Button>
          {(email.status === 'erro' || email.status === 'pendente') && (
            <Button onClick={() => onResend(email.id)} className="bg-[#0a192f] text-[#ffd700] hover:bg-[#0a192f]/90 font-bold">
              <RefreshCw className="w-4 h-4 mr-2"/> Forçar Reenvio
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default EmailHistoryDetailModal;