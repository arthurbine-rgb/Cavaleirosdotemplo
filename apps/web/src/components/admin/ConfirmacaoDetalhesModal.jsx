import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Users, Save, X, Edit3, CheckCircle, XCircle, HelpCircle } from 'lucide-react';
import { updateConfirmacaoStatus } from '@/utils/storageHelpers';

const ConfirmacaoDetalhesModal = ({ isOpen, onClose, session, obreiros, confirmacoes, onUpdate }) => {
  const [editingId, setEditingId] = useState(null);
  const [editData, setEditData] = useState({ status: '', observacoes: '' });

  if (!session) return null;

  const handleEdit = (obreiroId, currentStatus, currentObs) => {
    setEditingId(obreiroId);
    setEditData({ status: currentStatus, observacoes: currentObs || '' });
  };

  const handleSave = () => {
    updateConfirmacaoStatus(session.id, editingId, editData.status, editData.observacoes);
    setEditingId(null);
    onUpdate();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[800px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-[#0a192f] text-xl flex items-center gap-2">
            <Users className="w-5 h-5 text-[#ffd700]"/> Status de Confirmação: {session.descricao}
          </DialogTitle>
          <p className="text-sm text-gray-500">{new Date(session.data).toLocaleDateString('pt-BR')} - {session.local}</p>
        </DialogHeader>

        <div className="mt-4 border border-gray-200 rounded-lg overflow-hidden">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#0a192f] text-white sticky top-0">
              <tr>
                <th className="p-3 font-bold">Irmão</th>
                <th className="p-3 font-bold text-center">Status</th>
                <th className="p-3 font-bold">Observações</th>
                <th className="p-3 font-bold text-center">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {obreiros.map(o => {
                const conf = confirmacoes.find(c => c.obreiro_id === o.id);
                const status = conf ? conf.status : 'Pendente';
                const obs = conf ? conf.observacoes : '';
                const isEditing = editingId === o.id;

                const StatusIcon = {
                  'Confirmado': <CheckCircle className="w-4 h-4 text-green-600"/>,
                  'Não Confirmado': <XCircle className="w-4 h-4 text-red-600"/>,
                  'Pendente': <HelpCircle className="w-4 h-4 text-amber-600"/>,
                  'Ausente': <XCircle className="w-4 h-4 text-gray-500"/>
                }[status];

                return (
                  <tr key={o.id} className="hover:bg-gray-50">
                    <td className="p-3 font-medium text-gray-900">{o.nome}</td>
                    
                    <td className="p-3 text-center">
                      {isEditing ? (
                        <select 
                          value={editData.status} 
                          onChange={e => setEditData({...editData, status: e.target.value})}
                          className="p-1 border border-gray-300 rounded text-xs w-full"
                        >
                          <option value="Pendente">Pendente</option>
                          <option value="Confirmado">Confirmado</option>
                          <option value="Não Confirmado">Não Confirmado</option>
                          <option value="Ausente">Ausente (Pós-Sessão)</option>
                        </select>
                      ) : (
                        <div className="flex items-center justify-center gap-1">
                          {StatusIcon} <span className="text-xs font-bold">{status}</span>
                        </div>
                      )}
                    </td>
                    
                    <td className="p-3 text-xs text-gray-600">
                      {isEditing ? (
                        <input 
                          type="text" 
                          value={editData.observacoes} 
                          onChange={e => setEditData({...editData, observacoes: e.target.value})}
                          className="p-1 border border-gray-300 rounded w-full"
                          placeholder="Justificativa..."
                        />
                      ) : (
                        obs || '-'
                      )}
                    </td>
                    
                    <td className="p-3 text-center">
                      {isEditing ? (
                        <div className="flex justify-center gap-1">
                          <button onClick={handleSave} className="p-1 text-green-600 hover:bg-green-100 rounded" title="Salvar"><Save className="w-4 h-4"/></button>
                          <button onClick={() => setEditingId(null)} className="p-1 text-red-600 hover:bg-red-100 rounded" title="Cancelar"><X className="w-4 h-4"/></button>
                        </div>
                      ) : (
                        <button onClick={() => handleEdit(o.id, status, obs)} className="p-1 text-blue-600 hover:bg-blue-100 rounded transition-colors" title="Editar">
                          <Edit3 className="w-4 h-4"/>
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default ConfirmacaoDetalhesModal;