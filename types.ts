export interface ClassData {
  id: number;
  name: string;
  students: Student[];
}

export type ParticipationStatus = 'Ativo' | 'Transferido' | 'Remanejado' | 'Licença' | 'Outros';

export interface Student {
  id: number;
  name: string;
  words: number;
  pseudo: number;
  text: number;
  isBF: boolean;
  isNEE: boolean;
  isBF2?: boolean;
  isNEE2?: boolean;
  letras?: boolean;
  silabas?: boolean;
  // Simulado 2
  words2?: number;
  pseudo2?: number;
  text2?: number;
  letras2?: boolean;
  silabas2?: boolean;
  status2?: ParticipationStatus;
  aiLabel?: ClassificationType;
  aiWeight?: number;
  aiFeedback?: string;
  caedEntradaLevel?: string;
  caedEntradaPPM?: number;
  caedSaidaLevel?: string;
  caedSaidaPPM?: number;
}

export type ClassificationType = 
  | "Nível 1"
  | "Nível 2"
  | "Nível 3"
  | "Nível 4"
  | "Leitor Iniciante"
  | "Leitor Fluente";

export type EvolutionStatus = 
  | "Avanço Excepcional"
  | "Avanço Expressivo"
  | "Avanço Pontual"
  | "Manteve"
  | "Requer Atenção";

export interface ClassificationResult {
  label: ClassificationType;
  weight: number;
  color: string;
  hex: string;
}

export interface ChartData {
  name: string;
  value: number;
  color: string;
}