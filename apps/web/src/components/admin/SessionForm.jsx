import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { SESSION_TYPES, SESSION_TYPE_COLORS } from '@/utils/storageHelpers';
import { Save, X, Info } from 'lucide-react';
import { insertSessao, updateSessao } from '@/utils/supabaseOperations';
import { supabase } from '@/lib/customSupabaseClient';

const SessionForm = ({ initialData, onSave, onCancel, readOnly = false }) => {
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const [formData, setFormData] = useState({
    data: '',
    hora: '20:00',
    tipo: 'Reunião Ordinária',
    descricao: '',
    local: '',
    observacoes: '',
    dupla_agape_id: ''
  });

  useEffect(() => {
    if (initialData && initialData.session) {
      setFormData({
        data: initialData.session.data || '',
        hora: initialData.session.hora || '20:00',
        tipo: initialData.session.tipo || 'Reunião Ordinária',
        descricao: initialData.session.descricao || '',
        local: initialData.session.local || '',
        observacoes: initialData.session.observacoes || '',
        dupla_agape_id: initialData.session.dupla_agape_id || ''
      });
    }
  }, [initialData]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (readOnly) return;
    
    if (!formData.data || !formData.descricao || !formData.local || !formData.tipo) {
      toast({ title: 'Erro', description: 'Preencha os campos obrigatórios da sessão.', variant: 'destructive' });
      return;
    }
    
    setIsSubmitting(true);

    const sessionData = {
      data: formData.data,
      hora: formData.hora,
      tipo: formData.tipo,
      descricao: formData.descricao,
      local: formData.local,
      observacoes: formData.observacoes,
      dupla_agape_id: formData.dupla_agape_id || null
    };

    let result;
    if (initialData?.session?.id) {
      result = await updateSessao(initialData.session.id, sessionData);
    } else {
      result = await insertSessao(sessionData);
    }

    setIsSubmitting(false);

    if (result.success) {
      toast({ title: 'Sucesso', description: 'Sessão salva com sucesso no Supabase!' });
      if (onSave) onSave();
    } else {
      toast({ title: 'Erro', description: `Erro ao salvar: ${result.error}`, variant: 'destructive' });
    }
  };

  return (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
      <h2 className="text-2xl font-bold text-[#0a192f] mb-6">
        {readOnly ? 'Detalhes da Sessão' : (initialData?.session ? 'Editar Sessão' : 'Nova Sessão')}
      </h2>
      
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-1">Data da Sessão *</label>
            <input disabled={readOnly} type="date" required value={formData.data} onChange={e=>setFormData({...formData, data: e.target.value})} className="w-full p-2.5 border border-gray-300 rounded-lg bg-gray-50 focus:bg-white focus:ring-2 focus:ring-[#0a192f] text-gray-900 disabled:opacity-70 disabled:cursor-not-allowed" />
          </div>
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-1">Horário *</label>
            <input disabled={readOnly} type="time" required value={formData.hora} onChange={e=>setFormData({...formData, hora: e.target.value})} className="w-full p-2.5 border border-gray-300 rounded-lg bg-gray-50 focus:bg-white focus:ring-2 focus:ring-[#0a192f] text-gray-900 disabled:opacity-70 disabled:cursor-not-allowed" />
          </div>
          
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-1">Tipo de Sessão *</label>
            <div className="relative">
              <select disabled={readOnly} required value={formData.tipo} onChange={e=>setFormData({...formData, tipo: e.target.value})} className="w-full p-2.5 pl-10 border border-gray-300 rounded-lg bg-white focus:ring-2 focus:ring-[#0a192f] text-gray-900 appearance-none disabled:opacity-70 disabled:cursor-not-allowed disabled:bg-gray-50">
                {SESSION_TYPES.map(type => (
                  <option key={type} value={type}>{type}</option>
                ))}
              </select>
              <div className={`absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 rounded-full ${SESSION_TYPE_COLORS[formData.tipo] || 'bg-gray-400'}`}></div>
            </div>
          </div>

          <div>
            <label className="block text-sm font-bold text-gray-700 mb-1">Descrição Curta / Título *</label>
            <input disabled={readOnly} type="text" required value={formData.descricao} onChange={e=>setFormData({...formData, descricao: e.target.value})} placeholder="Ex: Sessão Magna de Iniciação" className="w-full p-2.5 border border-gray-300 rounded-lg bg-gray-50 focus:bg-white focus:ring-2 focus:ring-[#0a192f] text-gray-900 disabled:opacity-70 disabled:cursor-not-allowed" />
          </div>
          
          <div className="md:col-span-2">
            <label className="block text-sm font-bold text-gray-700 mb-1">Local *</label>
            <input disabled={readOnly} type="text" required value={formData.local} onChange={e=>setFormData({...formData, local: e.target.value})} placeholder="Ex: Templo Cavaleiros do Templo" className="w-full p-2.5 border border-gray-300 rounded-lg bg-gray-50 focus:bg-white focus:ring-2 focus:ring-[#0a192f] text-gray-900 disabled:opacity-70 disabled:cursor-not-allowed" />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6">
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-1">ID Dupla Ágape (Opcional, UUID)</label>
            <input disabled={readOnly} type="text" value={formData.dupla_agape_id} onChange={e=>setFormData({...formData, dupla_agape_id: e.target.value})} className="w-full p-2.5 border border-gray-300 rounded-lg bg-gray-50 focus:bg-white focus:ring-2 focus:ring-[#0a192f] text-gray-900 disabled:opacity-70 disabled:cursor-not-allowed" />
          </div>
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-1">Observações Internas</label>
            <textarea disabled={readOnly} rows="3" value={formData.observacoes} onChange={e=>setFormData({...formData, observacoes: e.target.value})} className="w-full p-2.5 border border-gray-300 rounded-lg bg-gray-50 focus:bg-white focus:ring-2 focus:ring-[#0a192f] text-gray-900 disabled:opacity-70 disabled:cursor-not-allowed"></textarea>
          </div>
        </div>

        <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
          <Button type="button" variant="outline" onClick={onCancel} className="text-gray-600 border-gray-300 hover:bg-gray-50">
            <X className="w-4 h-4 mr-2"/> {readOnly ? 'Voltar' : 'Cancelar'}
          </Button>
          {!readOnly && (
            <Button type="submit" disabled={isSubmitting} className="bg-[#0a192f] text-[#ffd700] hover:bg-[#0a192f]/90 font-bold">
              <Save className="w-4 h-4 mr-2"/> {isSubmitting ? 'Salvando...' : 'Salvar Sessão'}
            </Button>
          )}
        </div>
      </form>
    </div>
  );
};

export default SessionForm;