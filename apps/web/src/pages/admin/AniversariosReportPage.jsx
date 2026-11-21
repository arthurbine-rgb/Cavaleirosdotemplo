import React, { useState, useEffect, useCallback } from 'react';
import AreaRestritaLayout from '@/components/AreaRestritaLayout';
import { supabase } from '@/lib/customSupabaseClient';
import { Button } from '@/components/ui/button';
import { Download, Gift, ArrowLeft, RefreshCw, AlertCircle, FileSpreadsheet, Search } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { generateBirthdayReportPDF, downloadPDF, generateFilename } from '@/utils/pdfGenerationUtils';
import { formatDateDDMMYYYY } from '@/utils/calculateAge';
import { downloadXLS } from '@/utils/exportUtils';
import { Link } from 'react-router-dom';

const AniversariosReportPage = () => {
  const [obreiros, setObreiros] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // Filters
  const [filterSearch, setFilterSearch] = useState('');
  const [filterPeriod, setFilterPeriod] = useState(''); // '', '01', ..., '12', '2025', 'Jan-Jun', 'Jul-Dez'
  
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);
  const { toast } = useToast();

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const { data, error: fetchError } = await supabase
        .from('obreiros')
        .select(`
          *,
          filhos_obreiros(*)
        `)
        .eq('ativo', true);

      if (fetchError) throw fetchError;

      if (data) {
        setObreiros(data);
      }
    } catch (err) {
      console.error("Error fetching obreiros:", err);
      setError("Falha ao carregar os dados de relatórios.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const dateMatchesPeriod = (dateString, period) => {
    if (!period || !dateString) return false; // Se não tem período selecionado, mostra todos (handled later). Se não tem data, não match.
    
    const [year, month] = dateString.split('-');
    
    if (period.length === 2 && !isNaN(period)) {
      // Month filter (e.g. '03')
      return month === period;
    } else if (period.length === 4 && !isNaN(period)) {
      // Year filter (e.g. '2025')
      return year === period;
    } else if (period === 'Jan-Jun') {
      const m = parseInt(month, 10);
      return m >= 1 && m <= 6;
    } else if (period === 'Jul-Dez') {
      const m = parseInt(month, 10);
      return m >= 7 && m <= 12;
    }
    return false;
  };

  const filteredData = obreiros.filter(o => {
    // 1. Name/CIM filter
    const searchMatch = !filterSearch || 
      o.nome.toLowerCase().includes(filterSearch.toLowerCase()) || 
      String(o.old_id || '').includes(filterSearch);
      
    // 2. Period filter across ALL dates
    let periodMatch = true;
    if (filterPeriod) {
       const hasCivil = dateMatchesPeriod(o.data_nascimento, filterPeriod);
       const hasMasonic = dateMatchesPeriod(o.data_iniciacao, filterPeriod);
       const hasMarriage = dateMatchesPeriod(o.data_casamento, filterPeriod);
       const hasSpouse = dateMatchesPeriod(o.data_cunhada, filterPeriod);
       const hasChildren = (o.filhos_obreiros || []).some(f => dateMatchesPeriod(f.data_nascimento, filterPeriod));
       
       periodMatch = hasCivil || hasMasonic || hasMarriage || hasSpouse || hasChildren;
    }

    return searchMatch && periodMatch;
  });

  const handleGeneratePdf = () => {
    setIsGeneratingPdf(true);
    try {
      const filtersStr = `${filterSearch ? `Busca: ${filterSearch} | ` : ''}Período: ${filterPeriod || 'Todos'}`;
      const blob = generateBirthdayReportPDF(filteredData, filtersStr);
      downloadPDF(blob, generateFilename('Relatorio_Aniversarios_Geral'));
      toast({ title: 'Sucesso', description: 'Relatório PDF gerado!' });
    } catch (err) {
      toast({ title: 'Erro', description: 'Falha ao gerar o PDF.', variant: 'destructive' });
      console.error(err);
    } finally {
      setIsGeneratingPdf(false);
    }
  };

  const handleGenerateXLS = () => {
    try {
      const headers = [
        "Irmão", "CIM", "Grau Maçônico", 
        "Nascimento (Civil)", "Iniciação (Maçônico)", 
        "Casamento", "Esposa", "Nascimento (Esposa)", 
        "Filhos (Nomes e Nascimentos)"
      ];
      const data = filteredData.map(o => {
        const filhosStr = (o.filhos_obreiros || []).map(f => `${f.nome} (${formatDateDDMMYYYY(f.data_nascimento) || '?'})`).join('; ');
        return [
          o.nome,
          o.old_id || o.cim || '-',
          o.grau_masonico || '-',
          formatDateDDMMYYYY(o.data_nascimento) || '-',
          formatDateDDMMYYYY(o.data_iniciacao) || '-',
          formatDateDDMMYYYY(o.data_casamento) || '-',
          o.nome_esposa || '-',
          formatDateDDMMYYYY(o.data_cunhada) || '-',
          filhosStr || '-'
        ];
      });
      downloadXLS(data, headers, generateFilename('Relatorio_Aniversarios_Geral'));
      toast({ title: 'Sucesso', description: 'Relatório XLS gerado!' });
    } catch(err) {
      toast({ title: 'Erro', description: 'Falha ao gerar XLS.', variant: 'destructive' });
    }
  };

  return (
    <AreaRestritaLayout>
      <div className="mb-4">
        <Link to="/area-restrita/dashboard" className="inline-flex items-center text-sm font-medium text-gray-500 hover:text-[#0a192f] transition-colors">
          <ArrowLeft className="w-4 h-4 mr-1" /> Voltar ao Dashboard
        </Link>
      </div>

      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
        <div className="flex items-center gap-3">
          <div className="bg-[#0a192f] p-3 rounded-lg"><Gift className="text-[#ffd700] w-6 h-6" /></div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Relatório Completo de Aniversários</h1>
            <p className="text-gray-500 text-sm">Todos os aniversários (Civil, Maçônico, Casamento, Esposa e Filhos)</p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button onClick={handleGenerateXLS} disabled={loading || filteredData.length===0} className="bg-green-600 text-white hover:bg-green-700 shadow-md font-bold px-4 py-2 h-auto">
            <FileSpreadsheet className="w-4 h-4 mr-2"/> Exportar XLS
          </Button>
          <Button onClick={handleGeneratePdf} disabled={isGeneratingPdf || loading || filteredData.length===0} className="bg-red-600 text-white hover:bg-red-700 shadow-md font-bold px-4 py-2 h-auto">
            <Download className="w-4 h-4 mr-2"/> Exportar PDF
          </Button>
        </div>
      </div>

      <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
            <label className="block text-xs font-bold text-gray-600 mb-1 uppercase tracking-wider">Período de Aniversário</label>
            <select value={filterPeriod} onChange={e=>setFilterPeriod(e.target.value)} className="w-full p-2.5 border border-gray-200 rounded-lg text-gray-900 bg-gray-50 focus:bg-white focus:ring-2 focus:ring-[#0a192f] outline-none">
              <option value="">Todos os tempos</option>
              <optgroup label="Por Mês">
                <option value="01">Janeiro</option><option value="02">Fevereiro</option><option value="03">Março</option>
                <option value="04">Abril</option><option value="05">Maio</option><option value="06">Junho</option>
                <option value="07">Julho</option><option value="08">Agosto</option><option value="09">Setembro</option>
                <option value="10">Outubro</option><option value="11">Novembro</option><option value="12">Dezembro</option>
              </optgroup>
              <optgroup label="Por Ano / Semestre">
                <option value="2025">2025 Inteiro</option>
                <option value="2026">2026 Inteiro</option>
                <option value="Jan-Jun">Janeiro a Junho</option>
                <option value="Jul-Dez">Julho a Dezembro</option>
              </optgroup>
            </select>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center py-20 bg-white rounded-xl border border-gray-100 shadow-sm">
          <RefreshCw className="w-10 h-10 animate-spin text-[#0a192f] mb-4" />
          <p className="text-gray-600 font-medium">Carregando dados...</p>
        </div>
      ) : error ? (
        <div className="bg-red-50 border border-red-200 rounded-xl p-8 flex flex-col items-center justify-center text-center">
          <AlertCircle className="w-12 h-12 text-red-500 mb-3" />
          <p className="text-red-700 font-semibold mb-4">{error}</p>
          <Button onClick={fetchData} variant="outline" className="border-red-200 text-red-700 hover:bg-red-100">
            <RefreshCw className="w-4 h-4 mr-2" /> Tentar Novamente
          </Button>
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-[#f8fafc] border-b border-gray-200 text-gray-700 font-bold text-sm">
                <tr>
                  <th className="p-4 uppercase tracking-wider text-xs">Irmão</th>
                  <th className="p-4 uppercase tracking-wider text-xs">Nascimento (Civil)</th>
                  <th className="p-4 uppercase tracking-wider text-xs">Iniciação (Maçônico)</th>
                  <th className="p-4 uppercase tracking-wider text-xs">Casamento (Esposa)</th>
                  <th className="p-4 uppercase tracking-wider text-xs">Filhos</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredData.map(o => (
                  <tr key={o.id} className="hover:bg-blue-50/50 transition-colors">
                    <td className="p-4">
                      <p className="font-bold text-[#0a192f]">{o.nome}</p>
                      <p className="text-xs text-gray-500 font-mono">CIM: {o.old_id || '-'}</p>
                    </td>
                    <td className="p-4 text-sm text-gray-700">{formatDateDDMMYYYY(o.data_nascimento) || '-'}</td>
                    <td className="p-4 text-sm text-gray-700">{formatDateDDMMYYYY(o.data_iniciacao) || '-'}</td>
                    <td className="p-4 text-sm text-gray-700">
                      {formatDateDDMMYYYY(o.data_casamento) || '-'}
                      {o.nome_esposa && <span className="block text-xs text-gray-500 mt-0.5">{o.nome_esposa} ({formatDateDDMMYYYY(o.data_cunhada) || '?'})</span>}
                    </td>
                    <td className="p-4">
                      {o.filhos_obreiros && o.filhos_obreiros.length > 0 ? (
                        <div className="space-y-1">
                          {o.filhos_obreiros.map(f => (
                            <div key={f.id} className="text-sm text-gray-700 flex items-center gap-1.5">
                              <span className="w-1.5 h-1.5 rounded-full bg-blue-400"></span>
                              <span className="font-medium">{f.nome}</span>
                              <span className="text-xs text-gray-500">({formatDateDDMMYYYY(f.data_nascimento) || '?'})</span>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <span className="text-gray-400 text-sm">-</span>
                      )}
                    </td>
                  </tr>
                ))}
                {filteredData.length === 0 && (
                  <tr>
                    <td colSpan="5" className="p-10 text-center text-gray-500 font-medium bg-gray-50">
                      Nenhum membro encontrado com os filtros atuais.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </AreaRestritaLayout>
  );
};

export default AniversariosReportPage;