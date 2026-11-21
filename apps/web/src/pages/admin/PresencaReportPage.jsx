import React, { useState, useEffect } from 'react';
import AdminLayout from '@/components/AdminLayout';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from '@/components/ui/button';
import { supabase } from '@/lib/customSupabaseClient';
import { useSupabaseSync } from '@/utils/SupabaseDataSync';
import { BarChart3, Users, Calendar, Download, ClipboardCheck, RefreshCw } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { generatePresencaReportPDF, generateSessionReportPDF, downloadPDF, generateFilename } from '@/utils/pdfGenerationUtils';

import ObreiroReportTab from '@/components/admin/ObreiroReportTab';
import SessaoReportTab from '@/components/admin/SessaoReportTab';
import EstatisticasTab from '@/components/admin/EstatisticasTab';
import ExportarTab from '@/components/admin/ExportarTab';
import ConfirmacoesReportTab from '@/components/admin/ConfirmacoesReportTab';

const PresencaReportPage = () => {
  const [data, setData] = useState({ sessoes: [], obreiros: [], presencas: [], confirmacoes: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState('obreiros');
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);
  const { toast } = useToast();

  const fetchReports = async () => {
    setLoading(true);
    try {
      const [sessoesRes, obreirosRes, presencasRes] = await Promise.all([
        supabase.from('sessoes').select('*').order('data', {ascending: false}),
        supabase.from('obreiros').select('*'),
        supabase.from('presencas').select('*')
      ]);

      if (sessoesRes.error) throw sessoesRes.error;
      if (obreirosRes.error) throw obreirosRes.error;
      if (presencasRes.error) throw presencasRes.error;

      setData({
        sessoes: sessoesRes.data || [],
        obreiros: obreirosRes.data || [],
        presencas: presencasRes.data || [],
        confirmacoes: [] // Supabase confirmed presences structure is same for now
      });
      setError(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReports();
  }, []);

  useSupabaseSync('presencas', fetchReports);

  const handleGeneratePdf = () => {
    setIsGeneratingPdf(true);
    try {
      let blob;
      if (activeTab === 'sessoes') {
        blob = generateSessionReportPDF(data.sessoes, "Todas as Sessões (Supabase)");
        downloadPDF(blob, generateFilename('Sessoes'));
      } else if (activeTab === 'estatisticas' || activeTab === 'obreiros') {
        const presencaStats = data.sessoes.map(s => {
          const presentes = data.presencas.filter(p => p.sessao_id === s.id && p.status === 'Presente').length;
          return { ...s, presentes };
        });
        blob = generatePresencaReportPDF(presencaStats, "Estatísticas de Presença");
        downloadPDF(blob, generateFilename('Presencas'));
      } else {
        toast({ title: 'Aviso', description: "Exportação não suportada nesta aba.", variant: 'default' });
      }
      if (blob) toast({ title: 'Sucesso', description: 'Relatório gerado!' });
    } catch (err) {
      toast({ title: 'Erro', description: 'Erro ao gerar PDF.', variant: 'destructive' });
    } finally {
      setIsGeneratingPdf(false);
    }
  };

  return (
    <AdminLayout>
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 mb-8 bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
        <div className="flex items-center gap-4">
          <div className="bg-[#0a192f] p-4 rounded-xl shadow-inner">
            <BarChart3 className="w-8 h-8 text-[#ffd700]" />
          </div>
          <div>
            <h1 className="text-3xl font-extrabold text-[#0a192f] tracking-tight">Relatórios Supabase</h1>
            <p className="text-gray-500 font-medium mt-1">Dados reais obtidos diretamente do banco</p>
          </div>
        </div>
        <Button variant="outline" onClick={handleGeneratePdf} disabled={isGeneratingPdf || loading} className="border-blue-200 text-blue-700 hover:bg-blue-50">
          <Download className="w-4 h-4 mr-2"/> {isGeneratingPdf ? 'Gerando...' : 'Gerar PDF'}
        </Button>
      </div>

      {loading ? (
        <div className="p-12 text-center text-gray-500 bg-white rounded-xl flex flex-col items-center shadow-sm">
          <RefreshCw className="w-8 h-8 animate-spin mb-4 text-[#0a192f]" />
          Processando dados e estatísticas...
        </div>
      ) : error ? (
        <div className="p-8 text-center text-red-500 bg-white rounded-xl shadow-sm">
          <p>Erro ao carregar dados: {error}</p>
          <Button onClick={fetchReports} variant="outline" className="mt-4">Tentar Novamente</Button>
        </div>
      ) : (
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="mb-6 bg-white border border-gray-200 shadow-sm rounded-xl p-1 flex flex-wrap h-auto gap-1">
            <TabsTrigger value="obreiros" className="rounded-lg data-[state=active]:bg-[#0a192f] data-[state=active]:text-[#ffd700] py-2.5">
              <Users className="w-4 h-4 mr-2"/> Por Irmão
            </TabsTrigger>
            <TabsTrigger value="sessoes" className="rounded-lg data-[state=active]:bg-[#0a192f] data-[state=active]:text-[#ffd700] py-2.5">
              <Calendar className="w-4 h-4 mr-2"/> Por Sessão
            </TabsTrigger>
            <TabsTrigger value="confirmacoes" className="rounded-lg data-[state=active]:bg-[#0a192f] data-[state=active]:text-[#ffd700] py-2.5">
              <ClipboardCheck className="w-4 h-4 mr-2"/> Confirmações
            </TabsTrigger>
            <TabsTrigger value="estatisticas" className="rounded-lg data-[state=active]:bg-[#0a192f] data-[state=active]:text-[#ffd700] py-2.5">
              <BarChart3 className="w-4 h-4 mr-2"/> Estatísticas
            </TabsTrigger>
            <TabsTrigger value="exportar" className="rounded-lg data-[state=active]:bg-[#0a192f] data-[state=active]:text-[#ffd700] py-2.5">
              <Download className="w-4 h-4 mr-2"/> Exportar
            </TabsTrigger>
          </TabsList>

          <TabsContent value="obreiros"><ObreiroReportTab {...data} /></TabsContent>
          <TabsContent value="sessoes"><SessaoReportTab {...data} /></TabsContent>
          <TabsContent value="confirmacoes"><ConfirmacoesReportTab {...data} /></TabsContent>
          <TabsContent value="estatisticas"><EstatisticasTab {...data} /></TabsContent>
          <TabsContent value="exportar"><ExportarTab {...data} /></TabsContent>
        </Tabs>
      )}
    </AdminLayout>
  );
};

export default PresencaReportPage;