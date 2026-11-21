import React, { useState, useEffect, useCallback } from 'react';
import AreaRestritaLayout from '@/components/AreaRestritaLayout';
import { supabase } from '@/lib/customSupabaseClient';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from '@/components/ui/button';
import { CheckSquare, FileText, Search, Save, Download, FileSpreadsheet, RefreshCw, AlertCircle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { generatePresencaReportPDF, downloadPDF, generateFilename } from '@/utils/pdfGenerationUtils';
import { downloadXLS } from '@/utils/exportUtils';
import { useSupabaseSync } from '@/utils/SupabaseDataSync';

const PresencasManager = () => {
  const [sessoes, setSessoes] = useState([]);
  const [obreiros, setObreiros] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isSaving, setIsSaving] = useState(false);
  const { toast } = useToast();

  // Tab 1 state
  const [selectedSessaoId, setSelectedSessaoId] = useState('');
  const [presencasAtuais, setPresencasAtuais] = useState({}); // { obreiroId: boolean }
  const [isPresencasLoading, setIsPresencasLoading] = useState(false);

  // Tab 2 state
  const [filterSearch, setFilterSearch] = useState('');
  const [filterPeriod, setFilterPeriod] = useState('2025'); 
  const [reportData, setReportData] = useState([]);

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      // Fetch Sessões
      const { data: sData, error: sError } = await supabase
        .from('sessoes')
        .select('*')
        .order('data', { ascending: true });
      if (sError) throw sError;

      // Fetch Obreiros
      const { data: oData, error: oError } = await supabase
        .from('obreiros')
        .select('id, nome, old_id, cim, ativo')
        .eq('ativo', true)
        .order('nome');
      if (oError) throw oError;

      setSessoes(sData || []);
      setObreiros(oData || []);
      
      if (sData && sData.length > 0 && !selectedSessaoId) {
        setSelectedSessaoId(sData[0].id);
      }
    } catch (err) {
      console.error(err);
      setError("Falha ao carregar dados básicos.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  useSupabaseSync('sessoes', fetchData);
  useSupabaseSync('presencas', () => {
    if (selectedSessaoId) loadPresencas(selectedSessaoId);
    generateReport();
  });

  const loadPresencas = async (sessaoId) => {
    setIsPresencasLoading(true);
    try {
      const { data, error } = await supabase
        .from('presencas')
        .select('obreiro_id, presente')
        .eq('sessao_id', sessaoId);
        
      if (error) throw error;
      
      const pMap = {};
      if (data) {
        data.forEach(p => {
          pMap[p.obreiro_id] = p.presente;
        });
      }
      setPresencasAtuais(pMap);
    } catch (err) {
      toast({ title: 'Erro', description: 'Falha ao carregar presenças desta sessão.', variant: 'destructive' });
    } finally {
      setIsPresencasLoading(false);
    }
  };

  useEffect(() => {
    if (selectedSessaoId) {
      loadPresencas(selectedSessaoId);
    }
  }, [selectedSessaoId]);

  const handleTogglePresenca = (obreiroId) => {
    setPresencasAtuais(prev => ({
      ...prev,
      [obreiroId]: !prev[obreiroId]
    }));
  };

  const handleSavePresencas = async () => {
    if (!selectedSessaoId) return;
    setIsSaving(true);
    try {
      // Create updates/inserts
      const toUpsert = obreiros.map(o => ({
        sessao_id: selectedSessaoId,
        obreiro_id: o.id,
        presente: !!presencasAtuais[o.id],
        status: presencasAtuais[o.id] ? 'Presente' : 'Ausente'
      }));

      // In Supabase, usually we'd upsert based on unique constraint (sessao_id, obreiro_id).
      // If we don't have that, we delete and insert. Let's delete and insert to be safe.
      await supabase.from('presencas').delete().eq('sessao_id', selectedSessaoId);
      const { error } = await supabase.from('presencas').insert(toUpsert);
      
      if (error) throw error;
      
      toast({ title: 'Sucesso', description: 'Presenças salvas com sucesso!' });
      generateReport(); // Refresh report data
    } catch (err) {
      console.error(err);
      toast({ title: 'Erro', description: 'Erro ao salvar presenças.', variant: 'destructive' });
    } finally {
      setIsSaving(false);
    }
  };

  // --- Report Logic ---
  const dateMatchesPeriod = (dateString, period) => {
    if (!period || !dateString) return true; // if no period selected, match all
    const [year, month] = dateString.split('-');
    
    if (period === '2025') return year === '2025';
    if (period === '2026') return year === '2026';
    if (period.length === 2 && !isNaN(period)) return month === period; // ex: '03'
    if (period === 'Jan-Jun 2025') return year === '2025' && parseInt(month) >= 1 && parseInt(month) <= 6;
    if (period === 'Jul-Dez 2025') return year === '2025' && parseInt(month) >= 7 && parseInt(month) <= 12;
    
    return true;
  };

  const generateReport = useCallback(async () => {
    if (loading) return;
    try {
      // Filter sessions based on period
      const sessoesPeriodo = sessoes.filter(s => dateMatchesPeriod(s.data, filterPeriod));
      const sessoesIds = sessoesPeriodo.map(s => s.id);
      
      if (sessoesIds.length === 0) {
        setReportData([]);
        return;
      }

      // Fetch all presences for these sessions
      const { data: pData, error } = await supabase
        .from('presencas')
        .select('*')
        .in('sessao_id', sessoesIds);
        
      if (error) throw error;

      // Calculate for each obreiro
      const report = obreiros.map(o => {
        // filter by search term early
        if (filterSearch && !o.nome.toLowerCase().includes(filterSearch.toLowerCase()) && !String(o.old_id||o.cim||'').includes(filterSearch)) {
          return null;
        }

        const presencasObreiro = pData ? pData.filter(p => p.obreiro_id === o.id) : [];
        const presentesCount = presencasObreiro.filter(p => p.presente).length;
        // Total sessions considered is either the sessions they have a record for, or total sessions in period.
        // Let's assume total sessions in period is the baseline for %
        const totalSessoes = sessoesIds.length;
        const ausentesCount = totalSessoes - presentesCount;
        const porcentagem = totalSessoes > 0 ? ((presentesCount / totalSessoes) * 100).toFixed(2) : '0.00';

        return {
          ...o,
          presentes: presentesCount,
          ausentes: ausentesCount,
          porcentagem: parseFloat(porcentagem)
        };
      }).filter(Boolean);

      setReportData(report);
      
    } catch (err) {
      console.error("Error generating report", err);
    }
  }, [sessoes, obreiros, filterPeriod, filterSearch, loading]);

  useEffect(() => {
    generateReport();
  }, [generateReport]);


  const handleGeneratePdf = () => {
    try {
      const filtersStr = `${filterSearch ? `Busca: ${filterSearch} | ` : ''}Período: ${filterPeriod || 'Todos'}`;
      const blob = generatePresencaReportPDF(reportData, filtersStr);
      downloadPDF(blob, generateFilename('Relatorio_Presencas'));
      toast({ title: 'Sucesso', description: 'PDF gerado com sucesso!' });
    } catch(err) {
      toast({ title: 'Erro', description: 'Falha ao gerar PDF.', variant: 'destructive' });
    }
  };

  const handleGenerateXLS = () => {
    try {
      const headers = ["Nome Completo", "CIM", "Sessões Presente", "Sessões Ausente", "Taxa de Presença (%)"];
      const data = reportData.map(o => [
        o.nome,
        o.old_id || o.cim || '-',
        o.presentes,
        o.ausentes,
        `${o.porcentagem}%`
      ]);
      downloadXLS(data, headers, generateFilename('Relatorio_Presencas'));
      toast({ title: 'Sucesso', description: 'XLS gerado com sucesso!' });
    } catch(err) {
      toast({ title: 'Erro', description: 'Falha ao gerar XLS.', variant: 'destructive' });
    }
  };

  if (loading) {
    return (
      <AreaRestritaLayout>
        <div className="flex flex-col items-center justify-center py-20">
          <RefreshCw className="w-10 h-10 animate-spin text-[#0a192f] mb-4" />
          <p className="text-gray-600 font-medium">Carregando dados...</p>
        </div>
      </AreaRestritaLayout>
    );
  }

  return (
    <AreaRestritaLayout>
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
        <div className="flex items-center gap-3">
          <div className="bg-[#0a192f] p-3 rounded-lg"><CheckSquare className="text-[#ffd700] w-6 h-6" /></div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Gerenciador de Presenças</h1>
            <p className="text-gray-500 text-sm">Controle de frequência e geração de relatórios</p>
          </div>
        </div>
      </div>

      <Tabs defaultValue="registro" className="w-full">
        <TabsList className="mb-6 flex flex-wrap h-auto gap-2 bg-white p-2 rounded-xl shadow-sm border border-gray-100">
          <TabsTrigger value="registro" className="data-[state=active]:bg-[#0a192f] data-[state=active]:text-[#ffd700] px-6 py-2.5 rounded-lg font-bold">
            <CheckSquare className="w-4 h-4 mr-2" /> Confirmação de Presença
          </TabsTrigger>
          <TabsTrigger value="relatorio" className="data-[state=active]:bg-[#0a192f] data-[state=active]:text-[#ffd700] px-6 py-2.5 rounded-lg font-bold">
            <FileText className="w-4 h-4 mr-2" /> Relatório de Presenças
          </TabsTrigger>
        </TabsList>

        <TabsContent value="registro" className="space-y-6">
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
            <div className="flex flex-col md:flex-row gap-4 items-end mb-6">
              <div className="flex-1 w-full">
                <label className="block text-xs font-bold text-gray-600 mb-1 uppercase tracking-wider">Selecione a Sessão</label>
                <select 
                  value={selectedSessaoId} 
                  onChange={(e) => setSelectedSessaoId(e.target.value)}
                  className="w-full p-3 border border-gray-200 rounded-lg text-gray-900 bg-gray-50 focus:bg-white focus:ring-2 focus:ring-[#0a192f] outline-none"
                >
                  {sessoes.map(s => (
                    <option key={s.id} value={s.id}>
                      {s.data ? new Date(s.data).toLocaleDateString('pt-BR') : '-'} - {s.tipo || 'Sessão'} ({s.descricao || 'Sem descrição'})
                    </option>
                  ))}
                </select>
              </div>
              <Button onClick={handleSavePresencas} disabled={isSaving || isPresencasLoading} className="bg-[#0a192f] text-[#ffd700] hover:bg-[#0a192f]/90 px-8 font-bold h-[48px] w-full md:w-auto">
                {isSaving ? <RefreshCw className="w-4 h-4 mr-2 animate-spin"/> : <Save className="w-4 h-4 mr-2"/>}
                Salvar Presenças
              </Button>
            </div>

            {isPresencasLoading ? (
              <div className="py-12 text-center text-gray-500 flex flex-col items-center">
                <RefreshCw className="w-8 h-8 animate-spin text-[#0a192f] mb-3"/> Carregando lista...
              </div>
            ) : (
              <div className="overflow-x-auto border border-gray-100 rounded-lg">
                <table className="w-full text-left">
                  <thead className="bg-[#f8fafc] border-b border-gray-200 text-gray-700 font-bold text-sm">
                    <tr>
                      <th className="p-4 w-16 text-center">Status</th>
                      <th className="p-4">Irmão</th>
                      <th className="p-4">CIM</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {obreiros.map(o => {
                      const isPresente = !!presencasAtuais[o.id];
                      return (
                        <tr key={o.id} className="hover:bg-blue-50/50 transition-colors cursor-pointer" onClick={() => handleTogglePresenca(o.id)}>
                          <td className="p-4 text-center">
                            <div className={`w-6 h-6 mx-auto rounded border flex items-center justify-center transition-colors ${isPresente ? 'bg-green-500 border-green-600 text-white' : 'bg-white border-gray-300'}`}>
                              {isPresente && <CheckSquare className="w-4 h-4" />}
                            </div>
                          </td>
                          <td className="p-4 font-bold text-gray-900">{o.nome}</td>
                          <td className="p-4 text-gray-600 font-mono text-sm">{o.old_id || o.cim || '-'}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </TabsContent>

        <TabsContent value="relatorio" className="space-y-6">
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
              <div>
                <label className="block text-xs font-bold text-gray-600 mb-1 uppercase tracking-wider">Buscar Irmão</label>
                <div className="relative">
                  <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input 
                    type="text" placeholder="Nome ou CIM..." 
                    value={filterSearch} onChange={e=>setFilterSearch(e.target.value)} 
                    className="w-full pl-9 pr-4 py-2.5 border border-gray-200 rounded-lg text-gray-900 bg-gray-50 focus:bg-white focus:ring-2 focus:ring-[#0a192f] outline-none" 
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-600 mb-1 uppercase tracking-wider">Período de Sessões</label>
                <select value={filterPeriod} onChange={e=>setFilterPeriod(e.target.value)} className="w-full p-2.5 border border-gray-200 rounded-lg text-gray-900 bg-gray-50 focus:bg-white focus:ring-2 focus:ring-[#0a192f] outline-none">
                  <option value="">Todos os tempos</option>
                  <option value="2025">2025 Inteiro</option>
                  <option value="2026">2026 Inteiro</option>
                  <option value="Jan-Jun 2025">Janeiro a Junho 2025</option>
                  <option value="Jul-Dez 2025">Julho a Dezembro 2025</option>
                  <optgroup label="Meses Específicos">
                    <option value="01">Janeiro</option><option value="02">Fevereiro</option><option value="03">Março</option>
                    <option value="04">Abril</option><option value="05">Maio</option><option value="06">Junho</option>
                    <option value="07">Julho</option><option value="08">Agosto</option><option value="09">Setembro</option>
                    <option value="10">Outubro</option><option value="11">Novembro</option><option value="12">Dezembro</option>
                  </optgroup>
                </select>
              </div>
            </div>

            <div className="flex justify-end gap-2 mb-4">
              <Button onClick={handleGenerateXLS} disabled={reportData.length===0} className="bg-green-600 text-white hover:bg-green-700 shadow-md font-bold px-4 py-2 h-auto text-xs">
                <FileSpreadsheet className="w-4 h-4 mr-2"/> XLS
              </Button>
              <Button onClick={handleGeneratePdf} disabled={reportData.length===0} className="bg-red-600 text-white hover:bg-red-700 shadow-md font-bold px-4 py-2 h-auto text-xs">
                <Download className="w-4 h-4 mr-2"/> PDF
              </Button>
            </div>

            <div className="overflow-x-auto border border-gray-100 rounded-lg">
              <table className="w-full text-left">
                <thead className="bg-[#f8fafc] border-b border-gray-200 text-gray-700 font-bold text-xs uppercase tracking-wider">
                  <tr>
                    <th className="p-4">Irmão / CIM</th>
                    <th className="p-4 text-center">Sessões Presente</th>
                    <th className="p-4 text-center">Sessões Ausente</th>
                    <th className="p-4 text-center">Taxa de Presença</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {reportData.map(o => (
                    <tr key={o.id} className="hover:bg-blue-50/50 transition-colors">
                      <td className="p-4">
                        <p className="font-bold text-gray-900">{o.nome}</p>
                        <p className="text-xs text-gray-500 font-mono">CIM: {o.old_id || o.cim || '-'}</p>
                      </td>
                      <td className="p-4 text-center font-bold text-green-600">{o.presentes}</td>
                      <td className="p-4 text-center font-bold text-red-500">{o.ausentes}</td>
                      <td className="p-4 text-center">
                        <span className={`px-2 py-1 rounded text-xs font-bold ${o.porcentagem >= 75 ? 'bg-green-100 text-green-800' : o.porcentagem >= 50 ? 'bg-amber-100 text-amber-800' : 'bg-red-100 text-red-800'}`}>
                          {o.porcentagem}%
                        </span>
                      </td>
                    </tr>
                  ))}
                  {reportData.length === 0 && (
                    <tr>
                      <td colSpan="4" className="p-10 text-center text-gray-500 bg-gray-50 font-medium">Nenhum dado de presença encontrado para os filtros.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </AreaRestritaLayout>
  );
};

export default PresencasManager;