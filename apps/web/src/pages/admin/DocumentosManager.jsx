import React, { useState, useEffect } from 'react';
import AreaRestritaLayout from '@/components/AreaRestritaLayout';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { FileText, Upload, Trash2, RefreshCw } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/lib/customSupabaseClient';
import { insertDocumento, deleteDocumento } from '@/utils/supabaseOperations';
import { useSupabaseSync } from '@/utils/SupabaseDataSync';

const TIPOS_DOC = ['Ata', 'Prancha', 'Decreto', 'Regulamento', 'Outros'];

const DocumentosManager = () => {
  const { toast } = useToast();
  const [documentos, setDocumentos] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const [formData, setFormData] = useState({
    nome: '', tipo: 'Ata', descricao: '', arquivo_url: '', arquivo_nome: '', criado_por: ''
  });

  const fetchDocs = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase.from('documentos').select('*').order('criado_em', {ascending: false});
      if(error) throw error;
      setDocumentos(data || []);
    } catch(err) {
      toast({title: 'Erro', description: err.message, variant: 'destructive'});
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchDocs(); }, []);
  useSupabaseSync('documentos', fetchDocs);

  const handleSave = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    const result = await insertDocumento(formData);
    setIsSubmitting(false);

    if (result.success) {
      toast({title: 'Sucesso', description: 'Documento salvo no Supabase!'});
      setIsModalOpen(false);
      setFormData({nome: '', tipo: 'Ata', descricao: '', arquivo_url: '', arquivo_nome: '', criado_por: ''});
      fetchDocs();
    } else {
      toast({title: 'Erro', description: `Falha: ${result.error}`, variant: 'destructive'});
    }
  };

  const handleDelete = async (id) => {
    if(window.confirm('Excluir este documento definitivamente do Supabase?')) {
      const result = await deleteDocumento(id);
      if(result.success) {
        toast({title: 'Removido', description: 'Documento excluído.'});
        fetchDocs();
      } else {
        toast({title: 'Erro', description: 'Erro ao excluir.', variant: 'destructive'});
      }
    }
  };

  return (
    <AreaRestritaLayout>
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2"><FileText className="w-6 h-6 text-primary"/> Documentos Supabase</h1>
        </div>
        <Button onClick={() => setIsModalOpen(true)} className="bg-[#0a192f] text-[#ffd700]">
          <Upload className="w-4 h-4 mr-2"/> Novo Documento
        </Button>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-gray-500"><RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2"/> Carregando Documentos...</div>
        ) : (
          <table className="w-full text-left">
            <thead className="bg-gray-50 border-b">
              <tr><th className="p-4">Nome</th><th className="p-4">Tipo</th><th className="p-4">Link</th><th className="p-4 text-right">Ações</th></tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {documentos.map(d => (
                <tr key={d.id} className="hover:bg-gray-50">
                  <td className="p-4 font-bold">{d.nome}</td>
                  <td className="p-4">{d.tipo}</td>
                  <td className="p-4 text-sm text-blue-600"><a href={d.arquivo_url} target="_blank" rel="noreferrer">Baixar</a></td>
                  <td className="p-4 text-right">
                    <button onClick={()=>handleDelete(d.id)} className="p-2 text-red-600 hover:bg-red-50 rounded"><Trash2 className="w-4 h-4"/></button>
                  </td>
                </tr>
              ))}
              {documentos.length === 0 && <tr><td colSpan="4" className="p-6 text-center text-gray-500">Nenhum documento.</td></tr>}
            </tbody>
          </table>
        )}
      </div>

      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent className="sm:max-w-[500px] bg-white">
          <DialogHeader><DialogTitle>Inserir Documento (Nuvem)</DialogTitle></DialogHeader>
          <form onSubmit={handleSave} className="space-y-4">
            <div><label className="block text-sm font-bold mb-1">Nome *</label><input type="text" required value={formData.nome} onChange={e=>setFormData({...formData, nome: e.target.value})} className="w-full p-2 border rounded-md"/></div>
            <div><label className="block text-sm font-bold mb-1">Tipo *</label>
              <select required value={formData.tipo} onChange={e=>setFormData({...formData, tipo: e.target.value})} className="w-full p-2 border rounded-md">
                {TIPOS_DOC.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
            <div><label className="block text-sm font-bold mb-1">Extensão/Nome Físico *</label><input type="text" required value={formData.arquivo_nome} onChange={e=>setFormData({...formData, arquivo_nome: e.target.value})} className="w-full p-2 border rounded-md"/></div>
            <div><label className="block text-sm font-bold mb-1">URL (Bucket) *</label><input type="text" required value={formData.arquivo_url} onChange={e=>setFormData({...formData, arquivo_url: e.target.value})} className="w-full p-2 border rounded-md"/></div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={()=>setIsModalOpen(false)}>Cancelar</Button>
              <Button type="submit" disabled={isSubmitting} className="bg-[#0a192f] text-[#ffd700]">{isSubmitting ? 'Salvando...' : 'Salvar'}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </AreaRestritaLayout>
  );
};

export default DocumentosManager;