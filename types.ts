
// types.ts

/**
 * Represents a single period of downtime.
 */
export interface Downtime {
  id: string;
  duration: number; // Duration in minutes
  reason: 'Falha de máquina' | 'Falta de material' | 'Manutenção' | 'Outro';
}

/**
 * Represents a complete daily production report.
 */
export interface Report {
  id: string;
  date: string; // Stored in YYYY-MM-DD format
  shift: 'Manhã' | 'Tarde' | 'Noite';
  line: string;
  workerName: string;
  targetQuantity: number;
  actualQuantity: number;
  qualityIssues: number;
  downtime: Downtime[];
  notes?: string;
}
