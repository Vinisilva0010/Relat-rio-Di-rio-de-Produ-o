
import React, { useState, useEffect, useMemo } from 'react';
import type { Report, Downtime } from '../types';

interface ReportFormProps {
  onSave: (report: Omit<Report, 'id'>) => void;
  onCancel: () => void;
}

// Initial state for a new blank report
const getInitialState = (): Omit<Report, 'id'> => ({
  date: new Date().toISOString().split('T')[0],
  shift: 'Manhã',
  line: '',
  workerName: '',
  targetQuantity: 0,
  actualQuantity: 0,
  qualityIssues: 0,
  downtime: [],
  notes: '',
});

/**
 * A form for creating a new daily production report.
 * Manages its own state and provides callbacks for saving or canceling.
 */
export const ReportForm: React.FC<ReportFormProps> = ({ onSave, onCancel }) => {
  const [report, setReport] = useState(getInitialState);
  
  // Calculate production efficiency automatically
  const efficiency = useMemo(() => {
    if (report.targetQuantity > 0 && report.actualQuantity > 0) {
      return ((report.actualQuantity / report.targetQuantity) * 100).toFixed(1);
    }
    return '0.0';
  }, [report.actualQuantity, report.targetQuantity]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setReport(prev => ({
      ...prev,
      [name]: (e.target.type === 'number' && value) ? parseFloat(value) : value,
    }));
  };
  
  // Handlers for dynamic downtime entries
  const addDowntime = () => {
    setReport(prev => ({
      ...prev,
      downtime: [...prev.downtime, { id: new Date().toISOString(), duration: 0, reason: 'Falha de máquina' }],
    }));
  };

  const updateDowntime = (index: number, field: keyof Downtime, value: any) => {
    setReport(prev => {
      const newDowntime = [...prev.downtime];
      const entry = newDowntime[index];
      if (entry) {
        (entry[field] as any) = field === 'duration' ? parseFloat(value) : value;
      }
      return { ...prev, downtime: newDowntime };
    });
  };

  const removeDowntime = (index: number) => {
    setReport(prev => ({
      ...prev,
      downtime: prev.downtime.filter((_, i) => i !== index),
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(report);
  };
  
  const isFormValid = report.line && report.workerName && report.targetQuantity > 0;

  return (
    <form onSubmit={handleSubmit} className="space-y-6 max-w-4xl mx-auto p-4 md:p-8 bg-slate-800 rounded-lg shadow-2xl">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* Basic Information Section */}
        <InputField label="Data" type="date" name="date" value={report.date} onChange={handleChange} required />
        <SelectField label="Turno" name="shift" value={report.shift} onChange={handleChange} options={['Manhã', 'Tarde', 'Noite']} />
        <InputField label="Linha/Estação" type="text" name="line" value={report.line} onChange={handleChange} placeholder="Ex: Linha 5" required />
        <InputField label="Nome do Operador" type="text" name="workerName" value={report.workerName} onChange={handleChange} placeholder="Ex: João Silva" required />
      </div>

      <div className="border-t border-slate-700 pt-6">
        <h3 className="text-xl font-semibold mb-4 text-cyan-400">Dados de Produção</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 items-end">
          <InputField label="Meta de Produção" type="number" name="targetQuantity" value={report.targetQuantity.toString()} onChange={handleChange} min="1" required />
          <InputField label="Produção Real" type="number" name="actualQuantity" value={report.actualQuantity.toString()} onChange={handleChange} min="0" />
          <InputField label="Defeitos (Qualidade)" type="number" name="qualityIssues" value={report.qualityIssues.toString()} onChange={handleChange} min="0" />
          <div>
            <label className="block text-sm font-medium text-slate-300">Eficiência (%)</label>
            <div className={`mt-1 flex items-center justify-center text-3xl font-bold p-2 rounded-md ${parseFloat(efficiency) >= 95 ? 'text-green-400' : parseFloat(efficiency) >= 85 ? 'text-yellow-400' : 'text-red-400'}`}>
              {efficiency}%
            </div>
          </div>
        </div>
      </div>
      
      <div className="border-t border-slate-700 pt-6">
        <h3 className="text-xl font-semibold mb-4 text-cyan-400">Paradas / Downtime</h3>
        {report.downtime.map((dt, index) => (
          <div key={index} className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center mb-4 p-4 bg-slate-900/50 rounded-md">
            <InputField label="Duração (minutos)" type="number" value={dt.duration.toString()} onChange={e => updateDowntime(index, 'duration', e.target.value)} min="0" />
            <SelectField label="Motivo da Parada" value={dt.reason} onChange={e => updateDowntime(index, 'reason', e.target.value)} options={['Falha de máquina', 'Falta de material', 'Manutenção', 'Outro']} />
            <div className="pt-6">
              <button type="button" onClick={() => removeDowntime(index)} className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-2 px-4 rounded-md transition-colors duration-200">
                Remover
              </button>
            </div>
          </div>
        ))}
        <button type="button" onClick={addDowntime} className="mt-2 bg-cyan-600 hover:bg-cyan-700 text-white font-bold py-2 px-4 rounded-md transition-colors duration-200">
          + Adicionar Parada
        </button>
      </div>

      <div className="border-t border-slate-700 pt-6">
        <h3 className="text-xl font-semibold mb-4 text-cyan-400">Observações</h3>
        <textarea name="notes" value={report.notes} onChange={handleChange} rows={4} className="w-full bg-slate-700 border border-slate-600 rounded-md p-2 focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 transition" placeholder="Qualquer informação adicional..."></textarea>
      </div>

      <div className="flex justify-end gap-4 pt-6">
        <button type="button" onClick={onCancel} className="bg-slate-600 hover:bg-slate-700 text-white font-bold py-3 px-6 rounded-md transition-colors duration-200">
          Cancelar
        </button>
        <button type="submit" disabled={!isFormValid} className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-6 rounded-md transition-colors duration-200 disabled:bg-slate-500 disabled:cursor-not-allowed">
          Salvar Relatório
        </button>
      </div>
    </form>
  );
};

// Helper components for form fields to reduce repetition
const InputField: React.FC<React.InputHTMLAttributes<HTMLInputElement> & { label: string }> = ({ label, ...props }) => (
  <div>
    <label htmlFor={props.name} className="block text-sm font-medium text-slate-300 mb-1">{label}</label>
    <input {...props} id={props.name} className="w-full bg-slate-700 border border-slate-600 rounded-md p-2 focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 transition" />
  </div>
);

const SelectField: React.FC<React.SelectHTMLAttributes<HTMLSelectElement> & { label: string, options: string[] }> = ({ label, options, ...props }) => (
  <div>
    <label htmlFor={props.name} className="block text-sm font-medium text-slate-300 mb-1">{label}</label>
    <select {...props} id={props.name} className="w-full bg-slate-700 border border-slate-600 rounded-md p-2 focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 transition">
      {options.map(option => <option key={option} value={option}>{option}</option>)}
    </select>
  </div>
);
