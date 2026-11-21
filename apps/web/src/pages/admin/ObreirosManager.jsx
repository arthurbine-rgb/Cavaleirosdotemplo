import React, { useState, useEffect } from 'react';
import AreaRestritaLayout from '@/components/AreaRestritaLayout';
import { supabase } from '@/lib/customSupabaseClient';
import { deleteObreiro, updateObreiro } from '@/utils/supabaseOperations';
import { useSupabaseSync } from '@/utils/SupabaseDataSync';
import { Button } from '@/components/ui/button';
import { Users, Plus, Edit, Trash2, Search, ArrowLeft, Key, UserCheck, UserX, Download, RefreshCw, FileSpreadsheet } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import ObreiroForm from '@/components/admin/ObreiroForm';
import PasswordResetModal from '@/components/admin/PasswordResetModal';
import { generateObreiroReportPDF, downloadPDF, generateFilename } from '@/utils/pdfGenerationUtils';
import { downloadXLS } from '@/utils/exportUtils';
import { formatDateDDMMYYYY } from '@/utils/calculateAge';

const ObreirosManager = () => {
  const [obreiros, setObreiros] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  const [viewMode, setViewMode] = useState('list');
  const [currentData, setCurrentData] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);
  
  const [resetModalOpen, setResetModalOpen] = useState(false);
  const [selectedObreiro, setSelectedObreiro] = useState(null);
  
  const { toast } = useToast();

  const fetchObreiros = async () => {
    setLoading(true);
    setError(null);
    try {
      const { data, error: err } = await supabase
        .from('obreiros')
        .select(`
          *,
          filhos_obreiros(*)
        `)
        .order('nome');
      if (err) throw err;
      setObreiros(data || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchObreiros();
  }, []);

  useSupabaseSync('obreiros', fetchObreiros);

  const handleEdit = (o) => {
    setCurrentData(o);
    setViewMode('form');
  };

  const handleDelete = async (id) => {
    if(window.confirm('Excluir este irmão do Supabase? Esta ação não pode ser desfeita.')) {
      const res = await deleteObreiro(id);
      if(res.success) {
        toast({ title: 'Irmão excluído com sucesso.' });
        fetchObreiros();
      } else {
        toast({ title: 'Erro', description: res.error, variant: 'destructive' });
      }
    }
  };

  const handleToggleStatus = async (o) => {
    const newStatus = !o.ativo;
    const res = await updateObreiro(o.id, { ativo: newStatus });
    if(res.success) {
      toast({ title: `Status alterado para ${newStatus ? 'Ativo' : 'Inativo'}.` });
      fetchObreiros();
    }
  };

  const handleOpenReset = (o) => {
    setSelectedObreiro(o);
    setResetModalOpen(true);
  };

  const handleSaveReset = async (id, newHashedPassword) => {
    await updateObreiro(id, { senha: newHashedPassword });
    setResetModalOpen(false);
    toast({ title: 'Sucesso!', description: 'Senha redefinida com sucesso.', className: 'bg-green-50 border-green-200' });
  };

  const filtered = obreiros.filter(o => 
    o.nome?.toLowerCase().includes(searchTerm.toLowerCase()) || 
    String(o.old_id || '').includes(searchTerm)
  );

  const handleGeneratePdf = () => {
    setIsGeneratingPdf(true);
    try {
      const filtersStr = searchTerm ? `Busca: ${searchTerm}` : 'Todos os Obreiros';
      const blob = generateObreiroReportPDF(filtered, filtersStr);
      downloadPDF(blob, generateFilename('Obreiros_Completo'));
      toast({ title: 'Sucesso', description: 'Relatório PDF gerado com sucesso!' });
    } catch(err) {
      toast({ title: 'Erro', description: 'Erro ao gerar o PDF.', variant: 'destructive' });
    } finally {
      setIsGeneratingPdf(false);
    }
  };

  const handleGenerateXLS = () => {
    try {
      const headers = [
        "Nome", "CIM", "Grau Maçônico", "Cargo Administrativo", 
        "Nível Acesso", "Email", "Telefone", "Data Nascimento", 
        "Data Iniciação", "Data Casamento", "Nome Esposa", "Filhos (Nome e Nascimento)", "Criado Em", "Status"
      ];
      
      const data = filtered.map(o => {
        const filhosStr = (o.filhos_obreiros || []).map(f => `${f.nome} (${formatDateDDMMYYYY(f.data_nascimento) || 'N/I'})`).join('; ');
        
        return [
          o.nome,
          o.old_id || o.cim || '-',
          o.grau_masonico || '-',
          o.cargo_administrativo || '-',
          (o.cargo || 'membro').replace('_', ' ').toUpperCase(),
          o.email || '-',
          o.telefone || '-',
          formatDateDDMMYYYY(o.data_nascimento) || '-',
          formatDateDDMMYYYY(o.data_iniciacao) || '-',
          formatDateDDMMYYYY(o.data_casamento) || '-',
          o.nome_esposa || '-',
          filhosStr || '-',
          o.criado_em ? new Date(o.criado_em).toLocaleDateString('pt-BR') : '-',
          o.ativo ? 'Ativo' : 'Inativo'
        ];
      });
      
      downloadXLS(data, headers, generateFilename('Obreiros_Completo'));
      toast({ title: 'Sucesso', description: 'Relatório XLS completo gerado com sucesso!' });
    } catch(err) {
      toast({ title: 'Erro', description: 'Erro ao gerar o XLS.', variant: 'destructive' });
    }
  };

  const getNivelAcessoBadge = (cargo) => {
    const c = (cargo || 'membro').toLowerCase();
    const colors = {
      'diretoria': 'bg-red-100 text-red-700 border-red-200',
      'admin': 'bg-orange-100 text-orange-700 border-orange-200',
      'secretario': 'bg-blue-100 text-blue-700 border-blue-200',
      'mestre_banquete': 'bg-green-100 text-green-700 border-green-200',
      'chanceler': 'bg-purple-100 text-purple-700 border-purple-200',
      'membro': 'bg-gray-100 text-gray-700 border-gray-200'
    };
    return (
      <span className={`border px-2.5 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider whitespace-nowrap ${colors[c] || colors['membro']}`}>
        {c.replace('_', ' ')}
      </span>
    );
  };

  return (
    <AreaRestritaLayout>
      {viewMode === 'list' && (
        <>
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
            <div className="flex items-center gap-3">
              <div className="bg-[#0a192f] p-3 rounded-lg"><Users className="text-[#ffd700] w-6 h-6" /></div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Quadro de Obreiros</h1>
                <p className="text-gray-500 text-sm">Gerenciamento sincronizado de membros da loja</p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button variant="outline" onClick={handleGenerateXLS} disabled={loading} className="border-green-200 text-green-700 hover:bg-green-50">
                <FileSpreadsheet className="w-4 h-4 mr-2"/> Gerar Relatório XLS
              </Button>
              <Button variant="outline" onClick={handleGeneratePdf} disabled={isGeneratingPdf || loading} className="border-red-200 text-red-700 hover:bg-red-50">
                <Download className="w-4 h-4 mr-2"/> Gerar Relatório PDF
              </Button>
              <Button onClick={() => { setCurrentData(null); setViewMode('form'); }} className="bg-[#0a192f] text-[#ffd700] hover:bg-[#0a192f]/90 font-bold shadow-md">
                <Plus className="w-5 h-5 mr-2"/> Novo Irmão
              </Button>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-gray-100 mb-6 p-4 flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input 
                type="text" placeholder="Buscar por nome ou CIM..." 
                value={searchTerm} onChange={e => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg outline-none focus:ring-2 focus:ring-[#0a192f] text-gray-900 bg-gray-50 focus:bg-white"
              />
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
            {loading ? (
               <div className="p-12 text-center text-gray-500 flex flex-col items-center">
                 <RefreshCw className="w-8 h-8 animate-spin mb-4 text-[#0a192f]" />
                 Carregando Obreiros...
               </div>
            ) : error ? (
               <div className="p-8 text-center text-red-500">
                 <p>Erro: {error}</p>
                 <Button onClick={fetchObreiros} variant="outline" className="mt-4">Tentar Novamente</Button>
               </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-gray-50 border-b border-gray-200">
                      <th className="p-4 font-bold text-gray-700 text-sm uppercase tracking-wider">Nome</th>
                      <th className="p-4 font-bold text-gray-700 text-sm uppercase tracking-wider">Email</th>
                      <th className="p-4 font-bold text-gray-700 text-sm uppercase tracking-wider">Telefone</th>
                      <th className="p-4 font-bold text-gray-700 text-sm uppercase tracking-wider">Data Nascimento</th>
                      <th className="p-4 font-bold text-gray-700 text-sm uppercase tracking-wider">Cargo</th>
                      <th className="p-4 font-bold text-gray-700 text-sm uppercase tracking-wider">Nível de Acesso</th>
                      <th className="p-4 font-bold text-gray-700 text-sm uppercase tracking-wider">Status</th>
                      <th className="p-4 font-bold text-gray-700 text-sm uppercase tracking-wider text-right">Ações</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {filtered.map(o => (
                      <tr key={o.id} className="hover:bg-gray-50/80 transition-colors group">
                        <td className="p-4">
                          <p className="font-bold text-gray-900">{o.nome}</p>
                          <p className="text-xs text-gray-500 font-mono">CIM: {o.old_id || o.cim || '-'}</p>
                        </td>
                        <td className="p-4 text-sm text-gray-600">{o.email || '-'}</td>
                        <td className="p-4 text-sm text-gray-600">{o.telefone || '-'}</td>
                        <td className="p-4 text-sm text-gray-600">{formatDateDDMMYYYY(o.data_nascimento) || '-'}</td>
                        <td className="p-4 text-sm font-medium text-gray-800">{o.cargo_administrativo || '-'}</td>
                        <td className="p-4">
                          {getNivelAcessoBadge(o.cargo)}
                        </td>
                        <td className="p-4">
                          <button 
                            onClick={() => handleToggleStatus(o)}
                            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-bold transition-colors ${o.ativo ? 'bg-green-100 text-green-700 hover:bg-green-200' : 'bg-red-100 text-red-700 hover:bg-red-200'}`}
                            title="Clique para alterar status"
                          >
                            {o.ativo ? <UserCheck className="w-3 h-3"/> : <UserX className="w-3 h-3"/>}
                            {o.ativo ? 'Ativo' : 'Inativo'}
                          </button>
                        </td>
                        <td className="p-4 text-right opacity-0 group-hover:opacity-100 transition-opacity flex justify-end gap-1">
                          <button onClick={() => handleOpenReset(o)} title="Redefinir Senha" className="p-2 text-amber-500 hover:bg-amber-50 rounded-lg transition-colors"><Key className="w-4 h-4"/></button>
                          <button onClick={() => handleEdit(o)} title="Editar Irmão" className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"><Edit className="w-4 h-4"/></button>
                          <button onClick={() => handleDelete(o.id)} title="Excluir Irmão" className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors"><Trash2 className="w-4 h-4"/></button>
                        </td>
                      </tr>
                    ))}
                    {filtered.length === 0 && (
                      <tr>
                        <td colSpan="8" className="p-12 text-center text-gray-500 bg-gray-50/50">
                          <Users className="w-12 h-12 mx-auto text-gray-300 mb-3" />
                          <p className="font-medium text-gray-600">Nenhum irmão encontrado.</p>
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}

      {viewMode === 'form' && (
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center gap-4 mb-6">
            <Button variant="outline" size="icon" onClick={() => setViewMode('list')} className="rounded-full shadow-sm text-gray-600">
              <ArrowLeft className="w-5 h-5"/>
            </Button>
            <div>
              <h2 className="text-2xl font-bold text-gray-900">{currentData ? 'Editar Irmão' : 'Cadastrar Novo Irmão'}</h2>
              <p className="text-gray-500 text-sm">Dados salvos diretamente no Supabase</p>
            </div>
          </div>
          <ObreiroForm 
            initialData={currentData || {}} 
            onSave={() => { setViewMode('list'); fetchObreiros(); }} 
            onCancel={() => setViewMode('list')} 
          />
        </div>
      )}

      {resetModalOpen && (
        <PasswordResetModal 
          obreiro={selectedObreiro} 
          onClose={() => setResetModalOpen(false)} 
          onSave={handleSaveReset} 
        />
      )}
    </AreaRestritaLayout>
  );
};

export default ObreirosManager;