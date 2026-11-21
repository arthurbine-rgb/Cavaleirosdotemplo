import React, { useState, useEffect, useContext } from 'react';
import AreaRestritaLayout from '@/components/AreaRestritaLayout';
import { canEdit, canDelete } from '@/utils/permissionsHelper';
import { AuthContext } from '@/contexts/AuthContext';
import { supabase } from '@/lib/customSupabaseClient';
import { insertAgape, updateAgape, deleteAgape } from '@/utils/supabaseOperations';
import { useSupabaseSync } from '@/utils/SupabaseDataSync';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Utensils, Calendar, Plus, Edit, Trash2, Download, Users, RefreshCw } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { generateAgapeReportPDF, downloadPDF, generateFilename } from '@/utils/pdfGenerationUtils';

const initialForm = { data: '', descricao: '', local: '', dupla_id: '', valor_total: '', observacoes: '' };

const AgapesManager = () => {
  const { user } = useContext(AuthContext);
  const [agapes, setAgapes] = useState([]);
  const [duplas, setDuplas] = useState([]);
  const [obreiros, setObreiros] = useState([]);
  
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState(initialForm);
  const [isEditing, setIsEditing] = useState(false);
  const [currentId, setCurrentId] = useState(null);
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);
  const { toast } = useToast();

  const hasEditPerm = canEdit(user?.cargo, 'ágapes');
  const hasDeletePerm = canDelete(user?.cargo, 'ágapes');

  const fetchDados = async () => {
    setLoading(true);
    try {
      const [resAgapes, resDuplas, resObreiros] = await Promise.all([
        supabase.from('agapes').select('*').order('data', {ascending: false}),
        supabase.from('duplas_agape').select('*'),
        supabase.from('obreiros').select('id, nome')
      ]);
      setAgapes(resAgapes.data || []);
      setDuplas(resDuplas.data || []);
      setObreiros(resObreiros.data || []);
    } catch(err) {
      toast({title: 'Erro ao buscar dados', description: err.message, variant: 'destructive'});
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchDados(); }, []);
  useSupabaseSync('agapes', fetchDados);

  const getObreiroName = (id) => obreiros.find(ob => ob.id === id)?.nome || 'Não informado';
  
  const getDuplaNames = (duplaId) => {
    const dupla = duplas.find(d => d.id === duplaId);
    if(!dupla) return 'Não definida';
    return `${getObreiroName(dupla.obreiro1_id)} & ${getObreiroName(dupla.obreiro2_id)}`;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = {
      ...form,
      valor_total: parseFloat(form.valor_total) || null,
      dupla_id: form.dupla_id || null
    };

    if(isEditing) {
      const res = await updateAgape(currentId, payload);
      if (res.success) toast({title: 'Ágape atualizado!'});
    } else {
      const res = await insertAgape(payload);
      if (res.success) toast({title: 'Ágape registrado!'});
    }
    setForm(initialForm);
    setIsEditing(false);
    setCurrentId(null);
    fetchDados();
  };

  const editAgape = (a) => {
    setForm({
      data: a.data || '', descricao: a.descricao || '', local: a.local || '', 
      dupla_id: a.dupla_id || '', valor_total: a.valor_total || '', observacoes: a.observacoes || ''
    });
    setCurrentId(a.id);
    setIsEditing(true);
  };

  const handleDelete = async (id) => {
    if(window.confirm('Excluir este registro do banco?')) {
      const res = await deleteAgape(id);
      if (res.success) {
        toast({title: 'Removido com sucesso.'});
        fetchDados();
      }
    }
  };

  const formatCurrency = (val) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(val || 0);

  return (
    <AreaRestritaLayout>
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
        <div className="flex items-center gap-3">
          <Utensils className="w-8 h-8 text-[#0a192f]" />
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Gestão de Ágapes (Supabase)</h1>
            <p className="text-sm text-gray-500">Sincronizado na nuvem</p>
          </div>
        </div>
      </div>

      <Tabs defaultValue="lista" className="w-full">
        <TabsList className="mb-6 bg-white border border-gray-200">
          <TabsTrigger value="lista"><Calendar className="w-4 h-4 mr-2"/> Histórico de Ágapes</TabsTrigger>
          {hasEditPerm && <TabsTrigger value="novo"><Plus className="w-4 h-4 mr-2"/> {isEditing ? 'Editar' : 'Novo'} Registro</TabsTrigger>}
        </TabsList>

        <TabsContent value="lista">
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
            {loading ? (
               <div className="p-8 text-center text-gray-500"><RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2"/> Carregando Ágapes...</div>
            ) : (
              <table className="w-full text-left">
                <thead className="bg-gray-50 border-b">
                  <tr><th className="p-4">Data / Descrição</th><th className="p-4">Dupla Responsável</th><th className="p-4 text-right">Custo</th><th className="p-4 text-right">Ações</th></tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {agapes.map(a => {
                    const v = parseFloat(a.valor_total)||0;
                    return (
                      <tr key={a.id} className="hover:bg-gray-50">
                        <td className="p-4">
                          <div className="font-bold text-gray-900">{new Date(a.data).toLocaleDateString('pt-BR')}</div>
                          <div className="text-sm text-gray-600">{a.descricao}</div>
                        </td>
                        <td className="p-4">
                          <div className="text-sm font-medium flex items-center gap-2">
                            <Users className="w-4 h-4 text-gray-400"/>
                            {getDuplaNames(a.dupla_id)}
                          </div>
                        </td>
                        <td className="p-4 text-right font-bold text-green-700">
                          {formatCurrency(v)}<br/>
                          <span className="text-xs text-gray-500 font-normal">({formatCurrency(v/2)} cada)</span>
                        </td>
                        <td className="p-4 text-right">
                          <button onClick={()=>hasEditPerm && editAgape(a)} disabled={!hasEditPerm} className={`p-2 rounded ${hasEditPerm ? 'text-blue-600' : 'text-gray-400'}`}><Edit className="w-4 h-4"/></button>
                          <button onClick={()=>hasDeletePerm && handleDelete(a.id)} disabled={!hasDeletePerm} className={`p-2 rounded ${hasDeletePerm ? 'text-red-600' : 'text-gray-400'}`}><Trash2 className="w-4 h-4"/></button>
                        </td>
                      </tr>
                    );
                  })}
                  {agapes.length === 0 && <tr><td colSpan="4" className="p-6 text-center text-gray-500">Nenhum ágape no banco.</td></tr>}
                </tbody>
              </table>
            )}
          </div>
        </TabsContent>

        {hasEditPerm && (
          <TabsContent value="novo">
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 max-w-2xl">
              <h2 className="font-bold text-lg mb-4 text-gray-900">{isEditing ? 'Editar Ágape' : 'Registrar Ágape'}</h2>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div><label className="block text-sm font-bold mb-1">Data</label><input type="date" required value={form.data} onChange={e=>setForm({...form, data: e.target.value})} className="w-full p-2 border rounded-md"/></div>
                  <div><label className="block text-sm font-bold mb-1">Valor Total (R$)</label><input type="number" step="0.01" value={form.valor_total} onChange={e=>setForm({...form, valor_total: e.target.value})} className="w-full p-2 border rounded-md"/></div>
                </div>
                <div><label className="block text-sm font-bold mb-1">Descrição</label><input required value={form.descricao} onChange={e=>setForm({...form, descricao: e.target.value})} className="w-full p-2 border rounded-md"/></div>
                <div><label className="block text-sm font-bold mb-1">Local</label><input required value={form.local} onChange={e=>setForm({...form, local: e.target.value})} className="w-full p-2 border rounded-md"/></div>
                <div>
                  <label className="block text-sm font-bold mb-1">Dupla ID</label>
                  <select value={form.dupla_id} onChange={e=>setForm({...form, dupla_id: e.target.value})} className="w-full p-2 border rounded-md">
                    <option value="">Nenhuma</option>
                    {duplas.map(d => <option key={d.id} value={d.id}>{getDuplaNames(d.id)}</option>)}
                  </select>
                </div>
                <div className="flex justify-end pt-4">
                  {isEditing && <Button type="button" variant="outline" className="mr-2" onClick={()=>{setIsEditing(false); setForm(initialForm);}}>Cancelar</Button>}
                  <Button type="submit" className="bg-[#0a192f] text-[#ffd700]">Salvar no Supabase</Button>
                </div>
              </form>
            </div>
          </TabsContent>
        )}
      </Tabs>
    </AreaRestritaLayout>
  );
};

export default AgapesManager;