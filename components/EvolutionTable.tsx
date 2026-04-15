import React from 'react';
import { TrendingUp, Check, Plus, History } from 'lucide-react';
import { Student } from '../types';
import { getClass, calculateEvolution } from '../utils';

interface EvolutionTableProps {
  students: Student[];
  stats: any;
}

export const EvolutionTable: React.FC<EvolutionTableProps> = ({ students, stats }) => {
  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* Evolution Dashboard */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-xl shadow-sm border-t-4 border-emerald-500 p-6 flex flex-col items-center text-center">
          <div className="w-12 h-12 bg-emerald-100 rounded-full flex items-center justify-center mb-4">
            <TrendingUp className="w-6 h-6 text-emerald-600" />
          </div>
          <p className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-1">% Alunos que Avançaram</p>
          <p className="text-4xl font-black text-emerald-600">{stats?.advancedPct}%</p>
        </div>
        <div className="bg-white rounded-xl shadow-sm border-t-4 border-blue-500 p-6 flex flex-col items-center text-center">
          <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mb-4">
            <Check className="w-6 h-6 text-blue-600" />
          </div>
          <p className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-1">% Alunos que Mantiveram</p>
          <p className="text-4xl font-black text-blue-600">{stats?.maintainedPct}%</p>
        </div>
        <div className="bg-white rounded-xl shadow-sm border-t-4 border-purple-500 p-6 flex flex-col items-center text-center">
          <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center mb-4">
            <Plus className="w-6 h-6 text-purple-600" />
          </div>
          <p className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-1">Média de Ganho de PPM</p>
          <p className="text-4xl font-black text-purple-600">+{stats?.avgPpmGain}</p>
        </div>
      </div>

      {/* Evolution Table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2 mb-6">
          <History className="w-5 h-5 text-blue-600" />
          Tabela Comparativa de Evolução
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 text-gray-600 text-xs uppercase tracking-wide">
                <th className="p-3 font-semibold rounded-tl-lg">Aluno</th>
                <th className="p-3 font-semibold text-center">CAED Entrada</th>
                <th className="p-3 font-semibold text-center">Simulado 1</th>
                <th className="p-3 font-semibold text-center">Evolução A</th>
                <th className="p-3 font-semibold text-center">Simulado 2</th>
                <th className="p-3 font-semibold text-center">Evolução B</th>
                <th className="p-3 font-semibold text-center rounded-tr-lg">CAED Saída</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {students.map(student => {
                const res1 = getClass({
                  words: student.words,
                  pseudo: student.pseudo,
                  text: student.text,
                  letras: student.letras,
                  silabas: student.silabas
                });
                const res2 = getClass({
                  words: student.words2,
                  pseudo: student.pseudo2,
                  text: student.text2,
                  letras: student.letras2,
                  silabas: student.silabas2
                });
                const evolution = calculateEvolution(student);
                const ppmGain = student.words2 !== undefined ? student.words2 - student.words : 0;
                
                return (
                  <tr key={student.id} className="hover:bg-slate-50 transition-colors">
                    <td className="p-4 font-bold text-slate-700 uppercase text-sm">{student.name || "ALUNO SEM NOME"}</td>
                    <td className="p-4 text-center">
                      <span className={`text-xs font-bold ${res1.color}`}>{res1.label}</span>
                    </td>
                    <td className="p-4 text-center font-mono text-sm text-slate-600">
                      {student.words} PPM
                    </td>
                    <td className="p-4 text-center">
                      <span className={`text-xs font-black uppercase px-2 py-1 rounded bg-opacity-10 ${evolution.color} ${evolution.color.replace('text-', 'bg-')}`}>
                        {evolution.status}
                      </span>
                    </td>
                    <td className="p-4 text-center font-mono text-sm text-slate-600">
                      {student.words2 !== undefined ? `${student.words2} PPM` : "---"}
                    </td>
                    <td className="p-4 text-center">
                      {student.words2 !== undefined ? (
                        <span className={`text-xs font-bold ${ppmGain >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>
                          {ppmGain >= 0 ? `+${ppmGain}` : ppmGain} PPM
                        </span>
                      ) : "---"}
                    </td>
                    <td className="p-4 text-center">
                      {student.words2 !== undefined ? (
                        <span className={`text-xs font-bold ${res2.color}`}>{res2.label}</span>
                      ) : (
                        <span className="text-xs text-slate-300 italic">Aguardando...</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
