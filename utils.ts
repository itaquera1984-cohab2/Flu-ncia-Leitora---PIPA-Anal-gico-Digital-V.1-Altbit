import { Student, ClassificationResult } from './types';

export const getClass = (s: Partial<Student>): ClassificationResult => {
  const levels: Record<string, ClassificationResult> = {
    N1: { label: "Nível 1", weight: 1, color: 'text-red-500', hex: '#ef4444' },
    N2: { label: "Nível 2", weight: 2, color: 'text-orange-500', hex: '#f97316' },
    N3: { label: "Nível 3", weight: 3, color: 'text-amber-500', hex: '#f59e0b' },
    N4: { label: "Nível 4", weight: 4, color: 'text-yellow-500', hex: '#eab308' },
    IN: { label: "Leitor Iniciante", weight: 5, color: 'text-lime-500', hex: '#84cc16' },
    FL: { label: "Leitor Fluente", weight: 6, color: 'text-emerald-500', hex: '#10b981' },
  };

  // If AI classification is available, use it
  if (s.aiLabel && s.aiWeight !== undefined) {
    let color = 'text-orange-400';
    let hex = '#fb923c';
    
    if (s.aiLabel === "Nível 1") { color = 'text-red-500'; hex = '#ef4444'; }
    else if (s.aiLabel === "Nível 2") { color = 'text-orange-500'; hex = '#f97316'; }
    else if (s.aiLabel === "Nível 3") { color = 'text-amber-500'; hex = '#f59e0b'; }
    else if (s.aiLabel === "Nível 4") { color = 'text-yellow-500'; hex = '#eab308'; }
    else if (s.aiLabel === "Leitor Iniciante") { color = 'text-lime-500'; hex = '#84cc16'; }
    else if (s.aiLabel === "Leitor Fluente") { color = 'text-emerald-500'; hex = '#10b981'; }

    return { label: s.aiLabel, weight: s.aiWeight, color, hex };
  }

  // 1. Marker-based classification (SOBERANA)
  if (s.silabas) {
    return levels.N3;
  }
  if (s.letras) {
    return levels.N2;
  }

  const words = s.words || 0;
  const pseudo = s.pseudo || 0;
  const text = s.text || 0;

  // 2. Score-based classification
  let scoreResult = levels.N1;
  if (words > 65 && pseudo > 40 && text >= 15) {
    scoreResult = levels.FL;
  } else if (words > 10) {
    scoreResult = levels.IN;
  } else if (words > 0 || pseudo > 0) {
    scoreResult = levels.N4;
  }

  return scoreResult;
};

export const calculateEvolution = (s: Student): { status: string; color: string } => {
  const res1 = getClass({
    words: s.words,
    pseudo: s.pseudo,
    text: s.text,
    letras: s.letras,
    silabas: s.silabas
  });

  const res2 = getClass({
    words: s.words2,
    pseudo: s.pseudo2,
    text: s.text2,
    letras: s.letras2,
    silabas: s.silabas2
  });

  const levelDiff = res2.weight - res1.weight;

  if (levelDiff >= 3) {
    return { status: "Avanço Excepcional", color: "text-emerald-600" };
  }

  if (levelDiff === 2) {
    return { status: "Avanço Expressivo", color: "text-blue-600" };
  }

  if (levelDiff === 1) {
    return { status: "Avanço Pontual", color: "text-amber-600" };
  }

  if (levelDiff === 0) {
    return { status: "Manteve", color: "text-slate-500" };
  }

  return { status: "Requer Atenção", color: "text-red-600" };
};

// Pesos específicos para a fórmula do IFL (Ponderação sobre percentuais)
const IFL_WEIGHTS: Record<string, number> = {
  "Nível 1": 0,
  "Nível 2": 1,
  "Nível 3": 2.5,
  "Nível 4": 4,
  "Leitor Iniciante": 6,
  "Leitor Fluente": 10
};

export type IFLType = 'sim1' | 'sim2' | 'caedEntrada' | 'caedSaida';

export const calculateIFL = (students: Student[], type: IFLType = 'sim1'): string => {
  // Alunos 'Transferidos/Licença' são excluídos da média do IFL
  const filteredStudents = students.filter(s => !s.status2 || s.status2 === 'Ativo');

  if (filteredStudents.length === 0) return "0.0";
  
  let totalWeightedScore = 0;
  let validCount = 0;

  filteredStudents.forEach(s => {
    let label: string | undefined;
    if (type === 'sim1') {
      label = getClass({ words: s.words, pseudo: s.pseudo, text: s.text, letras: s.letras, silabas: s.silabas }).label;
    } else if (type === 'sim2') {
      label = getClass({ words: s.words2, pseudo: s.pseudo2, text: s.text2, letras: s.letras2, silabas: s.silabas2 }).label;
    } else if (type === 'caedEntrada') {
      label = s.caedEntradaLevel;
    } else if (type === 'caedSaida') {
      label = s.caedSaidaLevel;
    }

    if (label && IFL_WEIGHTS[label] !== undefined) {
      totalWeightedScore += IFL_WEIGHTS[label];
      validCount++;
    }
  });
  
  if (validCount === 0) return "0.0";
  return (totalWeightedScore / validCount).toFixed(1);
};

export const calculateVulnerability = (students: Student[], simulado: 1 | 2 = 1) => {
  const filteredStudents = simulado === 1 
    ? students 
    : students.filter(s => !s.status2 || s.status2 === 'Ativo');

  if (filteredStudents.length === 0) return { text: "Sem dados", color: "text-gray-400" };

  let vulnCount = 0;
  filteredStudents.forEach(s => {
    const bf = simulado === 1 ? s.isBF : (s.isBF2 ?? s.isBF);
    const nee = simulado === 1 ? s.isNEE : (s.isNEE2 ?? s.isNEE);
    if (bf || nee) vulnCount++;
  });

  const vulnPerc = (vulnCount / filteredStudents.length) * 100;
  
  if (vulnPerc > 50) return { text: "ALTA VULNERABILIDADE", color: "text-red-600" };
  if (vulnPerc >= 25) return { text: "MÉDIA VULNERABILIDADE", color: "text-orange-500" };
  return { text: "BAIXA VULNERABILIDADE", color: "text-emerald-500" };
};

export const getActiveColumns = (students: Student[]) => {
  return {
    caedEntrada: students.some(s => !!s.caedEntradaLevel || (s.caedEntradaPPM !== undefined && s.caedEntradaPPM > 0)),
    simulado1: students.some(s => s.words > 0 || s.pseudo > 0 || s.text > 0 || s.letras || s.silabas),
    simulado2: students.some(s => s.words2 !== undefined || s.pseudo2 !== undefined || s.text2 !== undefined || s.letras2 || s.silabas2 || (s.status2 && s.status2 !== 'Ativo')),
    caedSaida: students.some(s => !!s.caedSaidaLevel || (s.caedSaidaPPM !== undefined && s.caedSaidaPPM > 0)),
  };
};

export const getEvolutionStatus = (
  prevLevel: string | undefined, 
  prevPPM: number | undefined, 
  currLevel: string | undefined, 
  currPPM: number | undefined
): { label: string; color: string; bg: string } => {
  if (!prevLevel || !currLevel) return { label: "-", color: "text-slate-400", bg: "bg-slate-50" };

  const levelWeights: Record<string, number> = {
    "Nível 1": 1,
    "Nível 2": 2,
    "Nível 3": 3,
    "Nível 4": 4,
    "Leitor Iniciante": 5,
    "Leitor Fluente": 6
  };

  const prevWeight = levelWeights[prevLevel] || 0;
  const currWeight = levelWeights[currLevel] || 0;

  const weightDiff = currWeight - prevWeight;

  if (weightDiff >= 3) {
    return { label: "Avanço Excepcional", color: "text-white", bg: "bg-green-900" };
  }

  if (weightDiff === 2) {
    return { label: "Avanço Expressivo", color: "text-emerald-900", bg: "bg-green-300" };
  }

  if (weightDiff === 1) {
    return { label: "Avanço Pontual", color: "text-blue-900", bg: "bg-blue-200" };
  }

  if (weightDiff === 0) {
    return { label: "Manteve", color: "text-amber-900", bg: "bg-yellow-200" };
  }

  if (weightDiff < 0) {
    return { label: "Requer Atenção", color: "text-red-700", bg: "bg-red-100" };
  }

  return { label: "-", color: "text-slate-400", bg: "bg-slate-50" };
};
