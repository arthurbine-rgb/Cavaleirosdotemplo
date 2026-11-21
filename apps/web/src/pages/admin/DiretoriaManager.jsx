import React, { useState, useEffect } from 'react';
import AdminLayout from '@/components/AdminLayout';
import { getStorageData, addItem, updateItem, deleteItem } from '@/utils/storageHelpers';
import { Button } from '@/components/ui/button';
import { Users, Edit2, Trash2, AlertTriangle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useAdmin } from '@/hooks/useAdmin';

const DiretoriaManager = () => {
  const [membros, setMembros] = useState([]);
  const [isEditing, setIsEditing] = useState(false);
  const [currentId, setCurrentId] = useState(null);
  const { toast } = useToast();
  const { isAdmin } = useAdmin();
  
  const [formData, setFormData] = useState({
    cargo: 'Venerável Mestre', nome: '', periodo: '2025/2027'
  });

  useEffect(() => {
    setMembros(getStorageData('diretoria'));
  }, []);

  if (!isAdmin) {
    return (
      <AdminLayout>
        <div className="flex flex-col items-center justify-center h-[60vh] text-center">
          <AlertTriangle className="w-20 h-20 text-red-500 mb-4" />
          <h2 className="text-3xl font-bold text-gray-900 mb-2">Acesso Negado</h2>
          <p className="text-gray-600 text-lg">Apenas Administradores têm permissão para acessar o Gerenciador de Diretoria.</p>
        </div>
      </AdminLayout>
    );
  }

  const handleSubmit = (e) => {
    e.preventDefault();
    if (isEditing) {
      updateItem('diretoria', currentId, formData);
      toast({ title: "Oficial atualizado com sucesso!" });
    } else {
      addItem('diretoria', formData);
      toast({ title: "Oficial adicionado com sucesso!" });
    }
    setMembros(getStorageData('diretoria'));
    resetForm();
  };

  const handleEdit = (m) => {
    setFormData(m);
    setCurrentId(m.id);
    setIsEditing(true);
  };

  const handleDelete = (id) => {
    if (window.confirm('Excluir este membro da diretoria?')) {
      deleteItem('diretoria', id);
      setMembros(getStorageData('diretoria'));
      toast({ title: "Oficial excluído com sucesso!" });
    }
  };

  const resetForm = () => {
    setFormData({ cargo: 'Venerável Mestre', nome: '', periodo: '2025/2027' });
    setIsEditing(false);
    setCurrentId(null);
  };

  return (
    <AdminLayout>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-3">
          <Users className="w-8 h-8 text-[#0a192f]" />
          Quadro de Oficiais
        </h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 lg:col-span-1 h-fit">
          <h2 className="text-lg font-bold mb-5 text-[#0a192f] border-b pb-2">{isEditing ? 'Editar Oficial' : 'Adicionar Oficial'}</h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1">Cargo</label>
              <input type="text" required value={formData.cargo} onChange={e => setFormData({...formData, cargo: e.target.value})} className="w-full p-2.5 border border-gray-300 rounded-lg text-gray-900 focus:ring-2 focus:ring-[#0a192f] outline-none font-medium" placeholder="Ex: 1º Vigilante" />
            </div>
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1">Nome do Irmão</label>
              <input type="text" required value={formData.nome} onChange={e => setFormData({...formData, nome: e.target.value})} className="w-full p-2.5 border border-gray-300 rounded-lg text-gray-900 focus:ring-2 focus:ring-[#0a192f] outline-none font-medium" placeholder="Ir∴ Nome Completo" />
            </div>
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1">Período (Gestão)</label>
              <input type="text" required value={formData.periodo} onChange={e => setFormData({...formData, periodo: e.target.value})} className="w-full p-2.5 border border-gray-300 rounded-lg text-gray-900 focus:ring-2 focus:ring-[#0a192f] outline-none font-medium" placeholder="Ex: 2025/2027" />
            </div>
            <div className="flex gap-3 pt-2">
              <Button type="submit" className="flex-1 bg-[#0a192f] hover:bg-[#112240] text-white font-bold py-6">
                {isEditing ? 'Atualizar' : 'Salvar'}
              </Button>
              {isEditing && (
                <Button type="button" variant="outline" onClick={resetForm} className="flex-1 py-6 font-bold border-gray-300">
                  Cancelar
                </Button>
              )}
            </div>
          </form>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 lg:col-span-2 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-gray-50 border-b">
                <tr>
                  <th className="p-4 font-bold text-sm text-gray-600 uppercase tracking-wider">Cargo</th>
                  <th className="p-4 font-bold text-sm text-gray-600 uppercase tracking-wider">Nome</th>
                  <th className="p-4 font-bold text-sm text-gray-600 uppercase tracking-wider">Gestão</th>
                  <th className="p-4 font-bold text-sm text-gray-600 uppercase tracking-wider text-right">Ações</th>
                </tr>
              </thead>
              <tbody>
                {membros.map((m) => (
                  <tr key={m.id} className="border-b hover:bg-gray-50 transition-colors">
                    <td className="p-4 font-bold text-[#0a192f] whitespace-nowrap">{m.cargo}</td>
                    <td className="p-4 text-gray-700 font-medium">{m.nome}</td>
                    <td className="p-4 text-gray-500 text-sm font-bold bg-gray-50/50 rounded-lg my-2 inline-block px-3 py-1 ml-4 mt-2">{m.periodo}</td>
                    <td className="p-4 text-right whitespace-nowrap">
                      <button onClick={() => handleEdit(m)} className="p-2 text-blue-600 hover:bg-blue-100 rounded-lg mr-2 transition-colors"><Edit2 className="w-5 h-5" /></button>
                      <button onClick={() => handleDelete(m.id)} className="p-2 text-red-600 hover:bg-red-100 rounded-lg transition-colors"><Trash2 className="w-5 h-5" /></button>
                    </td>
                  </tr>
                ))}
                {membros.length === 0 && <tr><td colSpan="4" className="p-12 text-center text-gray-500">Nenhum oficial cadastrado.</td></tr>}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
};

export default DiretoriaManager;