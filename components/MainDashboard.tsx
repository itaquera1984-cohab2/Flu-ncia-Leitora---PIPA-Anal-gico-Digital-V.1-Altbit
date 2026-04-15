import React from 'react';
import { GraduationCap, FileDown, BarChart3, Users, Plus, UserPlus, Trash2, Pencil, Check, X, Sparkles } from 'lucide-react';
import { KPICard } from './KPICard';
import { SimuladoUpload } from './SimuladoUpload';
import { LevelChart } from './LevelChart';
import { Student, ClassData } from '../types';
import { getClass } from '../utils';

interface MainDashboardProps {
  iflValue: string;
  vulnerability: { text: string; color: string };
  simuladoAtivo: { texto: string; fileName: string } | null;
  handleSimuladoLoaded: (text: string, fileName: string) => void;
  handleSimuladoRemoved: () => void;
  activeClass: ClassData;
  isEditingClassName: boolean;
  editingClassName: string;
  setEditingClassName: (name: string) => void;
  handleRenameClass: () => void;
  setIsEditingClassName: (isEditing: boolean) => void;
  classes: ClassData[];
  activeClassId: number;
  setActiveClassId: (id: number) => void;
  generatePDFReport: () => void;
  isGeneratingPDF: boolean;
  students: Student[];
  setIsStatsModalOpen: (isOpen: boolean) => void;
  setIsClassModalOpen: (isOpen: boolean) => void;
  setShowSimulado2: (show: boolean) => void;
  showSimulado2: boolean;
  addStudent: () => void;
  updateStudent: (id: number, field: keyof Student, value: any) => void;
  removeStudent: (id: number) => void;
  supportList: Student[];
  criticalList: Student[];
}

export const MainDashboard: React.FC<MainDashboardProps> = ({
  iflValue,
  vulnerability,
  simuladoAtivo,
  handleSimuladoLoaded,
  handleSimuladoRemoved,
  activeClass,
  isEditingClassName,
  editingClassName,
  setEditingClassName,
  handleRenameClass,
  setIsEditingClassName,
  classes,
  activeClassId,
  setActiveClassId,
  generatePDFReport,
  isGeneratingPDF,
  students,
  setIsStatsModalOpen,
  setIsClassModalOpen,
  setShowSimulado2,
  showSimulado2,
  addStudent,
  updateStudent,
  removeStudent,
  supportList,
  criticalList
}) => {
  return (
    <>
      {/* KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <KPICard 
          title="IFL ATUAL" 
          value={iflValue} 
          valueColor="text-blue-600"
          borderTopColor="border-blue-500" 
        />
        <KPICard 
          title="PARTICIPAÇÃO" 
          value="100%" 
          valueColor="text-emerald-500"
          borderTopColor="border-green-500" 
        />
        <KPICard 
          title="VULNERABILIDADE" 
          value={vulnerability.text} 
          valueColor={`text-lg md:text-xl uppercase ${vulnerability.color}`}
          borderTopColor="border-orange-500"
        />
      </div>

      {/* Simulado Upload */}
      <div className="space-y-2">
        <SimuladoUpload 
          onSimuladoLoaded={handleSimuladoLoaded}
          onSimuladoRemoved={handleSimuladoRemoved}
          activeFileName={simuladoAtivo?.fileName || null}
        />
        {simuladoAtivo && (
          <p className="text-sm text-emerald-600 font-medium text-center bg-emerald-50 py-2 rounded-lg border border-emerald-100">
            Simulado de Referência Carregado: 2º Simulado PIPA
          </p>
        )}
      </div>

      {/* Main Content Area */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left: Table (8 cols) */}
        <div className="lg:col-span-8 bg-white rounded-xl shadow-sm border border-gray-100 p-6 flex flex-col">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4 mb-6 flex-nowrap">
            <div className="flex items-center gap-4 flex-nowrap">
              <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2 whitespace-nowrap">
                <GraduationCap className="w-5 h-5 text-blue-600" />
                Dados da Turma
              </h2>
              <div className="flex items-center gap-3 bg-white px-4 py-2 rounded-lg border border-slate-200 shadow-sm shrink-0">
                <label htmlFor="classSelector" className="text-sm font-semibold text-slate-700 whitespace-nowrap">Turma Ativa:</label>
                {isEditingClassName ? (
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={editingClassName}
                      onChange={(e) => setEditingClassName(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') handleRenameClass();
                        if (e.key === 'Escape') setIsEditingClassName(false);
                      }}
                      autoFocus
                      className="border border-blue-300 rounded px-2 py-1 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500 w-32"
                    />
                    <button onClick={handleRenameClass} className="text-emerald-600 hover:bg-emerald-50 p-1 rounded transition-colors">
                      <Check className="w-4 h-4" />
                    </button>
                    <button onClick={() => setIsEditingClassName(false)} className="text-red-500 hover:bg-red-50 p-1 rounded transition-colors">
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    <span 
                      onClick={() => {
                        setEditingClassName(activeClass.name);
                        setIsEditingClassName(true);
                      }}
                      className="text-slate-800 text-sm font-medium cursor-pointer hover:text-blue-600 transition-colors"
                      title="Clique para editar"
                    >
                      {activeClass.name}
                    </span>
                    <button 
                      onClick={() => {
                        setEditingClassName(activeClass.name);
                        setIsEditingClassName(true);
                      }}
                      className="text-slate-400 hover:text-blue-600 transition-colors p-1"
                      title="Editar nome da turma"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    
                    <div className="w-px h-4 bg-slate-200 mx-1"></div>
                    
                    <select 
                      id="classSelector"
                      value={activeClassId}
                      onChange={(e) => setActiveClassId(Number(e.target.value))}
                      className="bg-transparent border-none text-slate-500 text-xs focus:ring-0 cursor-pointer outline-none hover:text-slate-800 transition-colors"
                      title="Trocar de turma"
                    >
                      {classes.map(c => (
                        <option key={c.id} value={c.id}>{c.name}</option>
                      ))}
                    </select>
                  </div>
                )}
              </div>
            </div>
            <div className="flex items-center gap-2 flex-nowrap overflow-x-auto pb-1 md:pb-0">
              <button 
                onClick={generatePDFReport}
                disabled={isGeneratingPDF || students.length === 0}
                className="bg-slate-800 hover:bg-slate-900 disabled:bg-slate-400 text-white px-4 py-2 rounded-lg font-semibold text-sm flex items-center gap-2 transition-colors shadow-sm whitespace-nowrap"
              >
                {isGeneratingPDF ? (
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <FileDown className="w-4 h-4" />
                )}
                Relatório PDF
              </button>
              <button 
                onClick={() => setIsStatsModalOpen(true)}
                disabled={students.length === 0}
                className="bg-purple-600 hover:bg-purple-700 disabled:bg-purple-400 text-white px-4 py-2 rounded-lg font-semibold text-sm flex items-center gap-2 transition-colors shadow-sm whitespace-nowrap"
              >
                <BarChart3 className="w-4 h-4" />
                Estatísticas
              </button>
              <div className="w-px h-6 bg-slate-200 mx-1 hidden md:block"></div>
              <button 
                onClick={() => setIsClassModalOpen(true)}
                className="border-2 border-blue-600 text-blue-600 hover:bg-blue-50 px-4 py-1.5 rounded-lg font-semibold text-sm flex items-center gap-2 transition-colors shadow-sm whitespace-nowrap"
              >
                <Users className="w-4 h-4" />
                Turma
              </button>
              <button 
                onClick={() => setShowSimulado2(!showSimulado2)}
                className={`${showSimulado2 ? 'bg-amber-100 text-amber-700 border-amber-200' : 'bg-blue-50 text-blue-700 border-blue-200'} border-2 px-4 py-1.5 rounded-lg font-bold text-sm flex items-center gap-2 transition-all shadow-sm whitespace-nowrap`}
              >
                <Plus className={`w-4 h-4 transition-transform ${showSimulado2 ? 'rotate-45' : ''}`} />
                {showSimulado2 ? 'Remover Simulado 2' : 'Adicionar Simulado 2'}
              </button>
              <button 
                onClick={addStudent}
                className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-semibold text-sm flex items-center gap-2 transition-colors shadow-sm whitespace-nowrap"
              >
                <UserPlus className="w-4 h-4" />
                Aluno
              </button>
            </div>
          </div>

          <div className="overflow-x-auto flex-grow">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-100/50 text-[10px] font-black uppercase tracking-widest text-slate-500">
                  <th className="p-1 text-center border-r border-slate-200">Identificação</th>
                  <th colSpan={3} className="p-1 text-center border-r border-slate-200 bg-blue-50/50 text-blue-600">Simulado 1 (Entrada)</th>
                  {showSimulado2 && (
                    <th colSpan={3} className="p-1 text-center border-r border-slate-200 bg-emerald-50/50 text-emerald-600">Simulado 2 (Saída)</th>
                  )}
                  <th colSpan={3} className="p-1 text-center">Metadados e Status</th>
                </tr>
                <tr className="bg-gray-50 text-gray-600 text-[10px] uppercase tracking-wide border-b border-gray-200">
                  <th className="p-3 font-semibold rounded-tl-lg">Nome</th>
                  <th className="p-3 font-semibold text-center w-16">Palavras</th>
                  <th className="p-3 font-semibold text-center w-16">Pseudo</th>
                  <th className="p-3 font-semibold text-center w-16">Texto</th>
                  {showSimulado2 && (
                    <>
                      <th className="p-3 font-semibold text-center w-16 bg-emerald-50/30">Palavras 2</th>
                      <th className="p-3 font-semibold text-center w-16 bg-emerald-50/30">Pseudo 2</th>
                      <th className="p-3 font-semibold text-center w-16 bg-emerald-50/30">Texto 2</th>
                    </>
                  )}
                  <th className="p-3 font-semibold text-center w-24">Marcadores</th>
                  <th className="p-3 font-semibold text-center w-24">BF/NEE</th>
                  <th className="p-3 font-semibold w-40">Classificação</th>
                  <th className="p-3 font-semibold w-10 rounded-tr-lg"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {students.map((student) => {
                  const classification = getClass(student);
                  return (
                    <tr key={student.id} className="hover:bg-blue-50/30 transition-colors group">
                      <td className="p-2">
                        <input 
                          type="text" 
                          className="w-full border border-gray-200 rounded px-2 py-1.5 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-sm uppercase font-semibold text-gray-700"
                          value={student.name}
                          placeholder="NOME"
                          onChange={(e) => updateStudent(student.id, 'name', e.target.value)}
                        />
                      </td>
                      <td className="p-2">
                        <input 
                          type="number" 
                          className="w-full text-center border border-gray-200 rounded px-1 py-1.5 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-sm"
                          value={student.words}
                          min={0}
                          onChange={(e) => updateStudent(student.id, 'words', Number(e.target.value))}
                        />
                      </td>
                      <td className="p-2">
                        <input 
                          type="number" 
                          className="w-full text-center border border-gray-200 rounded px-1 py-1.5 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-sm"
                          value={student.pseudo}
                          min={0}
                          onChange={(e) => updateStudent(student.id, 'pseudo', Number(e.target.value))}
                        />
                      </td>
                      <td className="p-2">
                        <input 
                          type="number" 
                          className="w-full text-center border border-gray-200 rounded px-1 py-1.5 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-sm"
                          value={student.text}
                          min={0}
                          onChange={(e) => updateStudent(student.id, 'text', Number(e.target.value))}
                        />
                      </td>
                      {showSimulado2 && (
                        <>
                          <td className="p-2 bg-emerald-50/20">
                            <input 
                              type="number" 
                              className="w-full text-center border border-emerald-200 rounded px-1 py-1.5 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 text-sm font-bold text-emerald-700"
                              value={student.words2 || 0}
                              min={0}
                              onChange={(e) => updateStudent(student.id, 'words2', Number(e.target.value))}
                            />
                          </td>
                          <td className="p-2 bg-emerald-50/20">
                            <input 
                              type="number" 
                              className="w-full text-center border border-emerald-200 rounded px-1 py-1.5 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 text-sm font-bold text-emerald-700"
                              value={student.pseudo2 || 0}
                              min={0}
                              onChange={(e) => updateStudent(student.id, 'pseudo2', Number(e.target.value))}
                            />
                          </td>
                          <td className="p-2 bg-emerald-50/20">
                            <input 
                              type="number" 
                              className="w-full text-center border border-emerald-200 rounded px-1 py-1.5 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 text-sm font-bold text-emerald-700"
                              value={student.text2 || 0}
                              min={0}
                              onChange={(e) => updateStudent(student.id, 'text2', Number(e.target.value))}
                            />
                          </td>
                        </>
                      )}
                      <td className="p-2 text-center">
                        <div className="flex flex-col gap-1 items-start justify-center ml-2">
                          <label className="flex items-center gap-2 text-xs font-medium text-gray-600 cursor-pointer select-none">
                            <input 
                              type="checkbox"
                              className="rounded text-blue-600 focus:ring-blue-500 border-gray-300 scale-90"
                              checked={student.letras || false}
                              onChange={(e) => updateStudent(student.id, 'letras', e.target.checked)}
                            />
                            Letras
                          </label>
                          <label className="flex items-center gap-2 text-xs font-medium text-gray-600 cursor-pointer select-none">
                            <input 
                              type="checkbox"
                              className="rounded text-blue-600 focus:ring-blue-500 border-gray-300 scale-90"
                              checked={student.silabas || false}
                              onChange={(e) => updateStudent(student.id, 'silabas', e.target.checked)}
                            />
                            Sílabas
                          </label>
                          {showSimulado2 && (
                            <div className="mt-2 pt-2 border-t border-gray-100 w-full">
                              <label className="flex items-center gap-2 text-[10px] font-bold text-emerald-600 cursor-pointer select-none">
                                <input 
                                  type="checkbox"
                                  className="rounded text-emerald-600 focus:ring-emerald-500 border-gray-300 scale-75"
                                  checked={student.letras2 || false}
                                  onChange={(e) => updateStudent(student.id, 'letras2', e.target.checked)}
                                />
                                L2
                              </label>
                              <label className="flex items-center gap-2 text-[10px] font-bold text-emerald-600 cursor-pointer select-none">
                                <input 
                                  type="checkbox"
                                  className="rounded text-emerald-600 focus:ring-emerald-500 border-gray-300 scale-75"
                                  checked={student.silabas2 || false}
                                  onChange={(e) => updateStudent(student.id, 'silabas2', e.target.checked)}
                                />
                                S2
                              </label>
                            </div>
                          )}
                        </div>
                      </td>
                      <td className="p-2 text-center">
                        <div className="flex flex-col gap-1 items-start justify-center ml-2">
                          <label className="flex items-center gap-2 text-xs font-medium text-gray-600 cursor-pointer select-none">
                            <input 
                              type="checkbox"
                              className="rounded text-blue-600 focus:ring-blue-500 border-gray-300 scale-90"
                              checked={student.isBF}
                              onChange={(e) => updateStudent(student.id, 'isBF', e.target.checked)}
                            />
                            BF
                          </label>
                          <label className="flex items-center gap-2 text-xs font-medium text-gray-600 cursor-pointer select-none">
                            <input 
                              type="checkbox"
                              className="rounded text-blue-600 focus:ring-blue-500 border-gray-300 scale-90"
                              checked={student.isNEE}
                              onChange={(e) => updateStudent(student.id, 'isNEE', e.target.checked)}
                            />
                            NEE
                          </label>
                        </div>
                      </td>
                      <td className="p-2">
                        <div className="flex flex-col">
                          <span className={`text-sm font-bold ${classification.color} block flex items-center gap-1`}>
                            {classification.label}
                            {student.aiLabel && (
                              <Sparkles className="w-3 h-3 text-purple-500" title="Avaliado por IA" />
                            )}
                          </span>
                          {student.aiFeedback && (
                            <span className="text-xs text-slate-500 mt-1 leading-tight line-clamp-2" title={student.aiFeedback}>
                              {student.aiFeedback}
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="p-2 text-center">
                        <button 
                          onClick={() => removeStudent(student.id)}
                          className="text-gray-300 hover:text-red-500 transition-colors p-1"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
                {students.length === 0 && (
                  <tr>
                    <td colSpan={showSimulado2 ? 10 : 7} className="text-center py-8 text-gray-400">
                      Nenhum aluno cadastrado.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right: Chart (4 cols) */}
        <div className="lg:col-span-4 bg-white rounded-xl shadow-sm border border-gray-100 p-6 flex flex-col items-center">
          <h2 className="text-lg font-bold text-slate-800 mb-6 w-full text-center border-b border-gray-100 pb-4">
            Distribuição de Níveis
          </h2>
          <LevelChart students={students} ifl={iflValue} />
        </div>
      </div>

      {/* Footer: Alerts (Based on Image Model) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Support Card */}
        <div className="bg-white rounded-lg shadow-sm border-l-[6px] border-red-500 p-6">
          <h3 className="flex items-center gap-2 text-red-600 font-bold text-lg mb-3">
            <span>🆘</span>
            Apoio Pedagógico (≤ 8 palavras)
          </h3>
          {supportList.length > 0 ? (
            <ul className="list-disc pl-6 space-y-1">
              {supportList.map(s => (
                <li key={s.id} className="text-sm font-semibold text-gray-700 uppercase">
                  {s.name || "ALUNO SEM NOME"}
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-gray-400 italic pl-1">Nenhum aluno identificado.</p>
          )}
        </div>

        {/* Critical Card */}
        <div className="bg-white rounded-lg shadow-sm border-l-[6px] border-purple-600 p-6">
          <h3 className="flex items-center gap-2 text-purple-700 font-bold text-lg mb-3">
            <span>🚨</span>
            Alerta de Suporte Personalizado
          </h3>
          {criticalList.length > 0 ? (
            <ul className="list-disc pl-6 space-y-1">
              {criticalList.map(s => (
                <li key={s.id} className="text-sm font-semibold text-gray-700 uppercase">
                  {s.name || "ALUNO SEM NOME"}
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-gray-400 italic pl-1">Nenhum aluno identificado.</p>
          )}
        </div>
      </div>
    </>
  );
};
