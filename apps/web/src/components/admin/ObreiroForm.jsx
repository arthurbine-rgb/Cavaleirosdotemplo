import React, { useState, useContext, useEffect, useRef } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from '@/components/ui/button';
import { Copy, Save, X, RefreshCw, Upload, Image as ImageIcon } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { AuthContext } from '@/contexts/AuthContext';
import { CARGOS, canManageCargos } from '@/utils/permissionsHelper';
import FilhosSection from './FilhosSection';
import { insertObreiro, updateObreiro } from '@/utils/supabaseOperations';
import { supabase } from '@/lib/customSupabaseClient';

const defaultForm = {
  nome: '',
  old_id: '',
  email: '',
  telefone: '',
  data_nascimento: '',
  data_casamento: '',
  data_iniciacao: '',
  data_cunhada: '',
  data_sobrinhos: '',
  cargo: 'membro',
  grau_masonico: 'Aprendiz',
  cargo_administrativo: '',
  nome_esposa: '',
  foto_url: '',
  ativo: true
};

const GRAUS = ['Aprendiz', 'Companheiro', 'Mestre', 'Mestre Instalado'];
const CARGOS_ADMINISTRATIVOS = [
  '',
  'Venerável Mestre', 
  '1º Vigilante', 
  '2º Vigilante', 
  'Secretário', 
  'Orador', 
  'Hospitaleiro', 
  'Chanceler', 
  'Mestre de Banquete', 
  'Mestre de Cerimônias'
];

const ObreiroForm = ({ initialData, onSave, onCancel }) => {
  const [formData, setFormData] = useState({ 
    ...defaultForm, 
    ...initialData, 
    cargo: initialData?.cargo || 'membro', 
    grau_masonico: initialData?.grau_masonico || 'Aprendiz',
    cargo_administrativo: initialData?.cargo_administrativo || ''
  });
  const [filhos, setFilhos] = useState([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const fileInputRef = useRef(null);
  
  const { toast } = useToast();
  const { user } = useContext(AuthContext);
  
  const isEditing = !!initialData?.id;
  const canEditCargo = canManageCargos(user?.cargo);

  useEffect(() => {
    const fetchFilhos = async () => {
      if (initialData?.id) {
        const { data } = await supabase.from('filhos_obreiros').select('*').eq('obreiro_id', initialData.id);
        if (data) setFilhos(data);
      }
    };
    fetchFilhos();
  }, [initialData]);

  const handleChange = (field, value) => setFormData(prev => ({ ...prev, [field]: value }));

  const handlePhotoUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    
    if (file.size > 500000) { 
      toast({ title: 'Erro', description: 'A imagem deve ter no máximo 500KB.', variant: 'destructive' });
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      handleChange('foto_url', event.target.result);
    };
    reader.readAsDataURL(file);
  };

  const handleAddFilho = () => setFilhos([...filhos, { id: `temp_${Date.now()}`, nome: '', data_nascimento: '' }]);
  const handleRemoveFilho = childId => setFilhos(filhos.filter(c => c.id !== childId));
  const handleFilhoChange = (childId, field, value) => setFilhos(filhos.map(c => c.id === childId ? { ...c, [field]: value } : c));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.nome || !formData.old_id) {
      toast({ title: 'Erro', description: 'Nome e CIM são obrigatórios.', variant: 'destructive' });
      return;
    }

    setIsSubmitting(true);
    
    const dataToSave = {
      nome: formData.nome,
      old_id: formData.old_id || formData.cim,
      email: formData.email,
      telefone: formData.telefone,
      data_nascimento: formData.data_nascimento || null,
      data_iniciacao: formData.data_iniciacao || null,
      data_casamento: formData.data_casamento || null,
      data_cunhada: formData.data_cunhada || null,
      data_sobrinhos: formData.data_sobrinhos || null,
      cargo: formData.cargo,
      grau_masonico: formData.grau_masonico,
      cargo_administrativo: formData.cargo_administrativo || null,
      nome_esposa: formData.nome_esposa,
      foto_url: formData.foto_url,
      ativo: formData.status !== 'Inativo' && formData.ativo !== false
    };

    let result;
    let obreiroId = initialData?.id;

    if (isEditing) {
      result = await updateObreiro(initialData.id, dataToSave);
    } else {
      result = await insertObreiro(dataToSave);
      if (result.success && result.data) {
        obreiroId = result.data.id;
      }
    }

    if (result.success && obreiroId) {
      // Sync Filhos
      await supabase.from('filhos_obreiros').delete().eq('obreiro_id', obreiroId);
      
      const filhosToInsert = filhos.map(f => ({
        obreiro_id: obreiroId,
        nome: f.nome,
        data_nascimento: f.data_nascimento || null
      }));

      if (filhosToInsert.length > 0) {
        await supabase.from('filhos_obreiros').insert(filhosToInsert);
      }

      toast({ title: 'Sucesso', description: 'Irmão salvo com sucesso no Supabase!' });
      if (onSave) onSave({ ...formData, ...result.data });
    } else {
      toast({ title: 'Erro', description: `Erro ao salvar: ${result.error}`, variant: 'destructive' });
    }

    setIsSubmitting(false);
  };

  return (
    <form onSubmit={handleSubmit} className="p-6 bg-white rounded-lg shadow-sm border border-gray-100">
      <div className="flex flex-col sm:flex-row gap-6 mb-8">
        <div className="flex flex-col items-center gap-3">
          <div className="w-32 h-32 rounded-full border-4 border-gray-100 bg-gray-50 flex items-center justify-center overflow-hidden relative group">
            {formData.foto_url ? (
              <img src={formData.foto_url} alt="Foto Perfil" className="w-full h-full object-cover" />
            ) : (
              <ImageIcon className="w-12 h-12 text-gray-300" />
            )}
            <div className="absolute inset-0 bg-black/50 hidden group-hover:flex items-center justify-center cursor-pointer" onClick={() => fileInputRef.current?.click()}>
              <Upload className="w-6 h-6 text-white" />
            </div>
          </div>
          <input type="file" accept="image/jpeg, image/png" className="hidden" ref={fileInputRef} onChange={handlePhotoUpload} />
          <Button type="button" variant="outline" size="sm" onClick={() => fileInputRef.current?.click()} className="text-xs">
            Alterar Foto
          </Button>
        </div>

        <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <label className="block text-sm font-semibold mb-1 text-gray-700">Nome Completo *</label>
            <input required value={formData.nome} onChange={e => handleChange('nome', e.target.value)} className="w-full p-2 border border-gray-300 rounded-md text-gray-900 bg-white" />
          </div>
          <div>
            <label className="block text-sm font-semibold mb-1 text-gray-700">CIM *</label>
            <input required value={formData.old_id || formData.cim} onChange={e => handleChange('old_id', e.target.value)} className="w-full p-2 border border-gray-300 rounded-md text-gray-900 bg-white font-mono" />
          </div>
          <div>
            <label className="block text-sm font-semibold mb-1 text-gray-700">Grau Maçônico *</label>
            <select required value={formData.grau_masonico} onChange={e => handleChange('grau_masonico', e.target.value)} className="w-full p-2 border border-gray-300 rounded-md text-gray-900 bg-white">
              {GRAUS.map(g => <option key={g} value={g}>{g}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-semibold mb-1 text-gray-700">Cargo administrativo</label>
            <select value={formData.cargo_administrativo} onChange={e => handleChange('cargo_administrativo', e.target.value)} className="w-full p-2 border border-gray-300 rounded-md text-gray-900 bg-white">
              {CARGOS_ADMINISTRATIVOS.map(g => <option key={g} value={g}>{g || 'Nenhum'}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-semibold mb-1 text-gray-700">Nível de acesso *</label>
            <select required disabled={!canEditCargo} value={formData.cargo} onChange={e => handleChange('cargo', e.target.value)} className="w-full p-2 border border-gray-300 rounded-md text-gray-900 bg-white disabled:bg-gray-100">
              <option value="" disabled>Selecione um nível</option>
              {CARGOS.map(c => <option key={c} value={c}>{c.replace('_', ' ')}</option>)}
            </select>
          </div>
        </div>
      </div>

      <Tabs defaultValue="pessoais" className="w-full">
        <TabsList className="mb-6 flex flex-wrap h-auto gap-2 bg-gray-50 p-1">
          <TabsTrigger value="pessoais">Dados Pessoais</TabsTrigger>
          <TabsTrigger value="familia">Família</TabsTrigger>
          <TabsTrigger value="acesso">Status</TabsTrigger>
        </TabsList>

        <TabsContent value="pessoais" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div><label className="block text-sm font-semibold mb-1 text-gray-700">Data de Nascimento</label><input type="date" value={formData.data_nascimento || ''} onChange={e => handleChange('data_nascimento', e.target.value)} className="w-full p-2 border border-gray-300 rounded-md text-gray-900 bg-white" /></div>
            <div><label className="block text-sm font-semibold mb-1 text-gray-700">Data de Iniciação</label><input type="date" value={formData.data_iniciacao || ''} onChange={e => handleChange('data_iniciacao', e.target.value)} className="w-full p-2 border border-gray-300 rounded-md text-gray-900 bg-white" /></div>
            <div><label className="block text-sm font-semibold mb-1 text-gray-700">Telefone/Celular</label><input value={formData.telefone || ''} onChange={e => handleChange('telefone', e.target.value)} className="w-full p-2 border border-gray-300 rounded-md text-gray-900 bg-white" /></div>
            <div><label className="block text-sm font-semibold mb-1 text-gray-700">E-mail</label><input type="email" value={formData.email || ''} onChange={e => handleChange('email', e.target.value)} className="w-full p-2 border border-gray-300 rounded-md text-gray-900 bg-white" /></div>
          </div>
        </TabsContent>

        <TabsContent value="familia" className="space-y-4">
           <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
              <div className="sm:col-span-2"><label className="block text-sm font-semibold mb-1 text-gray-700">Nome da Esposa</label><input value={formData.nome_esposa || ''} onChange={e => handleChange('nome_esposa', e.target.value)} className="w-full p-2 border border-gray-300 rounded-md text-gray-900 bg-white" /></div>
              <div><label className="block text-sm font-semibold mb-1 text-gray-700">Data de Casamento</label><input type="date" value={formData.data_casamento || ''} onChange={e => handleChange('data_casamento', e.target.value)} className="w-full p-2 border border-gray-300 rounded-md text-gray-900 bg-white" /></div>
              <div><label className="block text-sm font-semibold mb-1 text-gray-700">Data Nasc. Esposa</label><input type="date" value={formData.data_cunhada || ''} onChange={e => handleChange('data_cunhada', e.target.value)} className="w-full p-2 border border-gray-300 rounded-md text-gray-900 bg-white" /></div>
            </div>
            
            <FilhosSection 
              filhos={filhos} 
              onAdd={handleAddFilho} 
              onRemove={handleRemoveFilho} 
              onChange={handleFilhoChange} 
              parentDob={formData.data_nascimento}
            />
        </TabsContent>

        <TabsContent value="acesso" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-gray-50 p-4 rounded-lg border border-gray-200">
            <div><label className="block text-sm font-semibold mb-1 text-gray-700">Status do Irmão</label>
              <select value={formData.ativo ? 'Ativo' : 'Inativo'} onChange={e => handleChange('ativo', e.target.value === 'Ativo')} className="w-full p-2 border border-gray-300 rounded-md text-gray-900 bg-white">
                <option value="Ativo">Ativo</option>
                <option value="Inativo">Inativo</option>
              </select>
            </div>
          </div>
        </TabsContent>
      </Tabs>

      <div className="flex justify-end gap-3 mt-8 pt-4 border-t border-gray-100">
        <Button type="button" variant="outline" onClick={onCancel} className="text-gray-700">
          <X className="w-4 h-4 mr-2" /> Cancelar
        </Button>
        <Button type="submit" disabled={isSubmitting} className="bg-[#0a192f] text-[#ffd700] hover:bg-[#0a192f]/90 font-bold px-8">
          <Save className="w-4 h-4 mr-2" /> {isSubmitting ? 'Salvando...' : 'Salvar Irmão'}
        </Button>
      </div>
    </form>
  );
};
export default ObreiroForm;