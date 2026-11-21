import React, { useState, useEffect } from 'react';
import AdminLayout from '@/components/AdminLayout';
import { getStorageData, addItem, deleteItem } from '@/utils/storageHelpers';
import { Button } from '@/components/ui/button';
import { Image as ImageIcon, Trash2, Upload, AlertTriangle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useAdmin } from '@/hooks/useAdmin';

const ImagensManager = () => {
  const [imagens, setImagens] = useState([]);
  const { toast } = useToast();
  const { isAdmin } = useAdmin();
  
  const [formData, setFormData] = useState({
    url: '', categoria: 'História', ordem: 0
  });

  useEffect(() => {
    setImagens(getStorageData('imagens'));
  }, []);

  if (!isAdmin) {
    return (
      <AdminLayout>
        <div className="flex flex-col items-center justify-center h-[60vh] text-center">
          <AlertTriangle className="w-20 h-20 text-red-500 mb-4" />
          <h2 className="text-3xl font-bold text-gray-900 mb-2">Acesso Negado</h2>
          <p className="text-gray-600 text-lg">Apenas Administradores têm permissão para acessar o Gerenciador de Imagens.</p>
        </div>
      </AdminLayout>
    );
  }

  const handleUrlAdd = (e) => {
    e.preventDefault();
    if(!formData.url) return;
    
    addItem('imagens', { ...formData, ordem: imagens.length });
    setImagens(getStorageData('imagens'));
    setFormData({...formData, url: ''});
    toast({ title: "Imagem adicionada com sucesso!" });
  };

  const handleDelete = (id) => {
    if (window.confirm('Excluir esta imagem permanentemente?')) {
      deleteItem('imagens', id);
      setImagens(getStorageData('imagens'));
      toast({ title: "Imagem excluída!" });
    }
  };

  return (
    <AdminLayout>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-3">
          <ImageIcon className="w-8 h-8 text-[#0a192f]" />
          Gerenciador de Imagens
        </h1>
      </div>

      <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 mb-8">
        <h2 className="text-lg font-bold mb-4 border-b pb-2 text-[#0a192f]">Adicionar Nova Imagem</h2>
        <form onSubmit={handleUrlAdd} className="flex flex-col md:flex-row gap-4 items-end">
          <div className="flex-1 w-full">
            <label className="block text-sm font-bold text-gray-700 mb-1">URL da Imagem (Hostinger CDN ou Web)</label>
            <input type="url" required value={formData.url} onChange={e => setFormData({...formData, url: e.target.value})} className="w-full p-3 border border-gray-300 rounded-lg text-gray-900 focus:ring-2 focus:ring-[#0a192f] outline-none" placeholder="https://exemplo.com/imagem.jpg" />
          </div>
          <div className="w-full md:w-64">
            <label className="block text-sm font-bold text-gray-700 mb-1">Categoria de Exibição</label>
            <select value={formData.categoria} onChange={e => setFormData({...formData, categoria: e.target.value})} className="w-full p-3 border border-gray-300 rounded-lg text-gray-900 focus:ring-2 focus:ring-[#0a192f] outline-none font-medium">
              <option value="História">História (Carrossel)</option>
              <option value="Home">Página Inicial</option>
              <option value="Galeria">Galeria Geral</option>
            </select>
          </div>
          <Button type="submit" className="w-full md:w-auto bg-[#0a192f] hover:bg-[#112240] text-white flex gap-2 h-[50px] px-8 font-bold text-base">
            <Upload className="w-5 h-5" /> Adicionar
          </Button>
        </form>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 xl:grid-cols-5 gap-6">
        {imagens.map((img) => (
          <div key={img.id} className="bg-white border border-gray-200 rounded-xl overflow-hidden group relative shadow-sm hover:shadow-md transition-shadow">
            <img src={img.url} alt="Galeria" className="w-full h-40 object-cover" />
            <div className="p-3 bg-gray-50 text-xs font-bold text-gray-700 flex justify-between items-center border-t">
              <span className="uppercase tracking-wider">{img.categoria}</span>
              <button onClick={() => handleDelete(img.id)} className="text-red-500 hover:text-white hover:bg-red-500 p-1.5 rounded-md transition-colors" title="Excluir">
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
        {imagens.length === 0 && (
          <div className="col-span-full py-16 text-center text-gray-500 bg-white rounded-xl border border-dashed border-gray-300">
            <ImageIcon className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <p className="font-medium text-lg">Nenhuma imagem cadastrada no sistema.</p>
          </div>
        )}
      </div>
    </AdminLayout>
  );
};

export default ImagensManager;