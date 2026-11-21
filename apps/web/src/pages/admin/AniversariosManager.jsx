import React, { useState, useEffect } from 'react';
import AreaRestritaLayout from '@/components/AreaRestritaLayout';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Plus, Trash2, Edit, RefreshCw } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/lib/customSupabaseClient';
import { insertAniversario, updateAniversario, deleteAniversario } from '@/utils/supabaseOperations';
import { useSupabaseSync } from '@/utils/SupabaseDataSync';

const TIPOS_ANIVERSARIO = ['Nascimento', 'Iniciação', 'Casamento', 'Cunhada', 'Sobrinhos', 'Outro'];

const AniversariosManager = () => {
  const { toast } = useToast();
  const [aniversarios, setAniversarios] = useState([]);
  const [obreiros, setObreiros] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const [formData, setFormData] = useState({
    id: null, obreiro_id: '', tipo: 'Nascimento', data: '', descricao: ''
  });

  const fetchData = async () => {
    setLoading(true);
    try {
      const [resAniv, resObs] = await Promise.all([
        supabase.from('aniversarios').select('*').order('data'),
        supabase.from('obreiros').select('id, nome')
      ]);
      setAniversarios(resAniv.data || []);
      setObreiros(resObs.data || []);
    } catch(err) {
      toast({title: 'Erro', description: err.message, variant: 'destructive'});
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);
  useSupabaseSync('aniversarios', fetchData);

  const getObreiroName = (id) => obreiros.find(o => o.id === id)?.nome || 'Desconhecido';

  const handleSave = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    const payload = {
      obreiro_id: formData.obreiro_id || null,
      tipo: formData.tipo,
      data: formData.data || null,
      descricao: formData.descricao
    };

    const result = formData.id ? await updateAniversario(formData.id, payload) : await insertAniversario(payload);
    setIsSubmitting(false);

    if (result.success) {
      toast({title: 'Sucesso', description: 'Registro salvo na nuvem.'});
      setIsModalOpen(false);
      fetchData();
    } else {
      toast({title: 'Erro', description: result.error, variant: 'destructive'});
    }
  };

  const handleDelete = async (id) => {
    if(window.confirm('Excluir este aniversário?')) {
      const result = await deleteAniversario(id);
      if(result.success) fetchData();
    }
  };

  return (
    <AreaRestritaLayout>
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Aniversários (Supabase)</h1>
        </div>
        <Button onClick={() => { setFormData({id: null, obreiro_id: '', tipo: 'Outro', data: '', descricao: ''}); setIsModalOpen(true); }} className="bg-[#0a192f] text-[#ffd700]">
          <Plus className="w-4 h-4 mr-2"/> Novo
        </Button>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-gray-500"><RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2"/> Carregando...</div>
        ) : (
          <table className="w-full text-left">
            <thead className="bg-gray-50 border-b">
              <tr><th className="p-4">Irmão</th><th className="p-4">Tipo</th><th className="p-4">Data</th><th className="p-4 text-right">Ações</th></tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {aniversarios.map(a => (
                <tr key={a.id} className="hover:bg-gray-50">
                  <td className="p-4 font-bold">{getObreiroName(a.obreiro_id)}</td>
                  <td className="p-4">{a.tipo}</td>
                  <td className="p-4">{a.data ? new Date(a.data).toLocaleDateString('pt-BR') : '-'}</td>
                  <td className="p-4 text-right">
                    <button onClick={()=>handleDelete(a.id)} className="p-2 text-red-600"><Trash2 className="w-4 h-4"/></button>
                  </td>
                </tr>
              ))}
              {aniversarios.length === 0 && <tr><td colSpan="4" className="p-6 text-center text-gray-500">Nenhum registro.</td></tr>}
            </tbody>
          </table>
        )}
      </div>

      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent className="sm:max-w-[425px] bg-white">
          <DialogHeader><DialogTitle>{formData.id ? 'Editar' : 'Novo Registro'}</DialogTitle></DialogHeader>
          <form onSubmit={handleSave} className="space-y-4">
            <div>
              <label className="block text-sm font-bold mb-1">Irmão</label>
              <select required value={formData.obreiro_id} onChange={e=>setFormData({...formData, obreiro_id: e.target.value})} className="w-full p-2 border rounded-md">
                <option value="">Selecione...</option>
                {obreiros.map(o => <option key={o.id} value={o.id}>{o.nome}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-bold mb-1">Tipo</label>
              <select required value={formData.tipo} onChange={e=>setFormData({...formData, tipo: e.target.value})} className="w-full p-2 border rounded-md">
                {TIPOS_ANIVERSARIO.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
            <div><label className="block text-sm font-bold mb-1">Data</label><input type="date" required value={formData.data} onChange={e=>setFormData({...formData, data: e.target.value})} className="w-full p-2 border rounded-md"/></div>
            <div><label className="block text-sm font-bold mb-1">Descrição</label><input type="text" value={formData.descricao} onChange={e=>setFormData({...formData, descricao: e.target.value})} className="w-full p-2 border rounded-md"/></div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={()=>setIsModalOpen(false)}>Cancelar</Button>
              <Button type="submit" disabled={isSubmitting} className="bg-[#0a192f] text-[#ffd700]">Salvar</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </AreaRestritaLayout>
  );
};

export default AniversariosManager;