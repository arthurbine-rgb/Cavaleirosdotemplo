import React, { useState, useEffect } from 'react';
import AdminLayout from '@/components/AdminLayout';
import { getStorageData, updateItem, deleteItem } from '@/utils/storageHelpers';
import { Mail, Trash2, Eye, CheckCircle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useAdmin } from '@/hooks/useAdmin';

const FormulariosManager = () => {
  const [formularios, setFormularios] = useState([]);
  const { toast } = useToast();
  const { isAdmin } = useAdmin();

  useEffect(() => {
    setFormularios(getStorageData('formularios').sort((a, b) => new Date(b.criado_em) - new Date(a.criado_em)));
  }, []);

  const handleToggleRead = (id, currentStatus) => {
    updateItem('formularios', id, { lido: !currentStatus });
    setFormularios(getStorageData('formularios').sort((a, b) => new Date(b.criado_em) - new Date(a.criado_em)));
  };

  const handleDelete = (id) => {
    if (window.confirm('Tem certeza que deseja excluir esta mensagem?')) {
      deleteItem('formularios', id);
      setFormularios(getStorageData('formularios').sort((a, b) => new Date(b.criado_em) - new Date(a.criado_em)));
      toast({ title: "Mensagem excluída com sucesso!" });
    }
  };

  return (
    <AdminLayout>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-3">
          <Mail className="w-8 h-8 text-[#0a192f]" />
          Mensagens de Contato
        </h1>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 border-b">
                <th className="p-4 font-bold text-sm text-gray-600 uppercase tracking-wider">Status</th>
                <th className="p-4 font-bold text-sm text-gray-600 uppercase tracking-wider">Data</th>
                <th className="p-4 font-bold text-sm text-gray-600 uppercase tracking-wider">Remetente</th>
                <th className="p-4 font-bold text-sm text-gray-600 uppercase tracking-wider">Mensagem</th>
                <th className="p-4 font-bold text-sm text-gray-600 uppercase tracking-wider text-right">Ações</th>
              </tr>
            </thead>
            <tbody>
              {formularios.map((form) => (
                <tr key={form.id} className={`border-b hover:bg-gray-50 transition-colors ${!form.lido ? 'bg-blue-50/50' : ''}`}>
                  <td className="p-4">
                    <button 
                      onClick={() => handleToggleRead(form.id, form.lido)}
                      className={`p-1.5 rounded-full ${form.lido ? 'text-green-600 hover:bg-green-100' : 'text-blue-600 bg-blue-100 hover:bg-blue-200'} transition-colors`}
                      title={form.lido ? "Marcar como não lido" : "Marcar como lido"}
                    >
                      {form.lido ? <CheckCircle className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                    </button>
                  </td>
                  <td className="p-4 text-sm text-gray-600 whitespace-nowrap">
                    {new Date(form.criado_em).toLocaleDateString('pt-BR')}
                  </td>
                  <td className="p-4 text-sm">
                    <p className={`font-bold ${!form.lido ? 'text-gray-900' : 'text-gray-700'}`}>{form.nome}</p>
                    <p className="text-gray-500 text-xs">{form.email}</p>
                    <p className="text-gray-500 text-xs">{form.telefone}</p>
                  </td>
                  <td className="p-4 text-sm text-gray-700 max-w-md">
                    <p className={`line-clamp-2 ${!form.lido ? 'font-medium text-gray-900' : ''}`}>{form.mensagem}</p>
                  </td>
                  <td className="p-4 text-sm text-right whitespace-nowrap">
                    {isAdmin && (
                      <button onClick={() => handleDelete(form.id)} className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors">
                        <Trash2 className="w-5 h-5" />
                      </button>
                    )}
                  </td>
                </tr>
              ))}
              {formularios.length === 0 && (
                <tr>
                  <td colSpan="5" className="p-12 text-center text-gray-500">
                    <Mail className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                    <p className="font-medium text-lg">Nenhuma mensagem recebida ainda.</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </AdminLayout>
  );
};

export default FormulariosManager;