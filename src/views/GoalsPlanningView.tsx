import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import confetti from 'canvas-confetti';
import { useFinancial } from '../context/FinancialContext';
import { 
  Target, 
  Sparkles, 
  TrendingUp, 
  DollarSign, 
  Receipt, 
  CreditCard as CardIcon, 
  Wrench, 
  CheckCircle2, 
  Calendar,
  Layers,
  ArrowRight,
  Car,
  Sliders,
  Zap,
  Info,
  X,
  Lock,
  Unlock,
  Edit3,
  Landmark,
  Plus,
  RotateCcw,
  HelpCircle,
  Wallet,
  Clock
} from 'lucide-react';
import { 
  formatCurrency, 
  formatDateBR, 
  getTodayString, 
  getDaysUntilDate, 
  getDefaultGoalTargetDate, 
  calculateWorkDaysRemaining,
  getDaysInMonth
} from '../utils/dateUtils';
import { GoalType } from '../types';

export const GoalsPlanningView: React.FC = () => {
  const { 
    profile, 
    updateProfile, 
    calculation, 
    expenses, 
    creditCards, 
    dailyEarnings,
    setIsSalaryGoalModalOpen,
    simulatedDate
  } = useFinancial();

  const todayStr = simulatedDate || getTodayString();

  const [goalType, setGoalType] = useState<GoalType>(profile.goalType || 'liquida');
  const [desiredNet, setDesiredNet] = useState(profile.monthlyGoalNet || 5000);
  const [desiredGross, setDesiredGross] = useState(profile.monthlyGoalGross || 9500);
  const [targetDate, setTargetDate] = useState<string>(
    profile.salaryGoalTargetDate || getDefaultGoalTargetDate(todayStr)
  );
  const [workDays, setWorkDays] = useState(profile.workDaysPerWeek || 6);
  const [workDaysMonth, setWorkDaysMonth] = useState(profile.workDaysPerMonth || 25);
  const [isLocked, setIsLocked] = useState<boolean>(profile.routineLocked ?? true);
  const [savedSuccess, setSavedSuccess] = useState(false);

  // Manual Bank Balance state
  const [bankBalance, setBankBalance] = useState<number>(profile.currentBankBalance || 0);
  const [useBankBalance, setUseBankBalance] = useState<boolean>(profile.useBankBalanceInGoals !== false);
  const [bankBalanceSaved, setBankBalanceSaved] = useState(false);

  // Quick preset dates for target date picker
  const { presetEndCurrentMonth, presetIn30Days, presetDay10NextMonth, presetEndNextMonth } = useMemo(() => {
    const [currY, currM, currD] = todayStr.split('-').map(Number);
    
    // 1. End of current month
    const lastDayCurrent = getDaysInMonth(currY, currM - 1);
    const endCurrentMonth = `${currY}-${String(currM).padStart(2, '0')}-${String(lastDayCurrent).padStart(2, '0')}`;

    // 2. In 30 days
    const in30Date = new Date(currY, currM - 1, currD + 30, 12, 0, 0);
    const in30Str = `${in30Date.getFullYear()}-${String(in30Date.getMonth() + 1).padStart(2, '0')}-${String(in30Date.getDate()).padStart(2, '0')}`;

    // 3. Day 10 of next month
    const nextMonthY = currM === 12 ? currY + 1 : currY;
    const nextMonthM = currM === 12 ? 1 : currM + 1;
    const day10Next = `${nextMonthY}-${String(nextMonthM).padStart(2, '0')}-10`;

    // 4. End of next month
    const lastDayNext = getDaysInMonth(nextMonthY, nextMonthM - 1);
    const endNextMonth = `${nextMonthY}-${String(nextMonthM).padStart(2, '0')}-${String(lastDayNext).padStart(2, '0')}`;

    return {
      presetEndCurrentMonth: endCurrentMonth,
      presetIn30Days: in30Str,
      presetDay10NextMonth: day10Next,
      presetEndNextMonth: endNextMonth,
    };
  }, [todayStr]);

  // Sync state when profile updates from cloud/storage
  React.useEffect(() => {
    if (profile.monthlyGoalNet) setDesiredNet(profile.monthlyGoalNet);
    if (profile.monthlyGoalGross) setDesiredGross(profile.monthlyGoalGross);
    if (profile.goalType) setGoalType(profile.goalType);
    if (profile.salaryGoalTargetDate) setTargetDate(profile.salaryGoalTargetDate);
    if (profile.workDaysPerWeek) setWorkDays(profile.workDaysPerWeek);
    if (profile.workDaysPerMonth) setWorkDaysMonth(profile.workDaysPerMonth);
    if (profile.routineLocked !== undefined) setIsLocked(profile.routineLocked);
    if (profile.currentBankBalance !== undefined && profile.currentBankBalance !== null) {
      setBankBalance(profile.currentBankBalance);
    }
    if (profile.useBankBalanceInGoals !== undefined) {
      setUseBankBalance(profile.useBankBalanceInGoals);
    }
  }, [
    profile.monthlyGoalNet, 
    profile.monthlyGoalGross, 
    profile.goalType, 
    profile.salaryGoalTargetDate,
    profile.workDaysPerWeek, 
    profile.workDaysPerMonth, 
    profile.routineLocked,
    profile.currentBankBalance,
    profile.useBankBalanceInGoals
  ]);

  // Fixed monthly commitments sum
  const monthlyExpensesSum = expenses
    .filter((e) => e.frequency === 'mensal')
    .reduce((acc, curr) => acc + curr.amount, 0);

  // Credit card invoices sum
  const creditCardsSum = creditCards.reduce((acc, curr) => acc + curr.currentInvoice, 0);

  // Annual expenses monthly slice (IPVA, Licenc, etc.)
  const annualMonthlySlice = calculation.totalAnnualProvisionsMonthly || 0;

  // Total obligations per month
  const totalMonthlyCommitments = monthlyExpensesSum + creditCardsSum + annualMonthlySlice;

  // Calculate days until selected target date
  const daysUntilTarget = Math.max(1, getDaysUntilDate(targetDate, todayStr));
  const effectiveWorkDays = calculateWorkDaysRemaining(daysUntilTarget, workDays);

  // Simulator math in R$:
  let simulatedRequiredGross = 0;
  let simulatedEffectiveNet = 0;

  if (goalType === 'liquida') {
    // Required Gross = Desired Net (Bolso) + Monthly Commitments
    simulatedRequiredGross = desiredNet + totalMonthlyCommitments;
    simulatedEffectiveNet = desiredNet;
  } else {
    // User sets gross target
    simulatedRequiredGross = desiredGross;
    simulatedEffectiveNet = Math.max(0, desiredGross - totalMonthlyCommitments);
  }

  // Daily pace adjusted directly by the remaining working days until the chosen target date!
  const simulatedDailyGrossPace = Math.ceil(simulatedRequiredGross / Math.max(1, effectiveWorkDays));
  const simulatedDailyNetPace = Math.round(simulatedEffectiveNet / Math.max(1, effectiveWorkDays));

  // Current Month Actuals
  const totalEarnedThisMonthGross = dailyEarnings.reduce((acc, curr) => acc + curr.totalGross, 0);
  const totalEarnedThisMonthNet = dailyEarnings.reduce((acc, curr) => acc + curr.netProfit, 0);
  const monthlyProgressPercent = simulatedRequiredGross > 0
    ? Math.min(100, Math.round((totalEarnedThisMonthGross / simulatedRequiredGross) * 100))
    : 0;

  const handleSaveBankBalance = () => {
    updateProfile({
      currentBankBalance: Math.max(0, Number(bankBalance) || 0),
      useBankBalanceInGoals: useBankBalance,
    });
    setBankBalanceSaved(true);
    setTimeout(() => setBankBalanceSaved(false), 2500);
  };

  const handleSaveProfileGoal = () => {
    updateProfile({
      goalType,
      monthlyGoalNet: simulatedEffectiveNet,
      monthlyGoalGross: simulatedRequiredGross,
      salaryGoalTargetDate: targetDate,
      workDaysPerWeek: workDays,
      workDaysPerMonth: effectiveWorkDays,
      currentBankBalance: Math.max(0, Number(bankBalance) || 0),
      useBankBalanceInGoals: useBankBalance,
      routineLocked: true,
    });

    setIsLocked(true);

    try {
      confetti({
        particleCount: 50,
        spread: 60,
        origin: { y: 0.8 },
      });
    } catch {}

    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3500);
  };

  return (
    <div className="space-y-6 pb-20">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[#0E1629] border border-cyan-500/30 rounded-2xl p-4 sm:p-5 shadow-xl">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-xl bg-cyan-500/15 text-cyan-400 border border-cyan-500/30">
            <Target className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-lg sm:text-xl font-bold text-white tracking-tight">
              Planejamento & Simulador de Metas
            </h2>
            <p className="text-xs text-slate-400">
              Escolha entre Meta Líquida (salário no bolso) ou Meta Bruta (faturamento total nos apps).
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {isLocked ? (
            <button
              onClick={() => setIsLocked(false)}
              className="px-4 py-2.5 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/40 text-amber-300 font-bold text-xs sm:text-sm transition-all cursor-pointer flex items-center gap-1.5 shadow-sm"
            >
              <Edit3 className="w-4 h-4" />
              <span>Editar Parâmetros</span>
            </button>
          ) : (
            <button
              onClick={() => setIsLocked(true)}
              className="px-3.5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs sm:text-sm transition-all cursor-pointer flex items-center gap-1.5 border border-white/10"
            >
              <Lock className="w-4 h-4" />
              <span>Trancar</span>
            </button>
          )}

          <motion.button
            whileTap={{ scale: 0.96 }}
            onClick={handleSaveProfileGoal}
            className={`px-5 py-2.5 rounded-xl font-bold text-xs sm:text-sm transition-all shadow-md cursor-pointer flex items-center justify-center gap-2 ${
              savedSuccess
                ? 'bg-emerald-400 text-slate-950 shadow-emerald-500/40 ring-2 ring-emerald-300'
                : 'bg-[#00D1B2] hover:bg-[#00c4a7] text-slate-950 shadow-[#00D1B2]/20'
            }`}
          >
            {savedSuccess ? (
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className="flex items-center gap-1.5"
              >
                <CheckCircle2 className="w-4 h-4 stroke-[3]" />
                <span>Salvo e Trancado!</span>
              </motion.div>
            ) : (
              <>
                <CheckCircle2 className="w-4 h-4 stroke-[3]" />
                <span>Salvar e Trancar Metas</span>
              </>
            )}
          </motion.button>
        </div>
      </div>

      {/* Floating Save Toast Banner */}
      <AnimatePresence>
        {savedSuccess && (
          <motion.div
            initial={{ opacity: 0, y: 50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 30, scale: 0.95 }}
            transition={{ type: 'spring', stiffness: 350, damping: 25 }}
            className="fixed bottom-20 right-4 sm:right-8 z-50 max-w-md w-[calc(100%-2rem)] bg-[#0B1528] border-2 border-emerald-400/80 rounded-2xl p-4 shadow-2xl shadow-emerald-950/60 backdrop-blur-xl flex items-start gap-3.5"
          >
            <div className="p-2 rounded-xl bg-emerald-500/20 text-emerald-400 border border-emerald-400/40 flex-shrink-0 animate-pulse">
              <CheckCircle2 className="w-6 h-6 stroke-[2.5]" />
            </div>
            <div className="flex-1 min-w-0">
              <h4 className="text-sm font-bold text-white flex items-center gap-1.5">
                Meta Salva no Perfil!
                <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
              </h4>
              <p className="text-xs text-slate-300 mt-0.5 leading-relaxed">
                Sua meta mensal e o ritmo diário foram recalculados e sincronizados com sucesso.
              </p>
            </div>
            <button
              onClick={() => setSavedSuccess(false)}
              className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Progress of Current Month */}
      <div className="rounded-2xl bg-[#0E1629] border border-white/5 p-4 sm:p-5 space-y-3 shadow-xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <span className="text-xs font-semibold uppercase text-slate-400">Progresso do Mês Atual</span>
            <div className="text-2xl sm:text-3xl font-extrabold text-white font-mono-num mt-0.5">
              {formatCurrency(totalEarnedThisMonthGross)}
              <span className="text-xs sm:text-sm font-normal text-slate-400 ml-2">
                de {formatCurrency(simulatedRequiredGross)} esperado
              </span>
            </div>
          </div>

          <div className="text-left sm:text-right">
            <span className="text-xs text-slate-400 block">Lucro Líquido Acumulado</span>
            <span className="text-lg sm:text-xl font-extrabold text-[#00D1B2] font-mono-num">
              {formatCurrency(totalEarnedThisMonthNet)}
            </span>
          </div>
        </div>

        {/* Progress bar */}
        <div className="w-full bg-[#050B1A] rounded-full h-3.5 p-0.5 border border-white/5">
          <div
            className="h-full rounded-full bg-gradient-to-r from-cyan-500 to-[#00D1B2] transition-all duration-500"
            style={{ width: `${monthlyProgressPercent}%` }}
          />
        </div>

        <div className="flex items-center justify-between text-xs text-slate-400 pt-1">
          <span>{monthlyProgressPercent}% da meta bruta mensal atingida</span>
          <span>{dailyEarnings.length} dias trabalhados registrados</span>
        </div>
      </div>

      {/* Interactive Simulator Card */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Interactive Controls */}
        <div className={`lg:col-span-6 bg-[#0E1629] border rounded-2xl p-4 sm:p-5 space-y-5 shadow-xl transition-all ${
          isLocked ? 'border-white/5 opacity-95' : 'border-amber-500/30 ring-1 ring-amber-500/20'
        }`}>
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-cyan-400" />
              Ajustar Parâmetros da Rotina
            </h3>
            {isLocked ? (
              <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-slate-800 text-slate-300 border border-white/10 flex items-center gap-1.5">
                <Lock className="w-3 h-3 text-amber-400" />
                <span>Trancado</span>
              </span>
            ) : (
              <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30 flex items-center gap-1.5 animate-pulse">
                <Unlock className="w-3 h-3 text-amber-300" />
                <span>Editando</span>
              </span>
            )}
          </div>

          {/* Lock Notice Banner */}
          {isLocked && (
            <div className="p-3 rounded-xl bg-[#050B1A] border border-white/5 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Lock className="w-4 h-4 text-slate-400 shrink-0" />
                <p className="text-xs text-slate-400">
                  Parâmetros protegidos contra toques acidentais.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsLocked(false)}
                className="px-2.5 py-1 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 text-xs font-bold transition-all cursor-pointer flex items-center gap-1 shrink-0 border border-amber-500/30"
              >
                <Edit3 className="w-3 h-3" />
                <span>Destravar</span>
              </button>
            </div>
          )}

          {/* Goal Type Switcher */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-300">Tipo de Meta</label>
            <div className={`grid grid-cols-2 gap-2 bg-[#050B1A] p-1.5 rounded-xl border border-white/5 ${isLocked ? 'opacity-70 pointer-events-none' : ''}`}>
              <button
                type="button"
                disabled={isLocked}
                onClick={() => setGoalType('liquida')}
                className={`py-2 px-3 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  goalType === 'liquida'
                    ? 'bg-[#00D1B2] text-slate-950 shadow-md shadow-[#00D1B2]/20'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Meta Líquida (Livre)
              </button>
              <button
                type="button"
                disabled={isLocked}
                onClick={() => setGoalType('bruta')}
                className={`py-2 px-3 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  goalType === 'bruta'
                    ? 'bg-cyan-500 text-slate-950 shadow-md shadow-cyan-500/20'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Meta Bruta (Total)
              </button>
            </div>
          </div>

          {/* Sliders for Net / Gross Goal */}
          {goalType === 'liquida' ? (
            <div className={`space-y-2 ${isLocked ? 'opacity-75' : ''}`}>
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-slate-300">
                  Quanto você quer levar limpo para casa no mês?
                </label>
                <span className="text-base font-extrabold text-[#00D1B2] font-mono-num">
                  {formatCurrency(desiredNet)}
                </span>
              </div>
              <input
                type="range"
                min="2000"
                max="15000"
                step="250"
                disabled={isLocked}
                value={desiredNet}
                onChange={(e) => setDesiredNet(Number(e.target.value))}
                className={`w-full accent-[#00D1B2] ${isLocked ? 'cursor-not-allowed opacity-60' : 'cursor-pointer'}`}
              />
              <div className="flex justify-between text-[10px] text-slate-500">
                <span>R$ 2.000</span>
                <span>R$ 7.500</span>
                <span>R$ 15.000</span>
              </div>
            </div>
          ) : (
            <div className={`space-y-2 ${isLocked ? 'opacity-75' : ''}`}>
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-slate-300">
                  Quanto você quer faturar bruto no mês?
                </label>
                <span className="text-base font-extrabold text-cyan-400 font-mono-num">
                  {formatCurrency(desiredGross)}
                </span>
              </div>
              <input
                type="range"
                min="4000"
                max="25000"
                step="500"
                disabled={isLocked}
                value={desiredGross}
                onChange={(e) => setDesiredGross(Number(e.target.value))}
                className={`w-full accent-cyan-400 ${isLocked ? 'cursor-not-allowed opacity-60' : 'cursor-pointer'}`}
              />
              <div className="flex justify-between text-[10px] text-slate-500">
                <span>R$ 4.000</span>
                <span>R$ 14.500</span>
                <span>R$ 25.000</span>
              </div>
            </div>
          )}

          {/* Working Days Per Week */}
          <div className={`space-y-2 pt-2 border-t border-white/5 ${isLocked ? 'opacity-80' : ''}`}>
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-slate-300">
                Quantos dias por semana você pretende rodar?
              </label>
              <span className="text-sm font-bold text-cyan-300 font-mono-num">
                {workDays} dias/semana (~{effectiveWorkDays} dias de trabalho)
              </span>
            </div>
            <div className="grid grid-cols-4 gap-2">
              {[4, 5, 6, 7].map((d) => (
                <button
                  key={d}
                  type="button"
                  disabled={isLocked}
                  onClick={() => {
                    setWorkDays(d);
                    setWorkDaysMonth(Math.round((d / 7) * 30));
                  }}
                  className={`py-2 rounded-xl text-xs font-bold transition-all border ${
                    isLocked ? 'cursor-not-allowed' : 'cursor-pointer'
                  } ${
                    workDays === d
                      ? 'bg-cyan-500/20 border-cyan-500/40 text-cyan-300 shadow-sm shadow-cyan-500/20'
                      : 'bg-[#050B1A] border-white/5 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {d} Dias
                </button>
              ))}
            </div>
          </div>

          {/* Data do Mês / Prazo para Atingir a Meta */}
          <div className={`space-y-2.5 pt-3 border-t border-white/5 ${isLocked ? 'opacity-80' : ''}`}>
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-cyan-400" />
                Data Desejada / Prazo para o Salário:
              </label>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 font-mono-num">
                {daysUntilTarget} dias ({effectiveWorkDays} dias úteis)
              </span>
            </div>

            <p className="text-[11px] text-slate-400 leading-relaxed">
              💡 <strong>Entrou no fim do mês?</strong> Defina a data em que pretende ter esse valor em mãos. O simulador divide a meta pelos dias úteis reais até o prazo em vez de cobrar um mês inteiro em poucos dias.
            </p>

            <input
              type="date"
              disabled={isLocked}
              value={targetDate}
              onChange={(e) => setTargetDate(e.target.value)}
              className={`w-full bg-[#050B1A] border border-cyan-500/40 rounded-xl px-3 py-2 text-sm font-extrabold text-white font-mono-num focus:outline-none focus:border-cyan-400 ${
                isLocked ? 'cursor-not-allowed opacity-60' : 'cursor-pointer'
              }`}
            />

            {/* Quick date presets */}
            {!isLocked && (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 pt-0.5">
                <button
                  type="button"
                  onClick={() => setTargetDate(presetEndCurrentMonth)}
                  className={`px-2 py-1.5 rounded-lg text-[10px] font-bold border transition-all cursor-pointer ${
                    targetDate === presetEndCurrentMonth
                      ? 'bg-cyan-500 text-slate-950 border-cyan-400 shadow-sm'
                      : 'bg-[#050B1A] text-slate-400 border-white/5 hover:text-white'
                  }`}
                >
                  Fim deste mês
                </button>
                <button
                  type="button"
                  onClick={() => setTargetDate(presetIn30Days)}
                  className={`px-2 py-1.5 rounded-lg text-[10px] font-bold border transition-all cursor-pointer ${
                    targetDate === presetIn30Days
                      ? 'bg-cyan-500 text-slate-950 border-cyan-400 shadow-sm'
                      : 'bg-[#050B1A] text-slate-400 border-white/5 hover:text-white'
                  }`}
                >
                  Em 30 dias
                </button>
                <button
                  type="button"
                  onClick={() => setTargetDate(presetDay10NextMonth)}
                  className={`px-2 py-1.5 rounded-lg text-[10px] font-bold border transition-all cursor-pointer ${
                    targetDate === presetDay10NextMonth
                      ? 'bg-cyan-500 text-slate-950 border-cyan-400 shadow-sm'
                      : 'bg-[#050B1A] text-slate-400 border-white/5 hover:text-white'
                  }`}
                >
                  Dia 10 próx. mês
                </button>
                <button
                  type="button"
                  onClick={() => setTargetDate(presetEndNextMonth)}
                  className={`px-2 py-1.5 rounded-lg text-[10px] font-bold border transition-all cursor-pointer ${
                    targetDate === presetEndNextMonth
                      ? 'bg-cyan-500 text-slate-950 border-cyan-400 shadow-sm'
                      : 'bg-[#050B1A] text-slate-400 border-white/5 hover:text-white'
                  }`}
                >
                  Fim próx. mês
                </button>
              </div>
            )}
          </div>

          <div className="flex items-start gap-2 p-3 rounded-xl bg-[#050B1A] border border-white/5 text-xs text-slate-400">
            <Info className="w-4 h-4 text-cyan-400 flex-shrink-0 mt-0.5" />
            <span>
              <strong>Como funcionam os custos:</strong> Suas despesas fixas, parcelas, seguros e provisões anuais são rateadas pelos dias trabalhados para definir a meta exata de faturamento diário. Gastos com combustível são lançados diretamente pelo botão <strong>(+ Ganho)</strong> conforme o consumo real do dia.
            </span>
          </div>
        </div>

        {/* Right: Real Breakdown & Calculated Daily Pace */}
        <div className="lg:col-span-6 bg-[#0E1629] border border-cyan-500/30 rounded-2xl p-4 sm:p-5 flex flex-col justify-between space-y-5 shadow-xl">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-cyan-400 flex items-center justify-between">
              <span>Resultado do Planejamento</span>
              <span className="text-[10px] text-slate-400 font-normal">Prazo: {formatDateBR(targetDate)}</span>
            </span>
            <div className="mt-1 flex items-baseline justify-between">
              <div>
                <span className="text-xs text-slate-400 block">Faturamento Bruto Necessário</span>
                <div className="text-3xl sm:text-4xl font-extrabold text-white font-mono-num">
                  {formatCurrency(simulatedRequiredGross)}
                </div>
              </div>

              <div className="text-right">
                <span className="text-xs text-slate-400 block">Líquido Sobrando (Bolso)</span>
                <div className="text-2xl sm:text-3xl font-extrabold text-[#00D1B2] font-mono-num">
                  {formatCurrency(simulatedEffectiveNet)}
                </div>
              </div>
            </div>

            {/* Daily target hero */}
            <div className="mt-4 p-4 rounded-xl bg-gradient-to-r from-[#00D1B2]/15 to-cyan-950/30 border border-[#00D1B2]/30 flex items-center justify-between">
              <div>
                <span className="text-xs font-bold text-[#00D1B2] uppercase tracking-wider">
                  Meta Diária Recomendada (Bruto)
                </span>
                <div className="text-2xl sm:text-3xl font-extrabold text-white font-mono-num mt-0.5">
                  {formatCurrency(simulatedDailyGrossPace)}
                  <span className="text-xs font-normal text-slate-400">/dia</span>
                </div>
              </div>
              <div className="text-right">
                <span className="text-[10px] text-slate-400 uppercase block font-semibold">Líquido Diário</span>
                <span className="text-sm sm:text-base font-bold text-[#00D1B2] font-mono-num">
                  {formatCurrency(simulatedDailyNetPace)}/dia
                </span>
                <span className="text-[10px] text-cyan-300 block font-mono-num mt-0.5">
                  em {effectiveWorkDays} dias de trabalho
                </span>
              </div>
            </div>

            {/* Itemized math breakdown */}
            <div className="mt-4 space-y-2 text-xs">
              <div className="flex items-center justify-between py-1.5 border-b border-white/5 text-slate-300">
                <span className="flex items-center gap-2">
                  <span className="text-[#00D1B2] font-bold">1.</span>
                  Salário Líquido (Livre no Bolso):
                </span>
                <span className="font-bold text-[#00D1B2] font-mono-num">{formatCurrency(simulatedEffectiveNet)}</span>
              </div>

              <div className="flex items-center justify-between py-1.5 border-b border-white/5 text-slate-300">
                <span className="flex items-center gap-2">
                  <span className="text-purple-400 font-bold">2.</span>
                  Faturas de Cartões:
                </span>
                <span className="font-bold text-white font-mono-num">{formatCurrency(creditCardsSum)}</span>
              </div>

              <div className="flex items-center justify-between py-1.5 border-b border-white/5 text-slate-300">
                <span className="flex items-center gap-2">
                  <span className="text-[#FF3860] font-bold">3.</span>
                  Despesas Mensais (Seguro, Financiamento, Internet):
                </span>
                <span className="font-bold text-white font-mono-num">{formatCurrency(monthlyExpensesSum)}</span>
              </div>

              <div className="flex items-center justify-between py-1.5 border-b border-white/5 text-slate-300">
                <span className="flex items-center gap-2">
                  <span className="text-cyan-400 font-bold">4.</span>
                  Provisões (Revisão, Pneus, IPVA):
                </span>
                <span className="font-bold text-white font-mono-num">{formatCurrency(annualMonthlySlice)}</span>
              </div>
            </div>
          </div>

          <div className="p-3 bg-[#050B1A] border border-white/5 rounded-xl text-xs text-slate-300 leading-relaxed">
            💡 <strong>Resumo Simples:</strong> Faturando <strong>{formatCurrency(simulatedDailyGrossPace)}/dia</strong> nos próximos <strong>{effectiveWorkDays} dias de trabalho</strong> até <strong>{formatDateBR(targetDate)}</strong>, você quita todas as despesas e sobram <strong>{formatCurrency(simulatedEffectiveNet)} limpos no seu bolso</strong>.
          </div>
        </div>
      </div>

      {/* 💰 DEDICATED CARD: SALDO EM CONTA BANCÁRIA / RESERVA DISPONÍVEL (100% MANUAL) */}
      <div className="bg-[#0E1629] border border-white/10 rounded-2xl p-4 sm:p-5 shadow-xl space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-white/5">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
              <Landmark className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-sm sm:text-base font-extrabold text-white tracking-tight">
                  Saldo em Conta Bancária / Dinheiro Disponível
                </h3>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 uppercase">
                  100% Manual
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                Informe quanto dinheiro você tem em conta para ajudar a amortizar as contas mais próximas.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 self-start sm:self-auto">
            <button
              onClick={handleSaveBankBalance}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                bankBalanceSaved
                  ? 'bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/30'
                  : 'bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-500/40'
              }`}
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>{bankBalanceSaved ? 'Saldo Salvo!' : 'Salvar Saldo'}</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
          {/* Direct Input */}
          <div className="md:col-span-6 space-y-2">
            <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider">
              Quanto você tem na conta hoje? (R$)
            </label>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-emerald-400 font-black text-sm">
                R$
              </span>
              <input
                type="number"
                min="0"
                step="10"
                value={bankBalance === 0 ? '' : bankBalance}
                onChange={(e) => setBankBalance(Math.max(0, parseFloat(e.target.value) || 0))}
                placeholder="0,00"
                className="w-full bg-[#050B1A] border border-white/10 rounded-xl pl-10 pr-4 py-2.5 text-lg font-extrabold text-white font-mono-num focus:outline-none focus:border-emerald-400"
              />
            </div>

            {/* Quick Preset Buttons */}
            <div className="flex items-center gap-1.5 flex-wrap pt-1">
              {[
                { label: '+ R$ 50', val: 50 },
                { label: '+ R$ 100', val: 100 },
                { label: '+ R$ 200', val: 200 },
                { label: '+ R$ 500', val: 500 },
                { label: '+ R$ 1.000', val: 1000 },
              ].map((chip) => (
                <button
                  key={chip.val}
                  type="button"
                  onClick={() => setBankBalance((prev) => (Number(prev) || 0) + chip.val)}
                  className="px-2.5 py-1 rounded-lg bg-[#050B1A] hover:bg-slate-800 text-slate-300 hover:text-white border border-white/5 text-[11px] font-bold transition-all cursor-pointer flex items-center gap-1"
                >
                  <Plus className="w-3 h-3 text-emerald-400" />
                  <span>{chip.label}</span>
                </button>
              ))}
              <button
                type="button"
                onClick={() => setBankBalance(0)}
                className="px-2.5 py-1 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-300 border border-red-500/20 text-[11px] font-bold transition-all cursor-pointer flex items-center gap-1 ml-auto"
                title="Zerar saldo bancário"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Zerar</span>
              </button>
            </div>
          </div>

          {/* Toggle Option & Explanation */}
          <div className="md:col-span-6 bg-[#050B1A] border border-white/5 rounded-xl p-3.5 space-y-2.5">
            <label className="flex items-center gap-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={useBankBalance}
                onChange={(e) => setUseBankBalance(e.target.checked)}
                className="w-4 h-4 rounded border-white/20 bg-slate-800 text-emerald-400 focus:ring-0 cursor-pointer accent-emerald-400"
              />
              <span className="text-xs font-bold text-slate-200">
                Usar este saldo para amortizar as contas e aliviar as metas diárias
              </span>
            </label>

            <p className="text-[11px] text-slate-400 leading-relaxed">
              {useBankBalance && bankBalance > 0 ? (
                <span className="text-emerald-300">
                  ✨ Com <strong>{formatCurrency(bankBalance)}</strong> em conta, o motor financeiro deduz esse valor do gargalo das próximas contas, exigindo menos faturamento imediato para manter tudo em dia.
                </span>
              ) : (
                <span>
                  O saldo está desativado ou zerado. Suas metas diárias exigirão 100% de faturamento na rua.
                </span>
              )}
            </p>

            <div className="pt-1 border-t border-white/5 flex items-start gap-1.5 text-[10px] text-slate-400">
              <HelpCircle className="w-3.5 h-3.5 text-cyan-400 shrink-0 mt-0.5" />
              <span>
                <strong>Regra estrita:</strong> Quem mexe no saldo é unicamente você. O sistema não altera esse valor com base nos ganhos de corridas ou gastos diários.
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
