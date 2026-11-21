import React, { useState, useEffect } from 'react';
import AdminLayout from '@/components/AdminLayout';
import { getStorageData, addItem, updateItem, deleteItem } from '@/utils/storageHelpers';
import { Button } from '@/components/ui/button';
import { Plus, Edit2, Trash2, Calendar as CalIcon } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useAdmin } from '@/hooks/useAdmin';

const CalendarioManager = () => {
  const [sessoes, setSessoes] = useState([]);
  const [isEditing, setIsEditing] = useState(false);
  const [currentId, setCurrentId] = useState(null);
  const { toast } = useToast();
  const { isAdmin } = useAdmin();
  
  const [formData, setFormData] = useState({
    data: '', hora: '', tipo: 'Ordinária', local: 'Templo', descricao: ''
  });

  useEffect(() => {
    // Sort by date descending for admin view
    const sorted = getStorageData('sessoes').sort((a, b) => {
      // Basic string compare for YYYY-MM-DD
      return a.data > b.data ? 1 : -1;
    });
    setSessoes(sorted);
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (isEditing) {
      updateItem('sessoes', currentId, formData);
      toast({ title: "Sessão atualizada com sucesso!" });
    } else {
      addItem('sessoes', formData);
      toast({ title: "Sessão adicionada com sucesso!" });
    }
    setSessoes(getStorageData('sessoes'));
    resetForm();
  };

  const handleEdit = (sessao) => {
    setFormData(sessao);
    setCurrentId(sessao.id);
    setIsEditing(true);
  };

  const handleDelete = (id) => {
    if (!isAdmin) return; // Extra safety
    if (window.confirm('Tem certeza que deseja excluir esta sessão?')) {
      deleteItem('sessoes', id);
      setSessoes(getStorageData('sessoes'));
      toast({ title: "Sessão excluída com sucesso!", variant: "destructive" });
    }
  };

  const resetForm = () => {
    setFormData({ data: '', hora: '', tipo: 'Ordinária', local: 'Templo', descricao: '' });
    setIsEditing(false);
    setCurrentId(null);
  };

  return (
    <AdminLayout>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-3">
          <CalIcon className="w-8 h-8 text-[#0a192f]" />
          Gerenciar Calendário
        </h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Form */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 lg:col-span-1 h-fit">
          <h2 className="text-lg font-bold mb-5 text-[#0a192f] border-b pb-2">{isEditing ? 'Editar Sessão' : 'Adicionar Nova Sessão'}</h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1">Data</label>
              <input type="date" required value={formData.data} onChange={e => setFormData({...formData, data: e.target.value})} className="w-full p-2.5 border border-gray-300 rounded-lg text-gray-900 focus:ring-2 focus:ring-[#0a192f] outline-none" />
            </div>
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1">Hora</label>
              <input type="time" value={formData.hora} onChange={e => setFormData({...formData, hora: e.target.value})} className="w-full p-2.5 border border-gray-300 rounded-lg text-gray-900 focus:ring-2 focus:ring-[#0a192f] outline-none" />
            </div>
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1">Tipo</label>
              <select value={formData.tipo} onChange={e => setFormData({...formData, tipo: e.target.value})} className="w-full p-2.5 border border-gray-300 rounded-lg text-gray-900 focus:ring-2 focus:ring-[#0a192f] outline-none font-medium">
                <option value="Ordinária">Ordinária</option>
                <option value="Instrução">Instrução</option>
                <option value="Magna">Magna</option>
                <option value="Feriado">Feriado/Recesso</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1">Local</label>
              <input type="text" value={formData.local} onChange={e => setFormData({...formData, local: e.target.value})} className="w-full p-2.5 border border-gray-300 rounded-lg text-gray-900 focus:ring-2 focus:ring-[#0a192f] outline-none" />
            </div>
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1">Descrição</label>
              <textarea required value={formData.descricao} onChange={e => setFormData({...formData, descricao: e.target.value})} className="w-full p-2.5 border border-gray-300 rounded-lg text-gray-900 focus:ring-2 focus:ring-[#0a192f] outline-none resize-none" rows="3"></textarea>
            </div>
            <div className="flex gap-3 pt-2">
              <Button type="submit" className="flex-1 bg-[#0a192f] hover:bg-[#112240] text-white font-bold py-6">
                {isEditing ? 'Atualizar Sessão' : 'Salvar Sessão'}
              </Button>
              {isEditing && (
                <Button type="button" variant="outline" onClick={resetForm} className="flex-1 py-6 font-bold border-gray-300">
                  Cancelar
                </Button>
              )}
            </div>
          </form>
        </div>

        {/* Table */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 lg:col-span-2 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50 border-b">
                  <th className="p-4 font-bold text-sm text-gray-600 uppercase tracking-wider">Data/Hora</th>
                  <th className="p-4 font-bold text-sm text-gray-600 uppercase tracking-wider">Tipo</th>
                  <th className="p-4 font-bold text-sm text-gray-600 uppercase tracking-wider">Descrição</th>
                  <th className="p-4 font-bold text-sm text-gray-600 uppercase tracking-wider text-right">Ações</th>
                </tr>
              </thead>
              <tbody>
                {sessoes.map((sessao) => (
                  <tr key={sessao.id} className="border-b hover:bg-gray-50 transition-colors">
                    <td className="p-4 text-sm text-gray-900 whitespace-nowrap">
                      <span className="font-bold">{sessao.data}</span> <br/>
                      <span className="text-gray-500 text-xs flex items-center gap-1 mt-1">
                        <CalIcon className="w-3 h-3" /> {sessao.hora}
                      </span>
                    </td>
                    <td className="p-4 text-sm text-gray-900">
                      <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                            sessao.tipo === 'Ordinária' ? 'bg-blue-100 text-blue-800' :
                            sessao.tipo === 'Instrução' ? 'bg-purple-100 text-purple-800' :
                            sessao.tipo === 'Magna' ? 'bg-amber-100 text-amber-800' :
                            'bg-red-100 text-red-800'
                          }`}>
                        {sessao.tipo}
                      </span>
                    </td>
                    <td className="p-4 text-sm text-gray-700 font-medium">{sessao.descricao}</td>
                    <td className="p-4 text-sm text-right whitespace-nowrap">
                      <button onClick={() => handleEdit(sessao)} className="p-2 text-blue-600 hover:bg-blue-100 rounded-lg mr-2 transition-colors" title="Editar">
                        <Edit2 className="w-5 h-5" />
                      </button>
                      {isAdmin && (
                        <button onClick={() => handleDelete(sessao.id)} className="p-2 text-red-600 hover:bg-red-100 rounded-lg transition-colors" title="Excluir">
                          <Trash2 className="w-5 h-5" />
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
                {sessoes.length === 0 && (
                  <tr>
                    <td colSpan="4" className="p-12 text-center text-gray-500">
                      <CalIcon className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                      <p className="font-medium text-lg">Nenhuma sessão cadastrada.</p>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
};

export default CalendarioManager;