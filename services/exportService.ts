import type { Report } from '../types';
import jsPDF from 'jspdf';
import 'jspdf-autotable';
import papaparse from 'papaparse';

// Fix: Use module augmentation to correctly add jspdf-autotable types to the jsPDF instance.
// This ensures that all standard jsPDF methods are available and provides types for autoTable.
declare module 'jspdf' {
  interface jsPDF {
    autoTable: (options: any) => jsPDF;
    lastAutoTable: { finalY: number };
  }
}

/**
 * Generates a professional-looking PDF for a single production report.
 * @param report The report to export.
 */
export const exportReportToPdf = (report: Report) => {
  // Fix: Removed incorrect type casting. With module augmentation, the 'doc' object has the correct type.
  const doc = new jsPDF();
  const totalDowntime = report.downtime.reduce((acc, dt) => acc + dt.duration, 0);
  const efficiency = report.targetQuantity > 0 ? ((report.actualQuantity / report.targetQuantity) * 100).toFixed(2) : 'N/A';

  doc.setFontSize(18);
  doc.text('Relatório Diário de Produção - Zanvexis', 14, 22);
  doc.setFontSize(11);
  doc.setTextColor(100);

  doc.autoTable({
    startY: 30,
    head: [['Campo', 'Valor']],
    body: [
      ['Data', report.date],
      ['Turno', report.shift],
      ['Linha/Estação', report.line],
      ['Nome do Operador', report.workerName],
      ['Meta de Produção', report.targetQuantity.toString()],
      ['Produção Real', report.actualQuantity.toString()],
      ['Eficiência', `${efficiency}%`],
      ['Problemas de Qualidade (Defeitos)', report.qualityIssues.toString()],
      ['Tempo Total de Parada', `${totalDowntime} min`],
    ],
    theme: 'grid',
  });

  if (report.downtime.length > 0) {
    doc.autoTable({
      // Fix: Use the correctly typed `lastAutoTable` property.
      startY: doc.lastAutoTable.finalY + 10,
      head: [['Duração (min)', 'Motivo da Parada']],
      body: report.downtime.map(dt => [dt.duration.toString(), dt.reason]),
      theme: 'grid',
    });
  }

  if (report.notes) {
    // Fix: Use the correctly typed `lastAutoTable` property.
    doc.text('Observações:', 14, doc.lastAutoTable.finalY + 10);
    const splitNotes = doc.splitTextToSize(report.notes, 180);
    doc.text(splitNotes, 14, doc.lastAutoTable.finalY + 16);
  }

  doc.save(`relatorio_${report.date}_${report.line}.pdf`);
};

/**
 * Generates a CSV file from a list of production reports.
 * @param reports The array of reports to export.
 */
export const exportReportsToCsv = (reports: Report[]) => {
  const flattenedData = reports.map(report => ({
    id: report.id,
    data: report.date,
    turno: report.shift,
    linha: report.line,
    operador: report.workerName,
    meta_producao: report.targetQuantity,
    producao_real: report.actualQuantity,
    eficiencia: report.targetQuantity > 0 ? ((report.actualQuantity / report.targetQuantity) * 100).toFixed(2) + '%' : 'N/A',
    defeitos: report.qualityIssues,
    tempo_total_parada_min: report.downtime.reduce((acc, dt) => acc + dt.duration, 0),
    motivos_parada: report.downtime.map(dt => `${dt.reason} (${dt.duration} min)`).join('; '),
    observacoes: report.notes || '',
  }));

  const csv = papaparse.unparse(flattenedData);

  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  if (link.download !== undefined) {
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', 'relatorios_producao_zanvexis.csv');
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }
};
