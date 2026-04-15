import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Plus, Trash2, GraduationCap, BarChart3, FileDown, Users, UserPlus, X, Pencil, Check, Sparkles, Play, Square, Timer } from 'lucide-react';
import { Student, ClassData } from './types';
import { getClass, calculateIFL, calculateVulnerability, getEvolutionStatus } from './utils';
import { KPICard } from './components/KPICard';
import { LevelChart } from './components/LevelChart';
import { EvolutionChart } from './components/EvolutionChart';
import { SimuladoUpload } from './components/SimuladoUpload';
import { RelatorioSaida } from './components/RelatorioSaida';
import { jsPDF } from 'jspdf';

const StudentTimer = ({ studentName }: { studentName: string }) => {
  const [seconds, setSeconds] = useState(0);
  const [isActive, setIsActive] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isFinished, setIsFinished] = useState(false);
  const [currentStage, setCurrentStage] = useState(1);
  const [stageTimes, setStageTimes] = useState<Record<number, number>>({});
  const [showExitConfirm, setShowExitConfirm] = useState(false);
  const [longPressTimer, setLongPressTimer] = useState<any>(null);
  const [wasLongPress, setWasLongPress] = useState(false);

  const stageLabels = {
    1: 'Palavras Isoladas',
    2: 'Pseudopalavras',
    3: 'Texto de Fluência'
  };

  React.useEffect(() => {
    let interval: any = null;
    if (isActive && !isFinished) {
      interval = setInterval(() => {
        setSeconds((prev) => {
          if (prev >= 59) {
            setIsFinished(true);
            return 60;
          }
          return prev + 1;
        });
      }, 1000);
    } else {
      if (interval) clearInterval(interval);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isActive, isFinished]);

  const formatTime = (totalSeconds: number) => {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const getTimerColors = (s: number) => {
    if (isFinished) return { 
      text: 'text-white', 
      bg: 'bg-red-600', 
      border: 'border-red-700', 
      glow: 'rgba(220, 38, 38, 0.8)' 
    };
    if (s <= 30) return { 
      text: 'text-white', 
      bg: 'bg-emerald-500', 
      border: 'border-emerald-600', 
      glow: 'rgba(16, 185, 129, 0.6)' 
    };
    if (s <= 40) return { 
      text: 'text-white', 
      bg: 'bg-yellow-500', 
      border: 'border-yellow-600', 
      glow: 'rgba(234, 179, 8, 0.6)' 
    };
    if (s <= 50) return { 
      text: 'text-white', 
      bg: 'bg-orange-500', 
      border: 'border-orange-600', 
      glow: 'rgba(249, 115, 22, 0.6)' 
    };
    return { 
      text: 'text-white', 
      bg: 'bg-red-50', 
      border: 'border-red-600', 
      glow: 'rgba(239, 68, 68, 0.6)' 
    };
  };

  const colors = getTimerColors(seconds);

  const handleStart = () => {
    if (wasLongPress) {
      setWasLongPress(false);
      return;
    }
    if (isFinished && currentStage === 3) return;
    setIsModalOpen(true);
    setIsActive(true);
  };

  const handleStop = () => {
    setIsActive(false);
  };

  const handleEntendido = () => {
    const newTimes = { ...stageTimes, [currentStage]: seconds };
    setStageTimes(newTimes);
    
    if (currentStage < 3) {
      setCurrentStage(prev => prev + 1);
      setSeconds(0);
      setIsFinished(false);
      setIsActive(false);
    } else {
      setIsModalOpen(false);
      setIsActive(false);
    }
  };

  const handleReset = () => {
    setIsActive(false);
    setSeconds(0);
    setIsFinished(false);
    setIsModalOpen(false);
    setCurrentStage(1);
    setStageTimes({});
  };

  const startLongPress = () => {
    setWasLongPress(false);
    const timer = setTimeout(() => {
      handleReset();
      setWasLongPress(true);
    }, 800);
    setLongPressTimer(timer);
  };

  const endLongPress = () => {
    if (longPressTimer) {
      clearTimeout(longPressTimer);
      setLongPressTimer(null);
    }
  };

  const canCloseDirectly = currentStage === 3 && stageTimes[3] !== undefined;

  return (
    <div className="flex items-center gap-2 px-1 h-10">
      <button
        onClick={handleStart}
        onMouseDown={startLongPress}
        onMouseUp={endLongPress}
        onMouseLeave={endLongPress}
        onTouchStart={startLongPress}
        onTouchEnd={endLongPress}
        className={`p-1.5 rounded-full transition-all shadow-sm ${
          stageTimes[3] !== undefined 
            ? 'bg-emerald-100 text-emerald-600' 
            : Object.keys(stageTimes).length > 0
              ? 'bg-blue-100 text-blue-700' 
              : 'bg-blue-50 text-blue-600 hover:bg-blue-100'
        }`}
        title="Clique: Iniciar | Clique Longo: Reset"
      >
        <Play size={12} fill="currentColor" />
      </button>

      <div className="flex flex-col gap-0.5">
        {Object.keys(stageTimes).length > 0 ? (
          <div className="flex flex-wrap gap-1 max-w-[80px]">
            {Object.entries(stageTimes).map(([stage, time]) => (
              <span key={stage} className="text-[8px] font-black text-blue-700 bg-blue-50 px-1 rounded border border-blue-100 whitespace-nowrap">
                E{stage}: {formatTime(time as number)}
              </span>
            ))}
          </div>
        ) : (
          <span className={`font-mono text-xs tabular-nums transition-all duration-300 ${
            isFinished
              ? 'text-red-700 font-black scale-110 bg-red-50 px-1.5 py-0.5 rounded border border-red-200'
              : seconds > 0 
                ? 'text-blue-700 font-black scale-110 bg-blue-50 px-1.5 py-0.5 rounded border border-blue-100' 
                : 'text-slate-400 font-bold'
          }`}>
            {formatTime(seconds)}
          </span>
        )}
      </div>

      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/80 backdrop-blur-md"
            />
            
            <motion.div
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              className={`relative w-full max-w-md overflow-hidden rounded-3xl shadow-2xl border-4 border-white/20 ${colors.bg} transition-colors duration-500`}
              style={{ boxShadow: `0 0 50px ${colors.glow}` }}
            >
              {/* Header with Stages */}
              <div className="absolute top-0 left-0 w-full p-6 flex justify-between items-start">
                <div className="flex gap-3">
                  {[1, 2, 3].map(stage => (
                    <div 
                      key={stage}
                      className={`flex items-center justify-center w-10 h-10 rounded-full border-2 transition-all duration-500 ${
                        currentStage === stage 
                          ? 'bg-white text-blue-600 border-white shadow-lg scale-110' 
                          : stageTimes[stage] !== undefined
                            ? 'bg-emerald-500 text-white border-emerald-400'
                            : 'bg-white/20 text-white/60 border-white/20'
                      }`}
                    >
                      {stageTimes[stage] !== undefined ? <Check size={20} strokeWidth={3} /> : <span className="font-black text-lg">{stage}</span>}
                    </div>
                  ))}
                </div>

                <button 
                  onClick={() => canCloseDirectly ? setIsModalOpen(false) : setShowExitConfirm(true)}
                  className="p-2 bg-white/10 hover:bg-white/20 rounded-full text-white transition-colors"
                >
                  <X size={20} />
                </button>
              </div>

              <div className="p-8 pt-24 flex flex-col items-center text-center">
                <span className="text-white/80 text-sm font-bold uppercase tracking-widest mb-1">
                  Etapa {currentStage}: {stageLabels[currentStage as keyof typeof stageLabels]}
                </span>
                <h2 className="text-white text-2xl font-black mb-8 drop-shadow-md">
                  {studentName}
                </h2>

                <div className="relative mb-10">
                  <motion.div
                    animate={isActive ? { scale: [1, 1.02, 1] } : {}}
                    transition={{ repeat: Infinity, duration: 1 }}
                    className="font-mono text-8xl font-black text-white tabular-nums tracking-tighter drop-shadow-lg"
                  >
                    {formatTime(seconds)}
                  </motion.div>
                  
                  {isFinished && (
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      className="absolute -top-6 -right-6 bg-white text-red-600 text-[10px] font-black px-3 py-1 rounded-full shadow-lg border-2 border-red-100 rotate-12"
                    >
                      FINALIZADO
                    </motion.div>
                  )}
                </div>

                <div className="h-24 flex items-center justify-center w-full">
                  <AnimatePresence mode="wait">
                    {isFinished ? (
                      <motion.div
                        key="finished"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="flex flex-col items-center gap-4"
                      >
                        <span className="text-white text-2xl font-black animate-pulse tracking-tight">
                          TEMPO ENCERRADO!
                        </span>
                        <button
                          onClick={handleEntendido}
                          className="px-12 py-4 bg-white text-red-600 font-black rounded-2xl shadow-xl hover:scale-105 active:scale-95 transition-all text-xl uppercase tracking-wider"
                        >
                          ENTENDIDO
                        </button>
                      </motion.div>
                    ) : !isActive ? (
                      <motion.div
                        key="paused"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="flex flex-col items-center gap-4"
                      >
                        <span className="text-white/90 font-bold text-lg">Teste Interrompido</span>
                        <button
                          onClick={handleEntendido}
                          className="px-12 py-4 bg-white text-blue-600 font-black rounded-2xl shadow-xl hover:scale-105 active:scale-95 transition-all text-xl uppercase tracking-wider"
                        >
                          ENTENDIDO
                        </button>
                      </motion.div>
                    ) : (
                      <motion.button
                        key="stop"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        onClick={handleStop}
                        className="group flex flex-col items-center gap-2"
                      >
                        <div className="w-20 h-20 bg-white/20 rounded-full flex items-center justify-center group-hover:bg-white/30 transition-all border-2 border-white/40 shadow-inner">
                          <Square size={32} fill="white" className="text-white" />
                        </div>
                        <span className="text-white/80 text-xs font-black uppercase tracking-widest">Parar Etapa</span>
                      </motion.button>
                    )}
                  </AnimatePresence>
                </div>
              </div>

              {/* Semaphore Progress Bar */}
              <div className="absolute bottom-0 left-0 h-3 bg-white/20 w-full">
                <motion.div 
                  className="h-full bg-white shadow-[0_0_10px_rgba(255,255,255,0.5)]"
                  initial={{ width: 0 }}
                  animate={{ width: `${(seconds / 60) * 100}%` }}
                  transition={{ ease: "linear", duration: 1 }}
                />
              </div>

              {/* Exit Confirmation Overlay */}
              <AnimatePresence>
                {showExitConfirm && (
                  <motion.div 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="absolute inset-0 z-[110] bg-slate-900/95 flex flex-col items-center justify-center p-8 text-center"
                  >
                    <div className="w-16 h-16 bg-red-500/20 rounded-full flex items-center justify-center mb-6">
                      <X size={32} className="text-red-500" />
                    </div>
                    <h3 className="text-white text-xl font-black mb-2">Encerrar Coleta Incompleta?</h3>
                    <p className="text-slate-400 text-sm mb-8">
                      Os tempos das etapas já concluídas serão mantidos, mas o ciclo de avaliação será interrompido.
                    </p>
                    <div className="flex flex-col w-full gap-3">
                      <button 
                        onClick={() => {
                          setIsModalOpen(false);
                          setIsActive(false);
                          setShowExitConfirm(false);
                        }}
                        className="w-full py-4 bg-red-600 text-white font-black rounded-2xl hover:bg-red-700 transition-colors uppercase tracking-widest"
                      >
                        Sim, Encerrar
                      </button>
                      <button 
                        onClick={() => setShowExitConfirm(false)}
                        className="w-full py-4 bg-white/10 text-white font-bold rounded-2xl hover:bg-white/20 transition-colors"
                      >
                        Voltar ao Teste
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

const INITIAL_DATA: Student[] = [
  { id: 1, name: "ALUNO A", words: 70, pseudo: 45, text: 20, isBF: false, isNEE: false, letras: false, silabas: false },
  { id: 2, name: "ALUNO B", words: 40, pseudo: 10, text: 5, isBF: false, isNEE: false, letras: false, silabas: false },
  { id: 3, name: "ALUNO C", words: 5, pseudo: 2, text: 0, isBF: false, isNEE: false, letras: false, silabas: false },
  { id: 4, name: "ALUNO D", words: 70, pseudo: 10, text: 20, isBF: false, isNEE: false, letras: false, silabas: false },
  { id: 5, name: "ALUNO E", words: 0, pseudo: 0, text: 0, isBF: false, isNEE: false, letras: true, silabas: false }
];

export default function App() {
  const [classes, setClasses] = useState<ClassData[]>([{ id: 1, name: "Turma A", students: INITIAL_DATA }]);
  const [activeClassId, setActiveClassId] = useState<number>(1);
  const [activeTab, setActiveTab] = useState<'diario' | 'evolucao' | 'relatorio'>('diario');
  const [activeSimulado, setActiveSimulado] = useState<1 | 2>(1);
  const [comparisonMode, setComparisonMode] = useState<'entrada_sim1' | 'sim1_sim2' | 'sim2_saida' | 'entrada_saida'>('sim1_sim2');
  const [isClassModalOpen, setIsClassModalOpen] = useState(false);
  const [newClassName, setNewClassName] = useState('');
  const [isEditingClassName, setIsEditingClassName] = useState(false);
  const [editingClassName, setEditingClassName] = useState('');

  const activeClass = classes.find(c => c.id === activeClassId) || classes[0];
  const students = activeClass.students;
  const allStudents = useMemo(() => classes.flatMap(c => c.students), [classes]);

  const setStudents = (newStudentsOrUpdater: Student[] | ((prev: Student[]) => Student[])) => {
    setClasses(prevClasses => prevClasses.map(c => {
      if (c.id === activeClassId) {
        const updatedStudents = typeof newStudentsOrUpdater === 'function' 
          ? newStudentsOrUpdater(c.students) 
          : newStudentsOrUpdater;
        return { ...c, students: updatedStudents };
      }
      return c;
    }));
  };

  const [simuladoAtivo, setSimuladoAtivo] = useState<{ texto: string; fileName: string } | null>(null);
  const [isStatsModalOpen, setIsStatsModalOpen] = useState(false);
  const [isGeneratingPDF, setIsGeneratingPDF] = useState(false);

  // --- Handlers ---
  const handleRenameClass = () => {
    if (!editingClassName.trim()) {
      setIsEditingClassName(false);
      return;
    }
    
    setClasses(prevClasses => prevClasses.map(c => {
      if (c.id === activeClassId) {
        // Atualiza o nome da turma.
        // Como os alunos estão aninhados dentro do objeto da turma (c.students),
        // eles não "somem" da lista e a relação é mantida automaticamente.
        // Se houvesse uma propriedade 'turma' explícita em cada aluno, atualizaríamos aqui:
        const updatedStudents = c.students.map(student => ({
          ...student,
          turma: editingClassName.trim() // Garantindo a consistência caso a propriedade seja usada no futuro
        }));
        
        return { ...c, name: editingClassName.trim(), students: updatedStudents };
      }
      return c;
    }));
    
    setIsEditingClassName(false);
  };

  const handleCreateClass = () => {
    if (!newClassName.trim()) return;
    const newClass: ClassData = {
      id: Date.now(),
      name: newClassName.trim(),
      students: []
    };
    setClasses([...classes, newClass]);
    setActiveClassId(newClass.id);
    setNewClassName('');
    setIsClassModalOpen(false);
  };

  const handleSimuladoLoaded = (text: string, fileName: string) => {
    setSimuladoAtivo({ texto: text, fileName });
  };

  const handleSimuladoRemoved = () => {
    setSimuladoAtivo(null);
  };

  const generatePDFReport = async () => {
    // Verificação de Dados (Safety Check)
    if (!students || students.length === 0) {
      alert('Erro: Não há dados carregados para esta escola.');
      return;
    }

    setIsGeneratingPDF(true);

    try {
      const doc = new jsPDF();
      
      // Carregamento do Simulado: Se não houver simulado, usa texto padrão
      let simuladoContext = "Base padrão de palavras esperadas para leitura: casa, bola, menino, escola, brincar, correr, feliz, gato, cachorro, sol, lua, estrela, árvore, livro, água.";
      
      if (simuladoAtivo && simuladoAtivo.texto) {
        if (simuladoAtivo.texto.length > 0) {
          simuladoContext = simuladoAtivo.texto;
        }
      }

      // Carregamento da Imagem do Brasão para o PDF
      let brasaoImg: HTMLImageElement | null = null;
      let logoImg: HTMLImageElement | null = null;
      try {
        brasaoImg = new Image();
        brasaoImg.src = '/Brasão.png';
        await new Promise((resolve) => {
          if (!brasaoImg) return resolve(null);
          brasaoImg.onload = resolve;
          brasaoImg.onerror = resolve;
        });
      } catch (e) {
        console.warn('Erro ao carregar o brasão para o PDF', e);
      }
      try {
        logoImg = new Image();
        logoImg.src = '/LOGO EMPRESA.png';
        await new Promise((resolve) => {
          if (!logoImg) return resolve(null);
          logoImg.onload = resolve;
          logoImg.onerror = resolve;
        });
      } catch (e) {
        console.warn('Erro ao carregar o logo para o PDF', e);
      }

      for (let i = 0; i < students.length; i++) {
        const student = students[i];
        if (i > 0) doc.addPage();

        // Cabeçalho Oficial
        const rightMargin = 190;
        const leftMargin = 20;
        
        if (brasaoImg && brasaoImg.complete && brasaoImg.naturalWidth > 0) {
          try {
            const ratio = brasaoImg.naturalWidth / brasaoImg.naturalHeight;
            const imgHeight = 18;
            const imgWidth = imgHeight * ratio;
            doc.addImage(brasaoImg, 'PNG', leftMargin, 10, imgWidth, imgHeight);
          } catch (e) {
            console.warn('Aviso: Erro ao adicionar brasão no PDF.', e);
          }
        }

        if (logoImg && logoImg.complete && logoImg.naturalWidth > 0) {
          try {
            const ratio = logoImg.naturalWidth / logoImg.naturalHeight;
            const imgHeight = 14;
            const imgWidth = imgHeight * ratio;
            doc.addImage(logoImg, 'PNG', rightMargin - imgWidth, 12, imgWidth, imgHeight);
          } catch (e) {
            console.warn('Aviso: Erro ao adicionar logo no PDF.', e);
          }
        }

        doc.setFontSize(8);
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(100, 116, 139);
        doc.text('PREFEITURA MUNICIPAL DE PINDAMONHANGABA', 105, 14, { align: 'center' });
        
        doc.setFontSize(16);
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(30, 41, 59);
        doc.text('Secretaria Municipal de Educação', 105, 21, { align: 'center' });
        
        doc.setFontSize(10);
        doc.setFont('helvetica', 'normal');
        doc.setTextColor(71, 85, 105);
        doc.text('Dashboard de Intervenção Pedagógica — Ciclo Estratégico 2026', 105, 27, { align: 'center' });

        // Título do Relatório
        doc.setFontSize(16);
        doc.setTextColor(30, 58, 138); // text-blue-900
        doc.text('Relatório Pedagógico Individual', 105, 40, { align: 'center' });
        
        doc.setFontSize(10);
        doc.setTextColor(100, 116, 139); // text-slate-500
        doc.text('Monitoramento de Fluência - PIPA 2026', 105, 47, { align: 'center' });

        // Dados do Aluno
        const currentData = activeSimulado === 1 ? {
          words: student.words,
          pseudo: student.pseudo,
          text: student.text,
          letras: student.letras,
          silabas: student.silabas
        } : {
          words: student.words2 || 0,
          pseudo: student.pseudo2 || 0,
          text: student.text2 || 0,
          letras: student.letras2 || false,
          silabas: student.silabas2 || false
        };

        doc.setFontSize(12);
        doc.setTextColor(15, 23, 42); // text-slate-900
        doc.setFont('helvetica', 'bold');
        doc.text(`Aluno(a): ${student.name || 'Não identificado'}`, 20, 65);
        
        doc.setFont('helvetica', 'normal');
        doc.text(`Palavras lidas: ${currentData.words}`, 20, 75);
        doc.text(`Pseudopalavras: ${currentData.pseudo}`, 20, 85);
        doc.text(`Texto: ${currentData.text}`, 20, 95);
        
        const isBF = activeSimulado === 1 ? student.isBF : (student.isBF2 ?? student.isBF);
        const isNEE = activeSimulado === 1 ? student.isNEE : (student.isNEE2 ?? student.isNEE);

        doc.text(`Bolsa Família: ${isBF ? 'Sim' : 'Não'}`, 120, 75);
        doc.text(`Necessidades Especiais: ${isNEE ? 'Sim' : 'Não'}`, 120, 85);
        
        // Classificação
        const classification = getClass(currentData);
        doc.setFont('helvetica', 'bold');
        
        if (activeSimulado === 2 && student.status2 && student.status2 !== 'Ativo') {
          doc.setTextColor(220, 38, 38); // text-red-600
          doc.text(`Status de Participação: ${student.status2.toUpperCase()}`, 20, 115);
          doc.setFontSize(10);
          doc.setFont('helvetica', 'italic');
          doc.text('Este aluno foi excluído das estatísticas do 2º Simulado.', 20, 122);
          doc.setFont('helvetica', 'normal');
          doc.setFontSize(12);
        } else {
          doc.text(`Classificação Atual: ${classification.label}`, 20, 115);
        }
        
        doc.setFont('helvetica', 'normal');
        doc.setTextColor(15, 23, 42); // Reset color

        // Rodapé com o status do simulado
        doc.setFontSize(9);
        doc.setTextColor(148, 163, 184); // text-slate-400
        doc.text(`Contexto de Avaliação: ${simuladoAtivo ? simuladoAtivo.fileName : 'Base Padrão do Sistema'}`, 20, 280);
        doc.text(`Gerado em: ${new Date().toLocaleDateString('pt-BR')} às ${new Date().toLocaleTimeString('pt-BR')}`, 20, 285);
      }

      doc.save('relatorios-pedagogicos-individuais.pdf');
    } catch (err) {
      // Tratamento de Erros
      console.error('Erro ao gerar relatório PDF:', err);
      alert('Ocorreu um erro ao gerar o relatório. Verifique o console para mais detalhes.');
    } finally {
      setIsGeneratingPDF(false);
    }
  };

  const stats = useMemo(() => {
    if (students.length === 0) return null;
    let successCount = 0;
    let criticalCount = 0;
    let levelCounts = {
      "Nível 1": 0, "Nível 2": 0, "Nível 3": 0, "Nível 4": 0,
      "Leitor Iniciante": 0, "Leitor Fluente": 0
    };

    students.forEach(s => {
      const data = activeSimulado === 1 ? s : {
        words: s.words2 || 0,
        pseudo: s.pseudo2 || 0,
        text: s.text2 || 0,
        letras: s.letras2 || false,
        silabas: s.silabas2 || false
      };
      const level = getClass(data).label;
      levelCounts[level as keyof typeof levelCounts] = (levelCounts[level as keyof typeof levelCounts] || 0) + 1;
      if (level === "Leitor Fluente" || level === "Leitor Iniciante") successCount++;
      if (level === "Nível 1" || level === "Nível 2") criticalCount++;
    });

    const total = students.length;
    const successPct = Math.round((successCount / total) * 100);
    const criticalPct = Math.round((criticalCount / total) * 100);

    let diagnosis = "Turma com desempenho equilibrado. Continue o trabalho de acompanhamento.";
    if (criticalPct > 50) {
      diagnosis = "Atenção: Esta turma necessita de reforço intensivo em decodificação silábica e leitura de palavras simples.";
    } else if (successPct > 50) {
      diagnosis = "Excelente: A maioria da turma apresenta boa fluência. Focar em compreensão leitora e vocabulário.";
    } else if (levelCounts["Nível 3"] + levelCounts["Nível 4"] > total * 0.4) {
       diagnosis = "Atenção: Grande parte da turma está em transição. Focar em leitura de pequenos textos e precisão.";
    }

    return { total, successPct, criticalPct, diagnosis, levelCounts };
  }, [students, activeSimulado]);

  const evolutionStats = useMemo(() => {
    const activeStudents = students.filter(s => !s.status2 || s.status2 === 'Ativo');
    if (activeStudents.length === 0) return null;
    
    // Check if data exists for the selected mode
    const hasData = activeStudents.some(student => {
      if (comparisonMode === 'entrada_sim1') return !!student.caedEntradaLevel;
      if (comparisonMode === 'sim1_sim2') return true; 
      if (comparisonMode === 'sim2_saida') return !!student.caedSaidaLevel;
      if (comparisonMode === 'entrada_saida') return !!student.caedEntradaLevel && !!student.caedSaidaLevel;
      return false;
    });

    if (!hasData && comparisonMode !== 'sim1_sim2') {
       return { noData: true, message: comparisonMode.includes('saida') ? "Dados de Saída ainda não lançados" : "Dados de Entrada ainda não lançados" };
    }

    let avancoRealCount = 0;
    let criticoCount = 0;
    
    const distribution: Record<string, number> = {
      "Avanço Excepcional": 0,
      "Avanço Expressivo": 0,
      "Avanço Pontual": 0,
      "Manteve": 0,
      "Requer Atenção": 0
    };

    activeStudents.forEach(student => {
      let prevLevel: string | undefined;
      let prevPPM: number | undefined;
      let currLevel: string | undefined;
      let currPPM: number | undefined;

      const sim1Class = getClass({ words: student.words, pseudo: student.pseudo, text: student.text, letras: student.letras, silabas: student.silabas });
      const sim2Class = getClass({ words: student.words2, pseudo: student.pseudo2, text: student.text2, letras: student.letras2, silabas: student.silabas2 });

      if (comparisonMode === 'entrada_sim1') {
        prevLevel = student.caedEntradaLevel;
        prevPPM = student.caedEntradaPPM;
        currLevel = sim1Class.label;
        currPPM = student.words;
      } else if (comparisonMode === 'sim1_sim2') {
        prevLevel = sim1Class.label;
        prevPPM = student.words;
        currLevel = sim2Class.label;
        currPPM = student.words2;
      } else if (comparisonMode === 'sim2_saida') {
        prevLevel = sim2Class.label;
        prevPPM = student.words2;
        currLevel = student.caedSaidaLevel;
        currPPM = student.caedSaidaPPM;
      } else if (comparisonMode === 'entrada_saida') {
        prevLevel = student.caedEntradaLevel;
        prevPPM = student.caedEntradaPPM;
        currLevel = student.caedSaidaLevel;
        currPPM = student.caedSaidaPPM;
      }

      const evol = getEvolutionStatus(prevLevel, prevPPM, currLevel, currPPM);
      
      if (distribution.hasOwnProperty(evol.label)) {
        distribution[evol.label]++;
      }

      if (["Avanço Excepcional", "Avanço Expressivo", "Avanço Pontual"].includes(evol.label)) {
        avancoRealCount++;
      }
      
      if (evol.label === "Requer Atenção") {
        criticoCount++;
      }
    });

    const total = activeStudents.length;
    const avancoRealPct = total > 0 ? Math.round((avancoRealCount / total) * 100) : 0;
    const criticoPct = total > 0 ? Math.round((criticoCount / total) * 100) : 0;

    const detailedPercentages = Object.entries(distribution).map(([name, count]) => ({
      name,
      percentage: total > 0 ? ((count / total) * 100).toFixed(1) : "0.0"
    }));

    // Recalculate IFL Growth based on comparison mode
    let type1: any = 'sim1';
    let type2: any = 'sim2';

    if (comparisonMode === 'entrada_sim1') { type1 = 'caedEntrada'; type2 = 'sim1'; }
    else if (comparisonMode === 'sim1_sim2') { type1 = 'sim1'; type2 = 'sim2'; }
    else if (comparisonMode === 'sim2_saida') { type1 = 'sim2'; type2 = 'caedSaida'; }
    else if (comparisonMode === 'entrada_saida') { type1 = 'caedEntrada'; type2 = 'caedSaida'; }

    const ifl1 = parseFloat(calculateIFL(activeStudents, type1));
    const ifl2 = parseFloat(calculateIFL(activeStudents, type2));
    const iflGrowth = ifl1 > 0 ? (((ifl2 - ifl1) / ifl1) * 100).toFixed(1) : (ifl2 > 0 ? "100.0" : "0.0");

    const chartData = Object.entries(distribution).map(([name, value]) => {
      let color = "#94a3b8"; // Default
      if (name === "Avanço Excepcional") color = "#064e3b"; // emerald-900
      if (name === "Avanço Expressivo") color = "#6ee7b7"; // emerald-300
      if (name === "Avanço Pontual") color = "#3b82f6"; // blue-500
      if (name === "Manteve") color = "#facc15"; // yellow-400
      if (name === "Requer Atenção") color = "#ef4444"; // red-500
      
      return { name, value, color };
    }).filter(d => d.value > 0);

    return { avancoRealPct, criticoPct, chartData, detailedPercentages, iflGrowth, noData: false };
  }, [students, comparisonMode]);

  const addStudent = () => {
    const newStudent: Student = {
      id: Date.now(),
      name: "",
      words: 0,
      pseudo: 0,
      text: 0,
      isBF: false,
      isNEE: false,
      letras: false,
      silabas: false,
      status2: 'Ativo'
    };
    setStudents([...students, newStudent]);
  };

  const removeStudent = (id: number) => {
    setStudents(students.filter(s => s.id !== id));
  };

  const updateStudent = (id: number, field: keyof Student, value: any) => {
    setStudents(students.map(s => {
      if (s.id === id) {
        let updatedStudent = { ...s, [field]: value };
        
        // Regra de Bloqueio e Atribuição de Zero
        if (field === 'letras' || field === 'silabas' || field === 'letras2' || field === 'silabas2') {
          if (value === true) {
            if (field === 'letras' || field === 'silabas') {
              updatedStudent.words = 0;
              updatedStudent.pseudo = 0;
              updatedStudent.text = 0;
            } else {
              updatedStudent.words2 = 0;
              updatedStudent.pseudo2 = 0;
              updatedStudent.text2 = 0;
            }
          }
        }
        
        return updatedStudent;
      }
      return s;
    }));
  };

  // --- Derived State ---
  const iflValue = useMemo(() => calculateIFL(students, activeSimulado === 1 ? 'sim1' : 'sim2'), [students, activeSimulado]);
  const vulnerability = useMemo(() => calculateVulnerability(students, activeSimulado), [students, activeSimulado]);
  
  // Lists for alerts based on specific criteria
  const criticalList = useMemo(() => students.filter(s => {
    // Se estiver no Simulado 2, ignorar alunos inativos (Transferidos/Licença)
    if (activeSimulado === 2 && s.status2 && s.status2 !== 'Ativo') return false;

    const isNEE = activeSimulado === 1 ? s.isNEE : (s.isNEE2 ?? s.isNEE);
    const words = activeSimulado === 1 ? s.words : (s.words2 ?? 0);
    const pseudo = activeSimulado === 1 ? s.pseudo : (s.pseudo2 ?? 0);
    const text = activeSimulado === 1 ? s.text : (s.text2 ?? 0);
    const letras = activeSimulado === 1 ? s.letras : (s.letras2 ?? s.letras);
    const silabas = activeSimulado === 1 ? s.silabas : (s.silabas2 ?? s.silabas);
    
    // Regra de Disparo: Soma <= 8 OU Letras OU Sílabas
    const totalScore = words + pseudo + text;
    const meetsCriteria = totalScore <= 8 || letras || silabas;
    
    // Prioridade NEE: Se atende aos critérios e é NEE, vai para o Alerta Personalizado
    return meetsCriteria && isNEE;
  }), [students, activeSimulado]);

  const supportList = useMemo(() => students.filter(s => {
    // Se estiver no Simulado 2, ignorar alunos inativos
    if (activeSimulado === 2 && s.status2 && s.status2 !== 'Ativo') return false;

    const isNEE = activeSimulado === 1 ? s.isNEE : (s.isNEE2 ?? s.isNEE);
    const words = activeSimulado === 1 ? s.words : (s.words2 ?? 0);
    const pseudo = activeSimulado === 1 ? s.pseudo : (s.pseudo2 ?? 0);
    const text = activeSimulado === 1 ? s.text : (s.text2 ?? 0);
    const letras = activeSimulado === 1 ? s.letras : (s.letras2 ?? s.letras);
    const silabas = activeSimulado === 1 ? s.silabas : (s.silabas2 ?? s.silabas);
    
    // Regra de Disparo: Soma <= 8 OU Letras OU Sílabas
    const totalScore = words + pseudo + text;
    const meetsCriteria = totalScore <= 8 || letras || silabas;

    // Se atende aos critérios e NÃO é NEE, vai para o Apoio Pedagógico
    return meetsCriteria && !isNEE;
  }), [students, activeSimulado]);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans">
      {/* Cabeçalho Oficial de Alto Impacto */}
      <div className="w-full px-4 sm:px-6 lg:px-8 h-24 flex items-center justify-between bg-white border-b border-slate-200 print-header">
        <div className="flex items-center w-32">
          <img
            alt="Prefeitura Municipal de Pindamonhangaba"
            src="/brasao.png"
            style={{ height: '85px', width: 'auto', objectFit: 'contain' }}
          />
        </div>
        <div className="flex flex-col justify-center flex-1 px-4 text-center">
          <div className="inline-flex flex-col items-center">
            <p style={{ fontFamily: 'sans-serif', fontSize: '14px', color: 'rgb(100, 116, 139)', letterSpacing: '1px', margin: '0px', fontWeight: '600' }}>
              PREFEITURA MUNICIPAL DE PINDAMONHANGABA
            </p>
            <h1 style={{ fontFamily: 'sans-serif', fontSize: '28px', fontWeight: 'bold', color: 'rgb(30, 41, 59)', margin: '0px', lineHeight: '1.2' }}>
              Secretaria Municipal de Educação
            </h1>
            <p style={{ fontFamily: 'sans-serif', fontSize: '16px', color: 'rgb(71, 85, 105)', margin: '4px 0px 0px' }}>
              Dashboard de Intervenção Pedagógica — Ciclo Estratégico 2026
            </p>
          </div>
        </div>
        <div className="flex items-center justify-end w-32">
          <img
            alt="Logo PIPA/HCC"
            src="/LOGO%20EMPRESA.png"
            style={{ height: '85px', width: 'auto', objectFit: 'contain' }}
          />
        </div>
      </div>

      {/* Barra Secundária (Sub-header) */}
      <div className="w-full bg-white border-b border-slate-200 px-8 py-3 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 px-3 py-1.5 bg-slate-100 rounded-lg border border-slate-200">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-tight">Turma Ativa:</span>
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
                  className="border border-blue-300 rounded px-2 py-0.5 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500 w-32"
                />
                <button onClick={handleRenameClass} className="text-emerald-600 hover:bg-emerald-50 p-1 rounded">
                  <Check className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <span className="text-sm font-bold text-slate-800">{activeClass.name}</span>
                <button 
                  onClick={() => {
                    setEditingClassName(activeClass.name);
                    setIsEditingClassName(true);
                  }}
                  className="p-1 text-slate-400 hover:text-blue-600 transition-colors"
                  title="Editar Nome"
                >
                  <Pencil className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>

          <select 
            value={activeClassId}
            onChange={(e) => setActiveClassId(Number(e.target.value))}
            className="bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 text-xs font-bold text-slate-600 focus:ring-2 focus:ring-blue-500 outline-none cursor-pointer"
          >
            {classes.map(c => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex bg-slate-100 p-1 rounded-lg mr-2">
            <button
              onClick={() => setActiveTab('diario')}
              className={`px-3 py-1.5 text-xs font-bold rounded-md transition-all ${
                activeTab === 'diario' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              Diário de Classe
            </button>
            <button
              onClick={() => setActiveTab('evolucao')}
              className={`px-3 py-1.5 text-xs font-bold rounded-md transition-all ${
                activeTab === 'evolucao' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              Mapa de Evolução
            </button>
            <button
              onClick={() => setActiveTab('relatorio')}
              className={`px-3 py-1.5 text-xs font-bold rounded-md transition-all ${
                activeTab === 'relatorio' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              Relatório de Saída
            </button>
          </div>

          <button 
            onClick={generatePDFReport}
            disabled={isGeneratingPDF || students.length === 0}
            className="flex items-center gap-2 px-4 py-2 bg-slate-800 hover:bg-slate-900 text-white text-sm font-bold rounded-lg transition-all shadow-sm disabled:opacity-50"
          >
            {isGeneratingPDF ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <FileDown className="w-4 h-4" />}
            Relatório PDF
          </button>
          
          <button 
            onClick={() => setIsClassModalOpen(true)}
            className="flex items-center gap-2 px-4 py-2 border-2 border-blue-600 text-blue-600 hover:bg-blue-50 text-sm font-bold rounded-lg transition-all"
          >
            <Users className="w-4 h-4" />
            Turmas
          </button>

          <button 
            onClick={addStudent}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold rounded-lg transition-all shadow-md"
          >
            <UserPlus className="w-4 h-4" />
            Aluno
          </button>

          <div className="w-px h-6 bg-slate-200 mx-1"></div>

          <button 
            onClick={() => setIsStatsModalOpen(true)}
            disabled={students.length === 0}
            className="flex items-center gap-2 px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white text-sm font-bold rounded-lg transition-all shadow-sm disabled:opacity-50"
          >
            <BarChart3 className="w-4 h-4" />
            Estatísticas
          </button>
        </div>
      </div>

      <div className="max-w-7xl mx-auto p-8 space-y-8">
        {activeTab === 'relatorio' ? (
          <RelatorioSaida 
            students={allStudents} 
            className="Rede Municipal de Ensino" 
            comparisonMode={comparisonMode}
            evolutionStats={evolutionStats}
          />
        ) : (
          <>
            {/* KPIs */}
            {activeTab === 'diario' ? (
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
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <KPICard 
              title="% AVANÇO REAL" 
              value={`${evolutionStats?.avancoRealPct || 0}%`} 
              valueColor="text-emerald-600"
              borderTopColor="border-emerald-500" 
            />
            <KPICard 
              title="% CRÍTICO" 
              value={`${evolutionStats?.criticoPct || 0}%`} 
              valueColor="text-red-600"
              borderTopColor="border-red-500" 
            />
          </div>
        )}

        {/* Simulado Upload */}
        {activeTab === 'diario' && (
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
        )}

        {/* Main Content Area */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Left: Table (8 or 12 cols depending on tab) */}
          <div className={`${activeTab === 'diario' ? 'lg:col-span-8' : 'lg:col-span-8'} bg-white rounded-xl shadow-sm border border-slate-200 p-6 flex flex-col`}>
            <div className="flex justify-between items-center mb-6">
              <div className="flex flex-col gap-1">
                <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                  <GraduationCap className="w-5 h-5 text-blue-600" />
                  {activeTab === 'diario' ? 'Lista de Alunos (Diário)' : 'Mapa de Evolução Estratégica'}
                </h2>
                {activeTab === 'diario' && (
                  <div className="flex items-center gap-4 mt-2">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Momento de Inserção:</span>
                    <div className="flex bg-slate-100 p-1 rounded-lg">
                      <button
                        onClick={() => setActiveSimulado(1)}
                        className={`px-3 py-1 text-[10px] font-bold rounded-md transition-all ${
                          activeSimulado === 1 ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'
                        }`}
                      >
                        Simulado 1
                      </button>
                      <button
                        onClick={() => setActiveSimulado(2)}
                        className={`px-3 py-1 text-[10px] font-bold rounded-md transition-all ${
                          activeSimulado === 2 ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'
                        }`}
                      >
                        Simulado 2
                      </button>
                    </div>
                  </div>
                )}
              </div>
              <div className="text-xs font-bold text-slate-400 uppercase tracking-widest">
                {students.length} Alunos Registrados
              </div>
            </div>

            <div className="overflow-x-auto flex-grow">
              {activeTab === 'diario' ? (
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-gray-50 text-gray-600 text-sm uppercase tracking-wide">
                      <th className="p-3 font-semibold rounded-tl-lg w-28">Cronômetro</th>
                      <th className="p-3 font-semibold">Nome</th>
                      <th className="p-3 font-semibold text-center w-20">Palavras</th>
                      <th className="p-3 font-semibold text-center w-20">Pseudo</th>
                      <th className="p-3 font-semibold text-center w-20">Texto</th>
                      <th className="p-3 font-semibold text-center w-24">Marcadores</th>
                      <th className="p-3 font-semibold text-center w-24">BF/NEE</th>
                      <th className="p-3 font-semibold w-40">Classificação</th>
                      <th className="p-3 font-semibold w-10 rounded-tr-lg"></th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {students.map((student) => {
                      const currentData = activeSimulado === 1 ? {
                        words: student.words,
                        pseudo: student.pseudo,
                        text: student.text,
                        letras: student.letras,
                        silabas: student.silabas
                      } : {
                        words: student.words2 || 0,
                        pseudo: student.pseudo2 || 0,
                        text: student.text2 || 0,
                        letras: student.letras2 || false,
                        silabas: student.silabas2 || false
                      };

                      const classification = getClass(currentData);
                      const fieldSuffix = activeSimulado === 1 ? '' : '2';

                      return (
                        <tr key={student.id} className="hover:bg-blue-50/30 transition-colors group">
                          <td className="p-2">
                            <StudentTimer studentName={student.name} />
                          </td>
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
                              className={`w-full text-center border border-gray-200 rounded px-1 py-1.5 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-sm ${currentData.letras || currentData.silabas ? 'bg-gray-100 text-gray-400 cursor-not-allowed' : ''}`}
                              value={currentData.words}
                              min={0}
                              disabled={currentData.letras || currentData.silabas}
                              onChange={(e) => updateStudent(student.id, `words${fieldSuffix}` as any, Number(e.target.value))}
                            />
                          </td>
                          <td className="p-2">
                            <input 
                              type="number" 
                              className={`w-full text-center border border-gray-200 rounded px-1 py-1.5 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-sm ${currentData.letras || currentData.silabas ? 'bg-gray-100 text-gray-400 cursor-not-allowed' : ''}`}
                              value={currentData.pseudo}
                              min={0}
                              disabled={currentData.letras || currentData.silabas}
                              onChange={(e) => updateStudent(student.id, `pseudo${fieldSuffix}` as any, Number(e.target.value))}
                            />
                          </td>
                          <td className="p-2">
                            <input 
                              type="number" 
                              className={`w-full text-center border border-gray-200 rounded px-1 py-1.5 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-sm ${currentData.letras || currentData.silabas ? 'bg-gray-100 text-gray-400 cursor-not-allowed' : ''}`}
                              value={currentData.text}
                              min={0}
                              disabled={currentData.letras || currentData.silabas}
                              onChange={(e) => updateStudent(student.id, `text${fieldSuffix}` as any, Number(e.target.value))}
                            />
                          </td>
                          <td className="p-2 text-center">
                            <div className="flex flex-col gap-1 items-start justify-center ml-2">
                              <label className="flex items-center gap-2 text-xs font-medium text-gray-600 cursor-pointer select-none">
                                <input 
                                  type="checkbox"
                                  className="rounded text-blue-600 focus:ring-blue-500 border-gray-300 scale-90"
                                  checked={currentData.letras}
                                  onChange={(e) => updateStudent(student.id, `letras${fieldSuffix}` as any, e.target.checked)}
                                />
                                Letras
                              </label>
                              <label className="flex items-center gap-2 text-xs font-medium text-gray-600 cursor-pointer select-none">
                                <input 
                                  type="checkbox"
                                  className="rounded text-blue-600 focus:ring-blue-500 border-gray-300 scale-90"
                                  checked={currentData.silabas}
                                  onChange={(e) => updateStudent(student.id, `silabas${fieldSuffix}` as any, e.target.checked)}
                                />
                                Sílabas
                              </label>
                            </div>
                          </td>
                          <td className="p-2 text-center">
                            <div className="flex flex-col gap-1 items-start justify-center ml-2">
                              <label className="flex items-center gap-2 text-xs font-medium text-gray-600 cursor-pointer select-none">
                                <input 
                                  type="checkbox"
                                  className="rounded text-blue-600 focus:ring-blue-500 border-gray-300 scale-90"
                                  checked={activeSimulado === 1 ? student.isBF : (student.isBF2 ?? student.isBF)}
                                  onChange={(e) => updateStudent(student.id, activeSimulado === 1 ? 'isBF' : 'isBF2', e.target.checked)}
                                />
                                BF
                              </label>
                              <label className="flex items-center gap-2 text-xs font-medium text-gray-600 cursor-pointer select-none">
                                <input 
                                  type="checkbox"
                                  className="rounded text-blue-600 focus:ring-blue-500 border-gray-300 scale-90"
                                  checked={activeSimulado === 1 ? student.isNEE : (student.isNEE2 ?? student.isNEE)}
                                  onChange={(e) => updateStudent(student.id, activeSimulado === 1 ? 'isNEE' : 'isNEE2', e.target.checked)}
                                />
                                NEE
                              </label>
                            </div>
                          </td>
                          <td className="p-2">
                            <div className="flex flex-col gap-1">
                              {activeSimulado === 2 ? (
                                (() => {
                                  const hasSim1Data = student.words > 0 || student.pseudo > 0 || student.text > 0 || student.letras || student.silabas;
                                  const hasSim2Data = (student.words2 || 0) > 0 || (student.pseudo2 || 0) > 0 || (student.text2 || 0) > 0 || student.letras2 || student.silabas2;
                                  const isInactive = student.status2 && student.status2 !== 'Ativo';

                                  if (hasSim2Data) {
                                    return (
                                      <>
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
                                      </>
                                    );
                                  } else if (hasSim1Data || isInactive) {
                                    return (
                                      <select 
                                        value={student.status2 || 'Ativo'}
                                        onChange={(e) => updateStudent(student.id, 'status2', e.target.value as any)}
                                        className={`text-[10px] font-bold border rounded px-1 py-1 outline-none bg-white focus:ring-2 focus:ring-blue-500 uppercase ${
                                          isInactive ? 'text-red-600 border-red-200 bg-red-50' : 'border-slate-200 text-slate-400'
                                        }`}
                                      >
                                        <option value="Ativo">Ativo</option>
                                        <option value="Transferido">Transferido</option>
                                        <option value="Remanejado">Remanejado</option>
                                        <option value="Licença">Licença</option>
                                        <option value="Outros">Outros</option>
                                      </select>
                                    );
                                  } else {
                                    return (
                                      <span className={`text-sm font-bold ${classification.color} block`}>
                                        {classification.label}
                                      </span>
                                    );
                                  }
                                })()
                              ) : (
                                <>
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
                                </>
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
                        <td colSpan={7} className="text-center py-8 text-gray-400">
                          Nenhum aluno cadastrado.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              ) : (
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 text-slate-600 text-[10px] uppercase tracking-widest border-b border-slate-200">
                      <th className="p-4 font-bold rounded-tl-lg w-48">Aluno</th>
                      <th className="p-4 font-bold text-center bg-blue-50/50">CAED Entrada</th>
                      <th className="p-4 font-bold text-center">Simulado 1</th>
                      <th className="p-4 font-bold text-center">Evolução A</th>
                      <th className="p-4 font-bold text-center">Simulado 2</th>
                      <th className="p-4 font-bold text-center">Evolução B</th>
                      <th className="p-4 font-bold text-center bg-blue-50/50 rounded-tr-lg">CAED Saída</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {students.map(student => {
                      const sim1Class = getClass({ words: student.words, pseudo: student.pseudo, text: student.text, letras: student.letras, silabas: student.silabas });
                      const sim2Class = getClass({ words: student.words2, pseudo: student.pseudo2, text: student.text2, letras: student.letras2, silabas: student.silabas2 });
                      
                      const evolA = getEvolutionStatus(student.caedEntradaLevel, student.caedEntradaPPM, sim1Class.label, student.words);
                      const evolB = getEvolutionStatus(sim1Class.label, student.words, sim2Class.label, student.words2);

                      const levels = ["Nível 1", "Nível 2", "Nível 3", "Nível 4", "Leitor Iniciante", "Leitor Fluente"];

                      return (
                        <tr key={student.id} className="hover:bg-slate-50 transition-colors group">
                          <td className="p-4">
                            <div className="font-bold text-slate-700">{student.name || "Sem Nome"}</div>
                          </td>
                          
                          {/* CAED Entrada */}
                          <td className="p-4 bg-blue-50/20">
                            <div className="flex flex-col gap-1.5">
                              <select
                                value={student.caedEntradaLevel || ''}
                                onChange={(e) => updateStudent(student.id, 'caedEntradaLevel', e.target.value)}
                                className="text-[10px] font-bold border border-slate-200 rounded px-2 py-1 outline-none bg-white focus:ring-2 focus:ring-blue-500"
                              >
                                <option value="">Nível...</option>
                                {levels.map(l => <option key={l} value={l}>{l}</option>)}
                              </select>
                            </div>
                          </td>

                          {/* Simulado 1 */}
                          <td className="p-4 text-center">
                            <div className="text-xs font-bold text-slate-700">{sim1Class.label}</div>
                            <div className="text-[10px] text-slate-400 font-medium">{student.words} PPM</div>
                          </td>

                          {/* Evolução A */}
                          <td className="p-4">
                            <div className={`text-[9px] font-bold px-2 py-1.5 rounded-md text-center uppercase shadow-sm ${evolA.bg} ${evolA.color}`}>
                              {evolA.label}
                            </div>
                          </td>

                          {/* Simulado 2 */}
                          <td className="p-4 text-center">
                            {student.status2 && student.status2 !== 'Ativo' ? (
                              <div className="text-[10px] font-black text-red-500 uppercase italic">{student.status2}</div>
                            ) : (
                              <>
                                <div className="text-xs font-bold text-slate-700">{sim2Class.label || "N/A"}</div>
                                <div className="text-[10px] text-slate-400 font-medium">{student.words2 || 0} PPM</div>
                              </>
                            )}
                          </td>

                          {/* Evolução B */}
                          <td className="p-4">
                            {student.status2 && student.status2 !== 'Ativo' ? (
                              <div className="text-[9px] font-bold px-2 py-1.5 rounded-md text-center uppercase shadow-sm bg-slate-100 text-slate-400 italic">
                                EXCLUÍDO
                              </div>
                            ) : (
                              <div className={`text-[9px] font-bold px-2 py-1.5 rounded-md text-center uppercase shadow-sm ${evolB.bg} ${evolB.color}`}>
                                {evolB.label}
                              </div>
                            )}
                          </td>

                          {/* CAED Saída */}
                          <td className="p-4 bg-blue-50/20">
                            <div className="flex flex-col gap-1.5">
                              <select
                                value={student.caedSaidaLevel || ''}
                                onChange={(e) => updateStudent(student.id, 'caedSaidaLevel', e.target.value)}
                                className="text-[10px] font-bold border border-slate-200 rounded px-2 py-1 outline-none bg-white focus:ring-2 focus:ring-blue-500"
                              >
                                <option value="">Nível...</option>
                                {levels.map(l => <option key={l} value={l}>{l}</option>)}
                              </select>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              )}
            </div>

            {/* Legenda Orientativa */}
            {activeTab === 'diario' && (
              <div className="mt-6 p-4 bg-blue-50 rounded-md border border-blue-100 italic text-xs text-blue-800 space-y-2">
                <p className="font-bold not-italic flex items-center gap-1 text-blue-900">
                  <span>📌</span> Orientações para Marcadores (Nível 2 e 3):
                </p>
                <p>
                  <span className="font-bold">*Letras:</span> Selecione esta opção apenas se o aluno realizar a leitura soletrando de até 5 palavras. Caso o desempenho seja superior, não selecione.
                </p>
                <p>
                  <span className="font-bold">*Sílabas:</span> Selecione esta opção caso o aluno realize a leitura silabada de mais de 5 palavras.
                </p>
              </div>
            )}
          </div>

          {/* Right: Chart (4 cols) */}
          <div className="lg:col-span-4 bg-white rounded-xl shadow-sm border border-gray-100 p-6 flex flex-col items-center">
            <h2 className="text-lg font-bold text-slate-800 mb-6 w-full text-center border-b border-gray-100 pb-4">
              {activeTab === 'diario' ? 'Distribuição de Níveis' : 'Distribuição de Evolução'}
            </h2>
            {activeTab === 'diario' ? (
              <LevelChart students={students} ifl={iflValue} moment={activeSimulado === 1 ? 'sim1' : 'sim2'} />
            ) : (
              <div className="w-full flex flex-col items-center">
                {evolutionStats?.noData ? (
                  <div className="h-64 w-full flex items-center justify-center text-center p-8 bg-slate-50 rounded-xl border border-dashed border-slate-200">
                    <p className="text-sm font-medium text-slate-400 italic">
                      {evolutionStats.message}
                    </p>
                  </div>
                ) : (
                  <EvolutionChart 
                    data={evolutionStats?.chartData || []} 
                    iflGrowth={evolutionStats?.iflGrowth} 
                  />
                )}

                {/* Filtros de Comparação */}
                <div className="w-full mt-4 mb-2 grid grid-cols-3 gap-1">
                  {[
                    { id: 'entrada_sim1', label: 'Entrada vs 1º Sim' },
                    { id: 'sim1_sim2', label: '1º Sim vs 2º Sim' },
                    { id: 'sim2_saida', label: '2º Sim vs Saída' },
                  ].map((filter) => (
                    <button
                      key={filter.id}
                      onClick={() => setComparisonMode(filter.id as any)}
                      className={`px-1 py-1.5 text-[8px] sm:text-[9px] font-bold rounded transition-all border text-center ${
                        comparisonMode === filter.id 
                          ? 'bg-blue-600 text-white border-blue-600 shadow-sm' 
                          : 'bg-white text-slate-500 border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      {filter.label}
                    </button>
                  ))}
                  <button
                    onClick={() => setComparisonMode('entrada_saida')}
                    className={`col-span-3 w-full py-1.5 text-[8px] sm:text-[9px] font-bold rounded transition-all border text-center ${
                      comparisonMode === 'entrada_saida' 
                        ? 'bg-blue-600 text-white border-blue-600 shadow-sm' 
                        : 'bg-white text-slate-500 border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    Entrada vs Saída
                  </button>
                </div>
                
                {/* Detalhamento Percentual (Cards) */}
                <div className="grid grid-cols-2 gap-2 w-full mt-4">
                  {evolutionStats?.noData ? (
                    [1,2,3,4,5].map(i => (
                      <div key={i} className="p-2 rounded-lg border border-slate-100 bg-slate-50/50 flex flex-col items-center justify-center opacity-50">
                        <div className="w-12 h-2 bg-slate-200 rounded mb-1"></div>
                        <div className="w-8 h-3 bg-slate-200 rounded"></div>
                      </div>
                    ))
                  ) : (
                    evolutionStats?.detailedPercentages.map((item) => {
                    let colorClass = "bg-slate-100 text-slate-600";
                    if (item.name === "Avanço Excepcional") colorClass = "bg-emerald-100 text-emerald-800 border-emerald-200";
                    if (item.name === "Avanço Expressivo") colorClass = "bg-green-100 text-green-800 border-green-200";
                    if (item.name === "Avanço Pontual") colorClass = "bg-blue-100 text-blue-800 border-blue-200";
                    if (item.name === "Manteve") colorClass = "bg-yellow-100 text-yellow-800 border-yellow-200";
                    if (item.name === "Requer Atenção") colorClass = "bg-red-100 text-red-800 border-red-200";

                    return (
                      <div key={item.name} className={`p-2 rounded-lg border flex flex-col items-center justify-center ${colorClass}`}>
                        <span className="text-[9px] font-bold uppercase text-center leading-tight mb-1">{item.name}</span>
                        <span className="text-sm font-black">{item.percentage}%</span>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          )}
        </div>
      </div>

        {/* Footer: Alerts (Based on Image Model) */}
        {activeTab === 'diario' && (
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
        )}
        </>
        )}

        {/* Footer */}
        <footer className="pt-8 mt-8 border-t border-gray-200">
          <div className="container mx-auto px-6 grid grid-cols-1 md:grid-cols-[1fr_auto_1fr] gap-6 items-center">
            <div className="hidden md:block"></div>
            <div className="text-center">
              <p className="text-xs tracking-wide text-slate-500 leading-relaxed mx-auto">
                <span className="font-bold text-slate-700 whitespace-nowrap">PIPA Voice AI: Tecnologia a serviço da equidade e da redução de desigualdades na alfabetização.</span>
                <span className="block mt-1 font-light text-slate-500">Desenvolvido por HENRIQUE MORAIS © 2026 - vPlus</span>
              </p>
            </div>
            <div className="flex items-center justify-center md:justify-end">
              <img alt="HCC Logo" className="h-10 w-auto opacity-90 hover:opacity-100 transition-opacity drop-shadow-[0_0_6px_rgba(59,130,246,0.3)]" src="data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTQwIiBoZWlnaHQ9IjUwIiB2aWV3Qm94PSIwIDAgMTQwIDUwIiB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciPjx0ZXh0IHg9IjUwJSIgeT0iNTQlIiBkb21pbmFudC1iYXNlbGluZT0ibWlkZGxlIiB0ZXh0LWFuY2hvcj0ibWlkZGxlIiBmb250LWZhbWlseT0ic2Fucy1zZXJpZiIgZm9udC13ZWlnaHQ9IjkwMCIgZm9udC1zaXplPSI0MCIgZmlsbD0iIzBmMTcyYSIgbGV0dGVyLXNwYWNpbmc9Ii0yIj5oY2M8L3RleHQ+PHJlY3QgeD0iNSIgeT0iMjYiIHdpZHRoPSIxMzAiIGhlaWdodD0iNCIgZmlsbD0iIzNiODJmNiIgb3BhY2l0eT0iMC44IiAvPjwvc3ZnPg==" />
            </div>
          </div>
        </footer>

      </div>

      {/* Class Modal */}
      {isClassModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md p-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-bold text-slate-800">Nova Turma</h3>
              <button 
                onClick={() => setIsClassModalOpen(false)}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <div className="space-y-4">
              <div>
                <label htmlFor="className" className="block text-sm font-medium text-gray-700 mb-1">
                  Nome da Turma
                </label>
                <input
                  id="className"
                  type="text"
                  value={newClassName}
                  onChange={(e) => setNewClassName(e.target.value)}
                  placeholder="Ex: 2º Ano A"
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  autoFocus
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      handleCreateClass();
                    }
                  }}
                />
              </div>
              
              <div className="flex justify-end gap-3 pt-2">
                <button
                  onClick={() => setIsClassModalOpen(false)}
                  className="px-4 py-2 text-sm font-medium text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  Cancelar
                </button>
                <button
                  onClick={handleCreateClass}
                  disabled={!newClassName.trim()}
                  className="px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 rounded-lg transition-colors"
                >
                  Criar Turma
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Stats Modal */}
      {isStatsModalOpen && stats && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-2xl overflow-hidden flex flex-col">
            <div className="flex justify-between items-center p-6 border-b border-slate-100 bg-slate-50/50">
              <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                <BarChart3 className="w-5 h-5 text-purple-600" />
                Estatísticas da Turma
              </h2>
              <button onClick={() => setIsStatsModalOpen(false)} className="text-slate-400 hover:text-slate-600 transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 flex flex-col gap-6">
              {/* Cards */}
              <div className="grid grid-cols-3 gap-4">
                <div className="bg-slate-50 p-4 rounded-lg border border-slate-100 flex flex-col justify-center items-center text-center">
                  <p className="text-sm text-slate-500 font-medium mb-1">Total de Alunos</p>
                  <p className="text-3xl font-bold text-slate-800">{stats.total}</p>
                </div>
                <div className="bg-emerald-50 p-4 rounded-lg border border-emerald-100 flex flex-col justify-center items-center text-center">
                  <p className="text-sm text-emerald-600 font-medium mb-1">Sucesso (Fluente/Iniciante)</p>
                  <p className="text-3xl font-bold text-emerald-700">{stats.successPct}%</p>
                </div>
                <div className="bg-red-50 p-4 rounded-lg border border-red-100 flex flex-col justify-center items-center text-center">
                  <p className="text-sm text-red-600 font-medium mb-1">Crítico (Nível 1 e 2)</p>
                  <p className="text-3xl font-bold text-red-700">{stats.criticalPct}%</p>
                </div>
              </div>

              {/* Progress Bar */}
              <div>
                <h3 className="text-sm font-semibold text-slate-700 mb-3">Distribuição de Níveis</h3>
                <div className="h-4 w-full bg-slate-100 rounded-full overflow-hidden flex">
                  <div style={{ width: `${(stats.levelCounts['Nível 1'] / stats.total) * 100}%` }} className="bg-red-500 transition-all duration-500" title={`Nível 1: ${stats.levelCounts['Nível 1']}`}></div>
                  <div style={{ width: `${(stats.levelCounts['Nível 2'] / stats.total) * 100}%` }} className="bg-orange-500 transition-all duration-500" title={`Nível 2: ${stats.levelCounts['Nível 2']}`}></div>
                  <div style={{ width: `${(stats.levelCounts['Nível 3'] / stats.total) * 100}%` }} className="bg-yellow-500 transition-all duration-500" title={`Nível 3: ${stats.levelCounts['Nível 3']}`}></div>
                  <div style={{ width: `${(stats.levelCounts['Nível 4'] / stats.total) * 100}%` }} className="bg-blue-400 transition-all duration-500" title={`Nível 4: ${stats.levelCounts['Nível 4']}`}></div>
                  <div style={{ width: `${(stats.levelCounts['Leitor Iniciante'] / stats.total) * 100}%` }} className="bg-emerald-400 transition-all duration-500" title={`Iniciante: ${stats.levelCounts['Leitor Iniciante']}`}></div>
                  <div style={{ width: `${(stats.levelCounts['Leitor Fluente'] / stats.total) * 100}%` }} className="bg-emerald-600 transition-all duration-500" title={`Fluente: ${stats.levelCounts['Leitor Fluente']}`}></div>
                </div>
                <div className="flex justify-between text-xs text-slate-500 mt-3 flex-wrap gap-2">
                  <span className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-red-500"></div> N1 ({stats.levelCounts['Nível 1']})</span>
                  <span className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-orange-500"></div> N2 ({stats.levelCounts['Nível 2']})</span>
                  <span className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-yellow-500"></div> N3 ({stats.levelCounts['Nível 3']})</span>
                  <span className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-blue-400"></div> N4 ({stats.levelCounts['Nível 4']})</span>
                  <span className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-emerald-400"></div> Iniciante ({stats.levelCounts['Leitor Iniciante']})</span>
                  <span className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-emerald-600"></div> Fluente ({stats.levelCounts['Leitor Fluente']})</span>
                </div>
              </div>

              {/* Diagnosis */}
              <div className="bg-purple-50 p-4 rounded-lg border border-purple-100">
                <h3 className="text-sm font-semibold text-purple-800 mb-1">Diagnóstico Sugerido</h3>
                <p className="text-purple-900 text-sm">{stats.diagnosis}</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}