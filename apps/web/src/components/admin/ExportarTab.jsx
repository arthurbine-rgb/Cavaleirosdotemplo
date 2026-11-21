import React from 'react';
import { Button } from '@/components/ui/button';
import { Download, FileText, FileSpreadsheet } from 'lucide-react';
import { calculateObreiroStats, calculateSessionStats } from '@/utils/reportCalculations';

const ExportarTab = ({ obreiros, sessoes, presencas }) => {
  
  const generateCSV = () => {
    const activeObreiros = obreiros.filter(o => o.status === 'Ativo');
    const stats = activeObreiros.map(o => {
      const s = calculateObreiroStats(o.id, sessoes, presencas);
      return `${o.nome},${s.totalSessions},${s.presentes},${s.ausentes},${s.justificados},${s.frequencia}%`;
    });

    const csvContent = "Nome,Total Sessoes,Presente,Ausente,Justificado,Frequencia\n" + stats.join("\n");
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `relatorio_presenca_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const generatePDFPrint = () => {
    // Basic implementation using browser print functionality
    const content = `
      <html>
        <head>
          <title>Relatório de Frequência</title>
          <style>
            body { font-family: Arial, sans-serif; padding: 20px; }
            h1 { color: #0a192f; text-align: center; }
            table { width: 100%; border-collapse: collapse; margin-top: 20px; }
            th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
            th { background-color: #0a192f; color: white; }
          </style>
        </head>
        <body>
          <h1>A∴R∴L∴S∴ Cavaleiros do Templo</h1>
          <h2>Relatório Geral de Frequência</h2>
          <p>Data de geração: ${new Date().toLocaleDateString('pt-BR')}</p>
          <table>
            <thead>
              <tr><th>Irmão</th><th>Total Sessões</th><th>Presente</th><th>Frequência</th></tr>
            </thead>
            <tbody>
              ${obreiros.filter(o => o.status === 'Ativo').map(o => {
                const s = calculateObreiroStats(o.id, sessoes, presencas);
                return `<tr><td>${o.nome}</td><td>${s.totalSessions}</td><td>${s.presentes}</td><td>${s.frequencia}%</td></tr>`;
              }).join('')}
            </tbody>
          </table>
        </body>
      </html>
    `;

    const printWin = window.open('', '', 'height=600,width=800');
    printWin.document.write(content);
    printWin.document.close();
    printWin.focus();
    setTimeout(() => {
      printWin.print();
      printWin.close();
    }, 250);
  };

  return (
    <div className="bg-white p-8 rounded-xl border border-gray-100 shadow-sm max-w-2xl mx-auto text-center space-y-6">
      <div className="bg-blue-50 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
        <Download className="w-8 h-8 text-blue-600"/>
      </div>
      <h2 className="text-2xl font-bold text-[#0a192f]">Exportar Relatórios</h2>
      <p className="text-gray-500">Selecione o formato desejado para exportar os dados consolidados de presença e frequência de todos os irmãos ativos.</p>
      
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4">
        <Button onClick={generateCSV} className="h-14 bg-green-600 hover:bg-green-700 text-white text-lg font-bold">
          <FileSpreadsheet className="w-5 h-5 mr-2"/> Exportar CSV
        </Button>
        <Button onClick={generatePDFPrint} className="h-14 bg-[#0a192f] hover:bg-[#0a192f]/90 text-[#ffd700] text-lg font-bold">
          <FileText className="w-5 h-5 mr-2"/> Imprimir / Salvar PDF
        </Button>
      </div>
    </div>
  );
};

export default ExportarTab;