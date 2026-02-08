// types.ts
export type RawExcelRow = any[];

export interface ProcessedRow {
  id: string;
  date: string;
  day: string;
  arrival: string;
  departure: string;
  totalWorkMinutes: number;
  invalidMinutes: number;
  validWorkMinutes: number;
  overtimeMinutes: number;

  overtimeStartMins: number | null;
  overtimeEndMins: number | null;
}

export interface SummaryStats {
  totalWork: number;
  totalValid: number;
  totalInvalid: number;
  totalOvertime: number;
}

export interface AnalysisResult {
  rows: ProcessedRow[];
  summary: SummaryStats;
}
