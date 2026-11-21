import React, { useState, useEffect, useContext } from 'react';
import AreaRestritaLayout from '@/components/AreaRestritaLayout';
import { getStorageData, addItem, updateItem, deleteItem, getNextDuplaInRotation, getLastSessionForDupla } from '@/utils/storageHelpers';
import { canEdit, canDelete } from '@/utils/permissionsHelper';
import { AuthContext } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Plus, Edit, Trash2, Users, Calendar, ArrowRight } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';

const DuplasAgapeManager = () => {
  const { user } = useContext(AuthContext);
  const { toast } = useToast();
  
  const [duplas, setDuplas] = useState([]);
  const [obreiros, setObreiros] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [nextDupla, setNextDupla] = useState(null);
  
  const [formData, setFormData] = useState({
    id: null, obreiro1_id: '', obreiro2_id: '', ordem: 1, status: 'Ativo'
  });

  const hasEditPerm = canEdit(user?.cargo, 'duplas');
  const hasDeletePerm = canDelete(user?.cargo, 'duplas');

  useEffect(() => { loadData(); }, []);

  const loadData = () => {
    setObreiros(getStorageData('obreiros').filter(o => o.status === 'Ativo'));
    const loadedDuplas = getStorageData('duplas_agape').sort((a,b) => a.ordem - b.ordem);
    setDuplas(loadedDuplas);
    
    const next = getNextDuplaInRotation();
    setNextDupla(next);
  };

  const handleSave = (e) => {
    e.preventDefault();
    if(formData.obreiro1_id === formData.obreiro2_id) {
      toast({title: 'Erro', description: 'Selecione irmãos diferentes para a dupla.', variant: 'destructive'});
      return;
    }

    if(formData.id) {
      updateItem('duplas_agape', formData.id, formData);
      toast({title: 'Sucesso', description: 'Dupla atualizada.'});
    } else {
      addItem('duplas_agape', formData);
      toast({title: 'Sucesso', description: 'Dupla de ágape criada com sucesso!'});
    }
    setIsModalOpen(false);
    loadData();
  };

  const handleDelete = (id) => {
    if(window.confirm('Excluir esta dupla? O histórico em sessões passadas não será afetado, mas ela não aparecerá mais como opção.')) {
      deleteItem('duplas_agape', id);
      toast({title: 'Removido', description: 'Registro excluído.'});
      loadData();
    }
  };

  const getObreiroName = (id) => obreiros.find(o => o.id === id)?.nome || 'Não encontrado';

  return (
    <AreaRestritaLayout>
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2"><Users className="w-6 h-6 text-[#0a192f]"/> Escala de Ágapes (Duplas)</h1>
          <p className="text-gray-500 text-sm">Gerencie o rodízio de irmãos responsáveis</p>
        </div>
        {hasEditPerm && (
          <Button onClick={() => { setFormData({id: null, obreiro1_id: '', obreiro2_id: '', ordem: duplas.length + 1, status: 'Ativo'}); setIsModalOpen(true); }} className="bg-[#0a192f] text-[#ffd700] hover:bg-[#0a192f]/90">
            <Plus className="w-4 h-4 mr-2"/> Nova Dupla
          </Button>
        )}
      </div>

      {nextDupla && (
        <div className="bg-gradient-to-r from-blue-50 to-[#0a192f]/10 p-4 rounded-xl border border-blue-200 mb-6 flex items-center justify-between shadow-sm">
          <div className="flex items-center gap-4">
            <div className="bg-blue-600 text-white p-3 rounded-lg"><ArrowRight className="w-6 h-6"/></div>
            <div>
              <p className="text-sm font-bold text-blue-800 uppercase tracking-wider">Próxima Dupla na Escala</p>
              <p className="text-lg font-bold text-gray-900">{getObreiroName(nextDupla.obreiro1_id)} & {getObreiroName(nextDupla.obreiro2_id)}</p>
            </div>
          </div>
        </div>
      )}

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="p-4 text-sm font-bold text-gray-700 w-20">Ordem</th>
                <th className="p-4 text-sm font-bold text-gray-700">Dupla Responsável</th>
                <th className="p-4 text-sm font-bold text-gray-700">Última Sessão</th>
                <th className="p-4 text-sm font-bold text-gray-700">Status</th>
                <th className="p-4 text-sm font-bold text-gray-700 text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {duplas.map(d => {
                const lastSession = getLastSessionForDupla(d.id);
                return (
                  <tr key={d.id} className="hover:bg-gray-50">
                    <td className="p-4 font-bold text-lg text-gray-400">#{d.ordem}</td>
                    <td className="p-4">
                      <div className="font-semibold text-gray-900">{getObreiroName(d.obreiro1_id)}</div>
                      <div className="font-semibold text-gray-900">& {getObreiroName(d.obreiro2_id)}</div>
                    </td>
                    <td className="p-4 text-sm text-gray-600">
                      {lastSession ? (
                        <span className="flex items-center gap-1"><Calendar className="w-4 h-4"/> {new Date(lastSession).toLocaleDateString('pt-BR')}</span>
                      ) : (
                        <span className="italic text-gray-400">Nenhuma</span>
                      )}
                    </td>
                    <td className="p-4">
                      <span className={`px-2 py-1 rounded text-xs font-bold ${d.status === 'Ativo' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                        {d.status}
                      </span>
                    </td>
                    <td className="p-4 text-right">
                      {hasEditPerm && <button onClick={()=> {setFormData(d); setIsModalOpen(true);}} className="p-2 text-blue-600 hover:bg-blue-50 rounded"><Edit className="w-4 h-4"/></button>}
                      {hasDeletePerm && <button onClick={()=> handleDelete(d.id)} className="p-2 text-red-600 hover:bg-red-50 rounded"><Trash2 className="w-4 h-4"/></button>}
                    </td>
                  </tr>
                );
              })}
              {duplas.length === 0 && <tr><td colSpan="5" className="p-8 text-center text-gray-500">Nenhuma dupla configurada.</td></tr>}
            </tbody>
          </table>
        </div>
      </div>

      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent className="sm:max-w-[500px] bg-white">
          <DialogHeader><DialogTitle>{formData.id ? 'Editar Dupla' : 'Nova Dupla'}</DialogTitle></DialogHeader>
          <form onSubmit={handleSave} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-bold mb-1 text-gray-700">Ordem na Escala *</label>
                <input type="number" required min="1" value={formData.ordem} onChange={e=>setFormData({...formData, ordem: parseInt(e.target.value) || 1})} className="w-full p-2 border border-gray-300 rounded-md text-gray-900 bg-white focus:ring-2 focus:ring-[#0a192f]"/>
              </div>
              <div>
                <label className="block text-sm font-bold mb-1 text-gray-700">Status *</label>
                <select value={formData.status} onChange={e=>setFormData({...formData, status: e.target.value})} className="w-full p-2 border border-gray-300 rounded-md text-gray-900 bg-white focus:ring-2 focus:ring-[#0a192f]">
                  <option value="Ativo">Ativo</option>
                  <option value="Inativo">Inativo</option>
                </select>
              </div>
            </div>
            <div className="p-4 bg-gray-50 border border-gray-200 rounded-lg space-y-4">
              <div>
                <label className="block text-sm font-bold mb-1 text-gray-700">Irmão 1 *</label>
                <select required value={formData.obreiro1_id} onChange={e=>setFormData({...formData, obreiro1_id: e.target.value})} className="w-full p-2 border border-gray-300 rounded-md text-gray-900 bg-white focus:ring-2 focus:ring-[#0a192f]">
                  <option value="">-- Selecione o primeiro irmão --</option>
                  {obreiros.map(o => <option key={o.id} value={o.id}>{o.nome}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-bold mb-1 text-gray-700">Irmão 2 *</label>
                <select required value={formData.obreiro2_id} onChange={e=>setFormData({...formData, obreiro2_id: e.target.value})} className="w-full p-2 border border-gray-300 rounded-md text-gray-900 bg-white focus:ring-2 focus:ring-[#0a192f]">
                  <option value="">-- Selecione o segundo irmão --</option>
                  {obreiros.map(o => <option key={o.id} value={o.id}>{o.nome}</option>)}
                </select>
              </div>
            </div>
            <DialogFooter className="pt-2">
              <Button type="button" variant="outline" onClick={()=>setIsModalOpen(false)}>Cancelar</Button>
              <Button type="submit" className="bg-[#0a192f] text-[#ffd700] hover:bg-[#0a192f]/90">Salvar Dupla</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </AreaRestritaLayout>
  );
};

export default DuplasAgapeManager;