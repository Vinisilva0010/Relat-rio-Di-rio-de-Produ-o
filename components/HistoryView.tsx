
import React, { useState, useMemo, FC } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import type { Report, Downtime } from '../types';
import { exportReportToPdf, exportReportsToCsv } from '../services/exportService';

interface HistoryViewProps {
  reports: Report[];
  deleteReport: (id: string) => void;
}

/**
 * Displays a list of past reports with filtering and export capabilities.
 */
export const HistoryView: FC<HistoryViewProps> = ({ reports, deleteReport }) => {
  const [filters, setFilters] = useState({ date: '', shift: '', line: '' });
  const [expandedReportId, setExpandedReportId] = useState<string | null>(null);

  const handleFilterChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFilters(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const filteredReports = useMemo(() => {
    return reports.filter(report => {
      const dateMatch = !filters.date || report.date === filters.date;
      const shiftMatch = !filters.shift || report.shift === filters.shift;
      const lineMatch = !filters.line || report.line.toLowerCase().includes(filters.line.toLowerCase());
      return dateMatch && shiftMatch && lineMatch;
    });
  }, [reports, filters]);

  const toggleExpand = (id: string) => {
    setExpandedReportId(prevId => (prevId === id ? null : id));
  };
  
  const confirmAndDelete = (report: Report) => {
    if (window.confirm(`Tem certeza que deseja excluir o relatório da linha ${report.line} do dia ${report.date}?`)) {
      deleteReport(report.id);
    }
  };

  return (
    <div className="w-full max-w-7xl mx-auto space-y-6">
      <div className="bg-slate-800 p-4 rounded-lg shadow-lg flex flex-col md:flex-row gap-4 items-center">
        <h3 className="text-lg font-semibold text-slate-200">Filtrar Relatórios</h3>
        <input type="date" name="date" value={filters.date} onChange={handleFilterChange} className="bg-slate-700 border border-slate-600 rounded-md p-2" />
        <select name="shift" value={filters.shift} onChange={handleFilterChange} className="bg-slate-700 border border-slate-600 rounded-md p-2">
          <option value="">Todos os Turnos</option>
          <option value="Manhã">Manhã</option>
          <option value="Tarde">Tarde</option>
          <option value="Noite">Noite</option>
        </select>
        <input type="text" name="line" placeholder="Filtrar por linha..." value={filters.line} onChange={handleFilterChange} className="bg-slate-700 border border-slate-600 rounded-md p-2" />
        <button onClick={() => exportReportsToCsv(filteredReports)} disabled={filteredReports.length === 0} className="ml-auto bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-4 rounded-md transition-colors duration-200 disabled:bg-slate-500 disabled:cursor-not-allowed">
          Exportar Filtrados (CSV)
        </button>
      </div>

      <div className="space-y-4">
        {filteredReports.length > 0 ? (
          filteredReports.map(report => (
            <ReportCard 
              key={report.id} 
              report={report} 
              isExpanded={expandedReportId === report.id}
              onToggleExpand={() => toggleExpand(report.id)}
              onDelete={() => confirmAndDelete(report)}
            />
          ))
        ) : (
          <div className="text-center py-12 bg-slate-800 rounded-lg">
            <p className="text-slate-400 text-lg">Nenhum relatório encontrado.</p>
            <p className="text-slate-500">Tente ajustar os filtros ou crie um novo relatório.</p>
          </div>
        )}
      </div>
    </div>
  );
};

// A card component for displaying a single report summary.
const ReportCard: FC<{ report: Report; isExpanded: boolean; onToggleExpand: () => void; onDelete: () => void; }> = ({ report, isExpanded, onToggleExpand, onDelete }) => {
  const efficiency = report.targetQuantity > 0 ? ((report.actualQuantity / report.targetQuantity) * 100) : 0;
  const totalDowntime = report.downtime.reduce((acc, dt) => acc + dt.duration, 0);
  
  const downtimeData = useMemo(() => {
        const reasonMap = new Map<string, number>();
        report.downtime.forEach(dt => {
            reasonMap.set(dt.reason, (reasonMap.get(dt.reason) || 0) + dt.duration);
        });
        return Array.from(reasonMap, ([name, duration]) => ({ name, duration }));
  }, [report.downtime]);

  return (
    <div className="bg-slate-800 rounded-lg shadow-md overflow-hidden transition-all duration-300">
      <div className="p-4 flex flex-col md:flex-row items-center gap-4 cursor-pointer" onClick={onToggleExpand}>
        <div className="flex-1 grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 gap-4 text-center md:text-left">
            <div><strong className="block text-slate-400 text-sm">Data</strong> {report.date}</div>
            <div><strong className="block text-slate-400 text-sm">Turno</strong> {report.shift}</div>
            <div><strong className="block text-slate-400 text-sm">Linha</strong> {report.line}</div>
            <div><strong className="block text-slate-400 text-sm">Operador</strong> {report.workerName}</div>
            <div className={`text-lg font-bold ${efficiency >= 95 ? 'text-green-400' : efficiency >= 85 ? 'text-yellow-400' : 'text-red-400'}`}>
                {efficiency.toFixed(1)}% Eficiência
            </div>
        </div>
        <div className="flex-shrink-0 text-2xl text-slate-500 transform transition-transform duration-300" style={{ transform: isExpanded ? 'rotate(180deg)' : 'rotate(0deg)' }}>
            ▼
        </div>
      </div>
      
      {isExpanded && (
        <div className="p-6 bg-slate-800/50 border-t border-slate-700">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div>
              <h4 className="font-bold text-lg mb-4 text-cyan-400">Resumo Detalhado</h4>
              <ul className="space-y-2">
                <li><strong>Meta de Produção:</strong> {report.targetQuantity} unidades</li>
                <li><strong>Produção Real:</strong> {report.actualQuantity} unidades</li>
                <li><strong>Defeitos:</strong> {report.qualityIssues} unidades</li>
                <li><strong>Total de Paradas:</strong> {totalDowntime} minutos</li>
                {report.notes && <li><strong>Observações:</strong> {report.notes}</li>}
              </ul>
              <div className="mt-6 flex gap-3">
                <button onClick={() => exportReportToPdf(report)} className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-md transition-colors">Exportar PDF</button>
                <button onClick={onDelete} className="bg-red-600 hover:bg-red-700 text-white font-bold py-2 px-4 rounded-md transition-colors">Excluir</button>
              </div>
            </div>
            {downtimeData.length > 0 && (
              <div>
                <h4 className="font-bold text-lg mb-4 text-cyan-400">Motivos de Parada (min)</h4>
                <ResponsiveContainer width="100%" height={250}>
                  <BarChart data={downtimeData} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#475569" />
                    <XAxis dataKey="name" stroke="#94a3b8" />
                    <YAxis stroke="#94a3b8" />
                    <Tooltip contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155' }} />
                    <Legend />
                    <Bar dataKey="duration" fill="#22d3ee" name="Duração (min)" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
