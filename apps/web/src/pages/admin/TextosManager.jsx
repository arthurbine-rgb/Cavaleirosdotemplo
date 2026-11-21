import React, { useState, useEffect } from 'react';
import AdminLayout from '@/components/AdminLayout';
import { getStorageData, setStorageData } from '@/utils/storageHelpers';
import { Button } from '@/components/ui/button';
import { FileText, Save, AlertTriangle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useAdmin } from '@/hooks/useAdmin';
import ReactQuill from 'react-quill';
import 'react-quill/dist/quill.snow.css';

const TextosManager = () => {
  const [textos, setTextos] = useState([]);
  const [selectedPagina, setSelectedPagina] = useState('Home - Mensagem de Boas Vindas');
  const [conteudo, setConteudo] = useState('');
  const { toast } = useToast();
  const { isAdmin } = useAdmin();

  const paginasDefinidas = [
    'Home - Mensagem de Boas Vindas',
    'História - Nossa Origem',
    'Contato - Informações'
  ];

  useEffect(() => {
    if(!isAdmin) return;
    const data = getStorageData('textos_paginas');
    setTextos(data);
    const textoAtual = data.find(t => t.pagina === selectedPagina);
    if (textoAtual) setConteudo(textoAtual.conteudo);
    else setConteudo('');
  }, [selectedPagina, isAdmin]);

  if (!isAdmin) {
    return (
      <AdminLayout>
        <div className="flex flex-col items-center justify-center h-[60vh] text-center">
          <AlertTriangle className="w-20 h-20 text-red-500 mb-4" />
          <h2 className="text-3xl font-bold text-gray-900 mb-2">Acesso Negado</h2>
          <p className="text-gray-600 text-lg">Apenas Administradores têm permissão para editar os textos do site.</p>
        </div>
      </AdminLayout>
    );
  }

  const handleSave = () => {
    const novosTextos = [...textos];
    const index = novosTextos.findIndex(t => t.pagina === selectedPagina);
    
    if (index > -1) {
      novosTextos[index].conteudo = conteudo;
    } else {
      novosTextos.push({ id: Date.now().toString(), pagina: selectedPagina, conteudo });
    }
    
    setStorageData('textos_paginas', novosTextos);
    setTextos(novosTextos);
    toast({ title: "Texto salvo com sucesso!", description: "As alterações já refletem no site principal." });
  };

  return (
    <AdminLayout>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-3">
          <FileText className="w-8 h-8 text-[#0a192f]" />
          Gerenciador de Textos
        </h1>
      </div>

      <div className="bg-white p-8 rounded-xl shadow-sm border border-gray-200">
        <div className="mb-6 bg-blue-50 p-4 rounded-lg border border-blue-100 flex gap-4 items-start">
          <AlertTriangle className="w-6 h-6 text-blue-600 flex-shrink-0 mt-0.5" />
          <p className="text-sm text-blue-800 font-medium">Selecione a seção que deseja editar. O editor suporta formatação rica (negrito, itálico, listas, etc). Lembre-se de salvar antes de trocar de seção.</p>
        </div>

        <div className="mb-8">
          <label className="block text-sm font-bold text-gray-700 mb-2 uppercase tracking-wider">Seção do Site</label>
          <select 
            value={selectedPagina} 
            onChange={(e) => setSelectedPagina(e.target.value)}
            className="w-full md:w-1/2 p-3 border border-gray-300 rounded-lg text-gray-900 bg-gray-50 focus:ring-2 focus:ring-[#0a192f] outline-none font-bold text-lg"
          >
            {paginasDefinidas.map(p => <option key={p} value={p}>{p}</option>)}
          </select>
        </div>

        <div className="mb-6 h-[400px] pb-[42px]">
          <ReactQuill 
            theme="snow" 
            value={conteudo} 
            onChange={setConteudo} 
            style={{ height: '100%', color: 'black' }}
            className="rounded-lg overflow-hidden bg-white font-serif text-lg"
          />
        </div>

        <div className="flex justify-end pt-4 border-t mt-12">
          <Button onClick={handleSave} className="bg-green-600 hover:bg-green-700 text-white flex gap-2 h-[50px] px-8 font-bold text-base shadow-md">
            <Save className="w-5 h-5" /> Publicar Alterações
          </Button>
        </div>
      </div>
    </AdminLayout>
  );
};

export default TextosManager;