import jsPDF from 'jspdf';
import 'jspdf-autotable';

export const generateFilename = (type) => {
  const timestamp = Date.now();
  return `Relatorio_${type}_${timestamp}.pdf`;
};

export const downloadPDF = (blob, filename) => {
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = filename;
  link.click();
};

export const generateObreiroReportPDF = (data, filtersStr) => {
  const doc = new jsPDF('landscape');
  
  doc.setFontSize(16);
  doc.text('Relatório Completo de Obreiros', 14, 20);
  doc.setFontSize(10);
  const timestamp = new Date().toLocaleString('pt-BR');
  doc.text(`Gerado em: ${timestamp}`, 14, 28);
  if (filtersStr) doc.text(`Filtros: ${filtersStr}`, 14, 34);
  
  const columns = ["Nome", "CIM", "Grau", "Cargo Admin", "Nascimento", "Casamento", "Esposa", "Filhos", "Criado Em"];
  
  const rows = data.map(item => {
    const filhosStr = (item.filhos_obreiros || []).map(f => `${f.nome}`).join(', ');
    return [
      item.nome || '-',
      item.old_id || item.cim || '-',
      item.grau_masonico || '-',
      item.cargo_administrativo || '-',
      item.data_nascimento ? new Date(item.data_nascimento).toLocaleDateString('pt-BR') : '-',
      item.data_casamento ? new Date(item.data_casamento).toLocaleDateString('pt-BR') : '-',
      item.nome_esposa || '-',
      filhosStr || '-',
      item.criado_em ? new Date(item.criado_em).toLocaleDateString('pt-BR') : '-'
    ];
  });

  doc.autoTable({
    head: [columns],
    body: rows,
    startY: 40,
    theme: 'grid',
    styles: { fontSize: 8, cellPadding: 2 }
  });

  return doc.output('blob');
};

export const generateBirthdayReportPDF = (data, filtersStr) => {
  const doc = new jsPDF('landscape');
  
  doc.setFontSize(16);
  doc.text('Relatório de Aniversários Completo', 14, 20);
  doc.setFontSize(10);
  const timestamp = new Date().toLocaleString('pt-BR');
  doc.text(`Gerado em: ${timestamp}`, 14, 28);
  if (filtersStr) {
    doc.text(`Filtros: ${filtersStr}`, 14, 34);
  }
  
  const columns = ["Irmão", "CIM", "Grau", "Nascimento", "Iniciação", "Casamento", "Esposa (Nascimento)", "Filhos (Nascimento)"];
  
  const rows = data.map(item => {
    const filhosStr = (item.filhos_obreiros || []).map(f => `${f.nome} (${f.data_nascimento ? new Date(f.data_nascimento).toLocaleDateString('pt-BR') : '?'})`).join('\n');
    return [
      item.nome || '-',
      item.old_id || item.cim || '-',
      item.grau_masonico || '-',
      item.data_nascimento ? new Date(item.data_nascimento).toLocaleDateString('pt-BR') : '-',
      item.data_iniciacao ? new Date(item.data_iniciacao).toLocaleDateString('pt-BR') : '-',
      item.data_casamento ? new Date(item.data_casamento).toLocaleDateString('pt-BR') : '-',
      item.nome_esposa ? `${item.nome_esposa} (${item.data_cunhada ? new Date(item.data_cunhada).toLocaleDateString('pt-BR') : '?'})` : '-',
      filhosStr || '-'
    ];
  });

  doc.autoTable({
    head: [columns],
    body: rows,
    startY: 40,
    theme: 'grid',
    styles: { fontSize: 8, cellPadding: 2 }
  });

  return doc.output('blob');
};

export const generatePresencaReportPDF = (data, filtersStr) => {
  const doc = new jsPDF();
  
  doc.setFontSize(16);
  doc.text('Relatório de Presenças', 14, 20);
  doc.setFontSize(10);
  const timestamp = new Date().toLocaleString('pt-BR');
  doc.text(`Gerado em: ${timestamp}`, 14, 28);
  if (filtersStr) doc.text(`Filtros: ${filtersStr}`, 14, 34);
  
  const columns = ["Nome Completo", "CIM", "Sessões Presente", "Sessões Ausente", "Taxa de Presença (%)"];
  
  const rows = data.map(item => [
    item.nome || '-',
    item.cim || '-',
    item.presentes.toString(),
    item.ausentes.toString(),
    `${item.porcentagem}%`
  ]);

  doc.autoTable({
    head: [columns],
    body: rows,
    startY: 40,
    theme: 'grid'
  });

  return doc.output('blob');
};

export const generateSessionReportPDF = (data, filtersStr) => {
  const doc = new jsPDF();
  doc.setFontSize(16);
  doc.text('Relatório de Sessões', 14, 20);
  doc.setFontSize(10);
  if (filtersStr) doc.text(`Filtros: ${filtersStr}`, 14, 28);
  
  const columns = ["Data", "Tipo", "Descrição", "Local"];
  const rows = data.map(item => [
    item.data ? new Date(item.data).toLocaleDateString('pt-BR') : '-',
    item.tipo === 'Sessão Especial' ? 'Sessão Magna' : (item.tipo || '-'),
    item.descricao || '-',
    item.local || '-'
  ]);

  doc.autoTable({
    head: [columns],
    body: rows,
    startY: 35,
    theme: 'grid'
  });

  return doc.output('blob');
};

export const generateAgapeReportPDF = (data, filtersStr) => {
  const doc = new jsPDF();
  doc.setFontSize(16);
  doc.text('Relatório de Ágapes', 14, 20);
  doc.setFontSize(10);
  if (filtersStr) doc.text(`Filtros: ${filtersStr}`, 14, 28);
  
  const columns = ["Data", "Descrição", "Dupla Responsável", "Custo (R$)"];
  const rows = data.map(item => [
    item.data ? new Date(item.data).toLocaleDateString('pt-BR') : '-',
    item.descricao || '-',
    item.responsaveis || '-',
    item.valor_total ? Number(item.valor_total).toFixed(2).replace('.', ',') : '0,00'
  ]);

  doc.autoTable({
    head: [columns],
    body: rows,
    startY: 35,
    theme: 'grid'
  });

  return doc.output('blob');
};