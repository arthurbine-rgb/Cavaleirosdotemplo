import React, { useState, useEffect } from 'react';
import { getStorageData, addItem, updateItem, deleteItem } from '@/utils/storageHelpers';
import { useAdmin } from '@/hooks/useAdmin';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Plus, Edit2, Trash2, Eye, EyeOff } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

const SessoesManager = () => {
  const [sessoes, setSessoes] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [currentId, setCurrentId] = useState(null);
  const { user } = useAdmin();
  const { toast } = useToast();

  const [formData, setFormData] = useState({
    data: '', hora: '', tipo: 'Ordinária', local: 'Templo Cavaleiros do Templo', descricao: '', visivel_publico: true
  });

  useEffect(() => {
    setSessoes(getStorageData('sessoes'));
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (isEditing) {
      updateItem('sessoes', currentId, formData, user?.nome);
      toast({ title: "Sessão atualizada com sucesso!" });
    } else {
      addItem('sessoes', formData, user?.nome);
      toast({ title: "Sessão registrada com sucesso!" });
    }
    setSessoes(getStorageData('sessoes'));
    setIsModalOpen(false);
    resetForm();
  };

  const handleDelete = (id) => {
    if (window.confirm('Tem certeza que deseja excluir esta sessão?')) {
      deleteItem('sessoes', id, user?.nome);
      setSessoes(getStorageData('sessoes'));
      toast({ title: "Sessão excluída!" });
    }
  };

  const openEdit = (s) => {
    setFormData(s);
    setCurrentId(s.id);
    setIsEditing(true);
    setIsModalOpen(true);
  };

  const toggleVisibility = (s) => {
    updateItem('sessoes', s.id, { visivel_publico: !s.visivel_publico }, user?.nome);
    setSessoes(getStorageData('sessoes'));
    toast({ title: `Sessão agora está ${!s.visivel_publico ? 'visível' : 'oculta'} no calendário público.` });
  };

  const resetForm = () => {
    setFormData({ data: '', hora: '', tipo: 'Ordinária', local: 'Templo Cavaleiros do Templo', descricao: '', visivel_publico: true });
    setIsEditing(false);
    setCurrentId(null);
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center bg-white p-4 rounded-xl shadow-sm border border-gray-200">
        <h2 className="text-lg font-bold text-[#0a192f]">Gerenciar Sessões</h2>
        <Button onClick={() => { resetForm(); setIsModalOpen(true); }} className="bg-[#0a192f] text-[#ffd700]">
          <Plus className="w-4 h-4 mr-2" /> Nova Sessão
        </Button>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <Table>
          <TableHeader className="bg-gray-50">
            <TableRow>
              <TableHead>Data</TableHead>
              <TableHead>Hora</TableHead>
              <TableHead>Tipo</TableHead>
              <TableHead>Local</TableHead>
              <TableHead>Visível Público</TableHead>
              <TableHead className="text-right">Ações</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {sessoes.map(s => (
              <TableRow key={s.id}>
                <TableCell className="font-bold">{s.data}</TableCell>
                <TableCell>{s.hora}</TableCell>
                <TableCell><span className="px-2 py-1 bg-blue-50 text-blue-700 rounded text-xs font-bold">{s.tipo}</span></TableCell>
                <TableCell className="text-sm">{s.local}</TableCell>
                <TableCell>
                  <button onClick={() => toggleVisibility(s)} className={`p-1.5 rounded-md ${s.visivel_publico ? 'text-green-600 bg-green-50' : 'text-gray-400 bg-gray-100'}`}>
                    {s.visivel_publico ? <Eye className="w-4 h-4"/> : <EyeOff className="w-4 h-4"/>}
                  </button>
                </TableCell>
                <TableCell className="text-right">
                  <button onClick={() => openEdit(s)} className="p-2 text-blue-500 hover:text-blue-800"><Edit2 className="w-4 h-4"/></button>
                  <button onClick={() => handleDelete(s.id)} className="p-2 text-red-500 hover:text-red-800"><Trash2 className="w-4 h-4"/></button>
                </TableCell>
              </TableRow>
            ))}
            {sessoes.length === 0 && (
              <TableRow><TableCell colSpan="6" className="text-center py-6 text-gray-500">Nenhuma sessão cadastrada.</TableCell></TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-lg w-full p-6">
            <h3 className="text-xl font-bold mb-4 text-[#0a192f]">{isEditing ? 'Editar Sessão' : 'Nova Sessão'}</h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-bold mb-1">Data</label>
                  <input type="date" required value={formData.data} onChange={e=>setFormData({...formData, data: e.target.value})} className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-[#0a192f]" />
                </div>
                <div>
                  <label className="block text-sm font-bold mb-1">Hora</label>
                  <input type="time" required value={formData.hora} onChange={e=>setFormData({...formData, hora: e.target.value})} className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-[#0a192f]" />
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-bold mb-1">Tipo</label>
                  <select required value={formData.tipo} onChange={e=>setFormData({...formData, tipo: e.target.value})} className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-[#0a192f]">
                    <option>Ordinária</option>
                    <option>Magna</option>
                    <option>Instrução</option>
                    <option>Feriado</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-bold mb-1">Local</label>
                  <input type="text" required value={formData.local} onChange={e=>setFormData({...formData, local: e.target.value})} className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-[#0a192f]" />
                </div>
              </div>

              <div>
                <label className="block text-sm font-bold mb-1">Descrição</label>
                <textarea required value={formData.descricao} onChange={e=>setFormData({...formData, descricao: e.target.value})} className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-[#0a192f]" rows="3"></textarea>
              </div>

              <div className="flex items-center gap-2">
                <input type="checkbox" id="visivel" checked={formData.visivel_publico} onChange={e=>setFormData({...formData, visivel_publico: e.target.checked})} className="w-4 h-4 text-[#0a192f]" />
                <label htmlFor="visivel" className="text-sm font-medium cursor-pointer">Visível no Calendário Público</label>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t">
                <Button type="button" variant="outline" onClick={() => setIsModalOpen(false)}>Cancelar</Button>
                <Button type="submit" className="bg-[#0a192f] text-white">Salvar Sessão</Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default SessoesManager;