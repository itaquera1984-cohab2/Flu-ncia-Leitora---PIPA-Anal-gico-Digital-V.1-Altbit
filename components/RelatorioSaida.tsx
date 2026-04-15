import React from 'react';
import { Student, ClassificationType } from '../types';
import { getClass, calculateIFL, getEvolutionStatus, getActiveColumns } from '../utils';
import { KPICard } from './KPICard';
import { LevelChart } from './LevelChart';
import { EvolutionChart } from './EvolutionChart';
import { BarChart3, Printer } from 'lucide-react';

interface RelatorioSaidaProps {
  students: Student[];
  className: string;
  comparisonMode: 'entrada_sim1' | 'sim1_sim2' | 'sim2_saida' | 'entrada_saida';
  evolutionStats: any;
}

export const RelatorioSaida: React.FC<RelatorioSaidaProps> = ({ students, className, comparisonMode, evolutionStats }) => {
  const activeCols = getActiveColumns(students);
  const dataPointsCount = [activeCols.caedEntrada, activeCols.simulado1, activeCols.simulado2, activeCols.caedSaida].filter(Boolean).length;
  const canCompare = dataPointsCount >= 2;

  // IFLs
  const iflEntrada = activeCols.caedEntrada ? calculateIFL(students, 'caedEntrada') : null;
  const iflSim1 = activeCols.simulado1 ? calculateIFL(students, 'sim1') : null;
  const iflSim2 = activeCols.simulado2 ? calculateIFL(students, 'sim2') : null;
  const iflSaida = activeCols.caedSaida ? calculateIFL(students, 'caedSaida') : null;

  const getComparisonLabel = () => {
    if (comparisonMode === 'entrada_sim1') return 'Entrada vs 1º Simulado';
    if (comparisonMode === 'sim1_sim2') return '1º Simulado vs 2º Simulado';
    if (comparisonMode === 'sim2_saida') return '2º Simulado vs Saída';
    if (comparisonMode === 'entrada_saida') return 'Entrada vs Saída';
    return 'Evolução';
  };

  const getTargetMoment = (): 'caedEntrada' | 'sim1' | 'sim2' | 'caedSaida' => {
    if (comparisonMode === 'entrada_sim1') return 'sim1';
    if (comparisonMode === 'sim1_sim2') return 'sim2';
    if (comparisonMode === 'sim2_saida') return 'caedSaida';
    if (comparisonMode === 'entrada_saida') return 'caedSaida';
    return 'sim1';
  };

  const targetMoment = getTargetMoment();
  const iflTarget = calculateIFL(students, targetMoment);

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <style>{`
        @media print { 
          .no-print { display: none !important; } 
          body { background: white !important; }
          .print-container { 
            position: absolute; 
            left: 0; 
            top: 0; 
            width: 100% !important; 
            padding: 0 !important;
            margin: 0 !important;
            border: none !important;
            box-shadow: none !important;
          }
          table { width: 100% !important; table-layout: fixed !important; border-collapse: collapse !important; }
          th, td { border: 1px solid #cbd5e1 !important; padding: 4px !important; }
          .print-header { display: flex !important; }
          @page { size: A4; margin: 1cm; }
        }
      `}</style>

      <div className="flex justify-between items-center no-print">
        <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
          <BarChart3 className="w-5 h-5 text-indigo-600" />
          Relatório de Saída Estratégico
        </h2>
        <button 
          type="button"
          onClick={() => {
            console.log('Disparando comando de impressão...');
            window.print();
          }}
          className="no-print flex items-center gap-2 px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold rounded-lg transition-all shadow-md active:scale-95"
        >
          <Printer className="w-4 h-4" />
          Imprimir Relatório / Gerar PDF
        </button>
      </div>

      <div className="print-container bg-white p-8 rounded-xl shadow-sm border border-slate-200 w-full">
        {/* Cabeçalho Institucional (DNA do Sistema) */}
        <div className="w-full px-4 sm:px-6 lg:px-8 h-24 flex items-center justify-between bg-white border-b border-slate-200 print-header">
          <div className="flex items-center w-32">
            <img alt="Prefeitura Municipal de Pindamonhangaba" src="/brasao.png" style={{ height: '85px', width: 'auto', objectFit: 'contain' }} />
          </div>
          <div className="flex flex-col justify-center flex-1 px-4 text-center">
            <div className="inline-flex flex-col items-center">
              <p style={{ fontFamily: 'sans-serif', fontSize: '14px', color: 'rgb(100, 116, 139)', letterSpacing: '1px', margin: '0px', fontWeight: '600' }}>PREFEITURA MUNICIPAL DE PINDAMONHANGABA</p>
              <h1 style={{ fontFamily: 'sans-serif', fontSize: '28px', fontWeight: 'bold', color: 'rgb(30, 41, 59)', margin: '0px', lineHeight: '1.2' }}>Secretaria Municipal de Educação</h1>
              <p style={{ fontFamily: 'sans-serif', fontSize: '16px', color: 'rgb(71, 85, 105)', margin: '4px 0px 0px' }}>Dashboard de Intervenção Pedagógica — Ciclo Estratégico 2026</p>
            </div>
          </div>
          <div className="flex items-center justify-end w-32">
            <img alt="Logo PIPA/HCC" src="/LOGO%20EMPRESA.png" style={{ height: '85px', width: 'auto', objectFit: 'contain' }} />
          </div>
        </div>

        {/* Título do Relatório */}
        <div className="text-center my-8 border-b pb-6">
          <h1 className="text-2xl font-black text-slate-900 uppercase tracking-tight">Relatório de Evolução Progressiva</h1>
          <p className="text-slate-500 font-medium mt-1">Turma: <span className="text-slate-800 font-bold">{className}</span> | Data: {new Date().toLocaleDateString('pt-BR')}</p>
          <p className="text-xs font-bold text-indigo-600 mt-2 uppercase">Análise de Comparação: {getComparisonLabel()}</p>
        </div>

        {/* KPIs Dinâmicos */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-8">
          {activeCols.caedEntrada && (
            <KPICard title="IFL ENTRADA" value={iflEntrada || "0.0"} valueColor="text-slate-600" borderTopColor="border-slate-400" />
          )}
          {activeCols.simulado1 && (
            <KPICard title="IFL SIMULADO 1" value={iflSim1 || "0.0"} valueColor="text-blue-600" borderTopColor="border-blue-500" />
          )}
          {activeCols.simulado2 && (
            <KPICard title="IFL SIMULADO 2" value={iflSim2 || "0.0"} valueColor="text-indigo-600" borderTopColor="border-indigo-500" />
          )}
          {activeCols.caedSaida && (
            <KPICard title="IFL SAÍDA" value={iflSaida || "0.0"} valueColor="text-emerald-600" borderTopColor="border-emerald-500" />
          )}
          <KPICard 
            title={`IFL ATUAL (${targetMoment.replace('caed', '').toUpperCase()})`} 
            value={iflTarget} 
            valueColor="text-indigo-900" 
            borderTopColor="border-indigo-900" 
          />
        </div>

        {/* Gráficos Condicionais */}
        {canCompare && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12">
            <div className="bg-slate-50 p-6 rounded-xl border border-slate-100">
              <h3 className="text-sm font-bold text-slate-700 mb-4 uppercase text-center">Distribuição de Níveis ({targetMoment.replace('caed', '').toUpperCase()})</h3>
              <LevelChart students={students} ifl={iflTarget} moment={targetMoment} />
            </div>
            <div className="bg-slate-50 p-6 rounded-xl border border-slate-100 flex flex-col items-center justify-center">
              <h3 className="text-sm font-bold text-slate-700 mb-4 uppercase text-center">Evolução: {getComparisonLabel()}</h3>
              {evolutionStats?.noData ? (
                <div className="h-48 flex items-center justify-center text-slate-400 italic text-xs">
                  {evolutionStats.message}
                </div>
              ) : (
                <EvolutionChart 
                  data={evolutionStats?.chartData || []} 
                  iflGrowth={evolutionStats?.iflGrowth} 
                />
              )}
            </div>
          </div>
        )}

        {/* Tabela de Evolução Progressiva */}
        <div className="w-full overflow-hidden">
          <table className="w-full text-left border-collapse border border-slate-200 table-fixed">
            <thead>
              <tr className="bg-slate-100 text-[10px] uppercase font-bold text-slate-700">
                <th className="p-2 border border-slate-200 w-[30%]">Aluno</th>
                <th className="p-2 border border-slate-200 text-center w-[70%]">Evolução Pedagógica Anual (Linha do Tempo)</th>
              </tr>
            </thead>
            <tbody>
              {students.map(s => {
                const isInactive = s.status2 && s.status2 !== 'Ativo';
                const sim1Class = getClass({ words: s.words, pseudo: s.pseudo, text: s.text, letras: s.letras, silabas: s.silabas });
                const sim2Class = getClass({ words: s.words2, pseudo: s.pseudo2, text: s.text2, letras: s.letras2, silabas: s.silabas2 });
                
                // Trajectory history calculation - more inclusive logic to avoid "zerado" issue
                const trajectory = [];
                if (s.caedEntradaLevel) trajectory.push(`Entrada: ${s.caedEntradaLevel}`);
                
                // Check if Simulado 1 has any data (even if 0 words)
                if (s.words !== undefined || s.letras || s.silabas) {
                  trajectory.push(`Simulado 1: ${sim1Class.label}`);
                }
                
                // Check if Simulado 2 has any data
                if (!isInactive && (s.words2 !== undefined || s.letras2 || s.silabas2)) {
                  trajectory.push(`Simulado 2: ${sim2Class.label}`);
                }
                
                if (s.caedSaidaLevel) trajectory.push(`Saída: ${s.caedSaidaLevel}`);
                const trajectoryStr = trajectory.join(' → ');

                return (
                  <tr key={s.id} className={`text-[10px] break-inside-avoid ${isInactive ? 'text-slate-400 italic bg-slate-50' : 'text-slate-700'}`}>
                    <td className="p-2 border border-slate-200 font-medium truncate">
                      {s.name || 'ALUNO SEM NOME'}
                      {isInactive && <span className="ml-2 text-[8px] font-black text-red-400 uppercase">({s.status2})</span>}
                    </td>
                    <td className="p-2 border border-slate-200">
                      <div className="flex items-center gap-2">
                        <span className="text-[9px] font-bold text-slate-600 leading-relaxed">
                          {trajectoryStr || 'Sem registros de avaliação'}
                        </span>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Assinatura Institucional */}
        <div className="mt-12 grid grid-cols-1 md:grid-cols-2 gap-16">
          <div className="flex flex-col items-center">
            <div className="w-full border-t border-slate-400 pt-2 text-center">
              <p className="text-[11px] font-bold text-slate-800 uppercase">Assinatura do Professor(a)</p>
              <p className="text-[9px] text-slate-400 mt-1">Responsável pelo Lançamento</p>
            </div>
          </div>
          <div className="flex flex-col items-center">
            <div className="w-full border-t border-slate-400 pt-2 text-center">
              <p className="text-[11px] font-bold text-slate-800 uppercase">Assinatura do Diretor(a) de Escola</p>
              <p className="text-[9px] text-slate-400 mt-1">Validação Institucional</p>
            </div>
          </div>
        </div>

        {/* Rodapé Informativo e de Validação */}
        <div className="mt-8 pt-4 border-t border-slate-100 flex justify-between items-center text-[8px] text-slate-400 uppercase font-bold tracking-widest">
          <div className="flex flex-col gap-1">
            <span>Dashboard PIPA Voice AI — Ciclo 2026</span>
            <span className="text-[7px] lowercase font-normal italic">Documento gerado eletronicamente para fins pedagógicos.</span>
          </div>
          <div className="text-right">
            <span>Página 1 de 1</span>
            <div className="mt-1 text-[7px] font-normal">Autenticidade garantida pelo sistema de gestão municipal.</div>
          </div>
        </div>
      </div>
    </div>
  );
};
