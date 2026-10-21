import React, { useState, useEffect, useMemo } from 'react';
import { useFinancial } from '../context/FinancialContext';
import { 
  Target, 
  X, 
  Sparkles, 
  Calculator, 
  Check, 
  DollarSign, 
  Calendar, 
  TrendingUp,
  ArrowRight,
  Landmark,
  HelpCircle,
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

export const SalaryGoalModal: React.FC = () => {
  const { 
    isSalaryGoalModalOpen, 
    setIsSalaryGoalModalOpen, 
    profile, 
    updateProfile,
    expenses,
    creditCards,
    calculation,
    simulatedDate
  } = useFinancial();

  const todayStr = simulatedDate || getTodayString();

  const [goalType, setGoalType] = useState<GoalType>(profile.goalType || 'liquida');
  const [goalValue, setGoalValue] = useState<number>(
    goalType === 'bruta' 
      ? (profile.monthlyGoalGross || 8500) 
      : (profile.monthlyGoalNet || 5000)
  );
  const [targetDate, setTargetDate] = useState<string>(
    profile.salaryGoalTargetDate || getDefaultGoalTargetDate(todayStr)
  );
  const [workDaysMonth, setWorkDaysMonth] = useState<number>(
    profile.workDaysPerMonth || Math.round((profile.workDaysPerWeek / 7) * 30) || 25
  );
  const [bankBalance, setBankBalance] = useState<number>(profile.currentBankBalance || 0);
  const [useBankBalance, setUseBankBalance] = useState<boolean>(profile.useBankBalanceInGoals !== false);

  // Compute preset dates for quick selection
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

  // Sync state whenever modal opens or profile updates
  useEffect(() => {
    if (isSalaryGoalModalOpen) {
      const currentGoalType = profile.goalType || 'liquida';
      setGoalType(currentGoalType);
      setGoalValue(
        currentGoalType === 'bruta' 
          ? (profile.monthlyGoalGross || 8500) 
          : (profile.monthlyGoalNet || 5000)
      );
      setTargetDate(profile.salaryGoalTargetDate || getDefaultGoalTargetDate(todayStr));
      setWorkDaysMonth(
        profile.workDaysPerMonth || Math.round((profile.workDaysPerWeek / 7) * 30) || 25
      );
      setBankBalance(profile.currentBankBalance || 0);
      setUseBankBalance(profile.useBankBalanceInGoals !== false);
    }
  }, [isSalaryGoalModalOpen, profile, todayStr]);

  if (!isSalaryGoalModalOpen) return null;

  // Monthly fixed commitments sum
  const monthlyExpensesSum = expenses
    .filter((e) => e.frequency === 'mensal')
    .reduce((acc, curr) => acc + curr.amount, 0);

  const creditCardsSum = creditCards.reduce((acc, curr) => acc + curr.currentInvoice, 0);
  const annualSlice = calculation.totalAnnualProvisionsMonthly || 0;
  const totalMonthlyCommitments = monthlyExpensesSum + creditCardsSum + annualSlice;

  // Calculate days remaining and effective working days to target date
  const daysUntilTarget = Math.max(1, getDaysUntilDate(targetDate, todayStr));
  const effectiveWorkDays = calculateWorkDaysRemaining(daysUntilTarget, profile.workDaysPerWeek || 6);

  // Daily fixed costs & targets based on effective work days until target date
  const validDays = Math.max(1, effectiveWorkDays);
  const dailyFixedCost = totalMonthlyCommitments / validDays;

  let calculatedNetDaily = 0;
  let calculatedGrossDaily = 0;
  let calculatedNetMonthly = 0;
  let calculatedGrossMonthly = 0;

  if (goalType === 'liquida') {
    calculatedNetMonthly = Number(goalValue) || 0;
    calculatedGrossMonthly = calculatedNetMonthly + totalMonthlyCommitments;
    calculatedNetDaily = calculatedNetMonthly / validDays;
    calculatedGrossDaily = dailyFixedCost + calculatedNetDaily;
  } else {
    // Gross Goal
    calculatedGrossMonthly = Number(goalValue) || 0;
    calculatedNetMonthly = Math.max(0, calculatedGrossMonthly - totalMonthlyCommitments);
    calculatedGrossDaily = calculatedGrossMonthly / validDays;
    calculatedNetDaily = calculatedNetMonthly / validDays;
  }

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();

    const newNet = goalType === 'liquida' ? calculatedNetMonthly : calculatedNetMonthly;
    const newGross = goalType === 'bruta' ? calculatedGrossMonthly : calculatedGrossMonthly;

    updateProfile({
      goalType,
      monthlyGoalNet: Math.round(newNet),
      monthlyGoalGross: Math.round(newGross),
      salaryGoalTargetDate: targetDate,
      workDaysPerMonth: validDays,
      workDaysPerWeek: Math.min(7, Math.max(1, Math.round((validDays / 30) * 7))),
      currentBankBalance: Math.max(0, Number(bankBalance) || 0),
      useBankBalanceInGoals: useBankBalance,
    });

    setIsSalaryGoalModalOpen(false);
  };

  const handleSwitchType = (type: GoalType) => {
    setGoalType(type);
    if (type === 'liquida') {
      setGoalValue(calculatedNetMonthly > 0 ? Math.round(calculatedNetMonthly) : 5000);
    } else {
      setGoalValue(calculatedGrossMonthly > 0 ? Math.round(calculatedGrossMonthly) : 8500);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-md animate-in fade-in select-none">
      <div className="bg-[#0E1629] border border-white/10 rounded-2xl max-w-md w-full p-5 sm:p-6 shadow-2xl shadow-black/80 space-y-5 text-slate-100 relative max-h-[95vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between pb-1 border-b border-white/5">
          <div className="flex items-center gap-2">
            <h2 className="text-lg sm:text-xl font-black text-white tracking-tight uppercase">
              Minha Meta de Salário
            </h2>
          </div>
          <button
            onClick={() => setIsSalaryGoalModalOpen(false)}
            className="p-1.5 rounded-full bg-[#050B1A] hover:bg-slate-800 text-slate-400 hover:text-white transition-colors cursor-pointer"
            title="Fechar"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Info Banner */}
        <div className="bg-[#050B1A] border border-[#00D1B2]/20 rounded-xl p-3.5 flex items-start gap-3">
          <div className="p-2 rounded-lg bg-[#00D1B2]/10 text-[#00D1B2] flex-shrink-0 mt-0.5">
            <Target className="w-4 h-4" />
          </div>
          <div className="space-y-1">
            <span className="text-xs font-bold text-[#00D1B2] block">
              Planejamento Diário
            </span>
            <p className="text-[11px] text-slate-300 leading-relaxed">
              {goalType === 'liquida'
                ? 'Defina quanto você quer ganhar livre no final do mês. O sistema calculará o bruto necessário considerando seus custos fixos.'
                : 'Defina quanto você quer faturar no total (bruto) no mês. O sistema calculará o líquido que sobrará após pagar todos os custos.'}
            </p>
          </div>
        </div>

        {/* Goal Type Selector: Meta Líquida vs Meta Bruta */}
        <div className="space-y-1.5">
          <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider">
            Tipo de Meta
          </label>
          <div className="grid grid-cols-2 gap-2 bg-[#050B1A] p-1 rounded-xl border border-white/10">
            <button
              type="button"
              onClick={() => handleSwitchType('liquida')}
              className={`py-2 px-3 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                goalType === 'liquida'
                  ? 'bg-[#00D1B2] text-slate-950 shadow-md shadow-[#00D1B2]/20'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <span>Meta Líquida (Livre)</span>
            </button>

            <button
              type="button"
              onClick={() => handleSwitchType('bruta')}
              className={`py-2 px-3 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                goalType === 'bruta'
                  ? 'bg-cyan-500 text-slate-950 shadow-md shadow-cyan-500/20'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <span>Meta Bruta (Total)</span>
            </button>
          </div>
        </div>

        <form onSubmit={handleSave} className="space-y-4">
          {/* Inputs Row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {/* Target Value Input */}
            <div className="space-y-1.5">
              <label className="block text-[11px] font-bold text-slate-300 uppercase tracking-wider truncate">
                {goalType === 'liquida' ? 'Salário Líquido Desejado' : 'Faturamento Bruto Desejado'}
              </label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400">
                  R$
                </span>
                <input
                  type="number"
                  inputMode="numeric"
                  required
                  min="0"
                  step="50"
                  value={goalValue || ''}
                  onChange={(e) => setGoalValue(parseFloat(e.target.value) || 0)}
                  placeholder="0"
                  className="w-full bg-[#050B1A] border border-white/10 rounded-xl pl-9 pr-3 py-2.5 text-sm sm:text-base font-extrabold text-white font-mono-num focus:outline-none focus:border-[#00D1B2]"
                />
              </div>
            </div>

            {/* Work Days Input */}
            <div className="space-y-1.5">
              <label className="block text-[11px] font-bold text-slate-300 uppercase tracking-wider truncate">
                Dias de Trabalho / Mês
              </label>
              <div className="relative">
                <input
                  type="number"
                  inputMode="numeric"
                  required
                  min="1"
                  max="31"
                  value={workDaysMonth || ''}
                  onChange={(e) => setWorkDaysMonth(parseInt(e.target.value, 10) || 25)}
                  placeholder="25"
                  className="w-full bg-[#050B1A] border border-white/10 rounded-xl px-3.5 py-2.5 text-sm sm:text-base font-extrabold text-white font-mono-num focus:outline-none focus:border-[#00D1B2] text-center"
                />
              </div>
            </div>
          </div>

          {/* NOVO: Data do Mês / Prazo para Atingir a Meta */}
          <div className="bg-[#050B1A] border border-cyan-500/30 rounded-xl p-3.5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-cyan-300 uppercase tracking-wider flex items-center gap-1.5">
                <Calendar className="w-4 h-4 text-cyan-400" />
                Data Desejada / Prazo da Meta
              </span>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
                {daysUntilTarget} dias restantes
              </span>
            </div>

            <p className="text-[11px] text-slate-300 leading-relaxed">
              💡 <strong>Entrou no fim do mês?</strong> Defina até que data pretende juntar esse salário. O aplicativo calcula a meta diária dividindo exatamente pelos <strong>{validDays} dias de trabalho restantes</strong> até a data escolhida.
            </p>

            {/* Date Input with Calendar Icon */}
            <div className="relative">
              <input
                type="date"
                required
                value={targetDate}
                onChange={(e) => setTargetDate(e.target.value)}
                className="w-full bg-[#0E1629] border border-cyan-500/40 rounded-xl px-3 py-2.5 text-sm font-extrabold text-white font-mono-num focus:outline-none focus:border-cyan-400 cursor-pointer"
              />
            </div>

            {/* Quick date presets */}
            <div className="space-y-1">
              <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">
                Atalhos rápidos de prazo:
              </span>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                <button
                  type="button"
                  onClick={() => setTargetDate(presetEndCurrentMonth)}
                  className={`px-2 py-1.5 rounded-lg text-[10px] font-bold border transition-all cursor-pointer ${
                    targetDate === presetEndCurrentMonth
                      ? 'bg-cyan-500 text-slate-950 border-cyan-400 shadow-sm'
                      : 'bg-[#0E1629] text-slate-400 border-white/5 hover:text-white'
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
                      : 'bg-[#0E1629] text-slate-400 border-white/5 hover:text-white'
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
                      : 'bg-[#0E1629] text-slate-400 border-white/5 hover:text-white'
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
                      : 'bg-[#0E1629] text-slate-400 border-white/5 hover:text-white'
                  }`}
                >
                  Fim próx. mês
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between text-[11px] bg-[#0E1629] px-3 py-2 rounded-lg border border-white/5 text-slate-300">
              <span className="flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-cyan-400" />
                Prazo: <strong>{formatDateBR(targetDate)}</strong>
              </span>
              <span className="text-[#00D1B2] font-bold font-mono-num">
                ~{validDays} dias de trabalho úteis
              </span>
            </div>
          </div>

          {/* Saldo em Conta Bancária (Opcional & 100% Manual) */}
          <div className="bg-[#050B1A] border border-white/10 rounded-xl p-3.5 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                <Landmark className="w-3.5 h-3.5 text-emerald-400" />
                Saldo em Conta Bancária (Opcional)
              </span>
              <span className="text-[9px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                100% Manual
              </span>
            </div>

            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-emerald-400 font-extrabold text-xs">
                R$
              </span>
              <input
                type="number"
                min="0"
                step="10"
                value={bankBalance === 0 ? '' : bankBalance}
                onChange={(e) => setBankBalance(Math.max(0, parseFloat(e.target.value) || 0))}
                placeholder="0,00"
                className="w-full bg-[#0E1629] border border-white/10 rounded-xl pl-8 pr-3 py-2 text-sm font-extrabold text-white font-mono-num focus:outline-none focus:border-emerald-400"
              />
            </div>

            <label className="flex items-center gap-2 cursor-pointer pt-0.5">
              <input
                type="checkbox"
                checked={useBankBalance}
                onChange={(e) => setUseBankBalance(e.target.checked)}
                className="w-3.5 h-3.5 rounded border-white/20 bg-slate-800 text-emerald-400 focus:ring-0 cursor-pointer accent-emerald-400"
              />
              <span className="text-[11px] text-slate-300">
                Usar saldo para aliviar o gargalo das próximas contas
              </span>
            </label>
          </div>

          {/* CÁLCULO DE META Box */}
          <div className="bg-[#050B1A] border border-white/10 rounded-xl p-4 space-y-3.5 shadow-inner">
            <div className="flex items-center gap-1.5 text-xs font-bold text-slate-300 uppercase tracking-wider">
              <Calculator className="w-3.5 h-3.5 text-[#00D1B2]" />
              <span>Cálculo de Meta</span>
            </div>

            {/* Grid stats */}
            <div className="grid grid-cols-2 gap-3 pt-1">
              <div>
                <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">
                  Custo Fixo Diário
                </span>
                <div className="text-base sm:text-lg font-black text-white font-mono-num italic mt-0.5">
                  {formatCurrency(dailyFixedCost)}
                </div>
              </div>

              <div>
                <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">
                  Líquido Diário
                </span>
                <div className="text-base sm:text-lg font-black text-[#00D1B2] font-mono-num italic mt-0.5">
                  {formatCurrency(calculatedNetDaily)}
                </div>
              </div>
            </div>

            {/* Hero Daily Target */}
            <div className="pt-2 border-t border-white/5">
              <span className="text-[11px] uppercase font-extrabold text-slate-400 block tracking-wider">
                Meta Diária (Bruto)
              </span>
              <div className="text-2xl sm:text-3xl font-black text-white font-mono-num italic mt-0.5 tracking-tight">
                {formatCurrency(calculatedGrossDaily)}
              </div>
              <p className="text-[11px] text-slate-300 mt-1.5 leading-relaxed">
                {goalType === 'liquida'
                  ? `* Meta calculada para sobrar ${formatCurrency(calculatedNetMonthly)} limpo no bolso até ${formatDateBR(targetDate)} em ${validDays} dias de trabalho.`
                  : `* Faturando ${formatCurrency(calculatedGrossMonthly)} bruto até ${formatDateBR(targetDate)}, sobrarão ${formatCurrency(calculatedNetMonthly)} limpos em ${validDays} dias de trabalho.`}
              </p>
            </div>
          </div>

          {/* Action Button */}
          <button
            type="submit"
            className="w-full py-3.5 px-4 rounded-xl bg-[#00D1B2] hover:bg-[#00c4a7] active:scale-[0.98] text-slate-950 font-black text-sm sm:text-base shadow-lg shadow-[#00D1B2]/20 flex items-center justify-center gap-2 transition-all cursor-pointer mt-2"
          >
            <Check className="w-5 h-5 stroke-[3]" />
            <span>Salvar Meta</span>
          </button>
        </form>
      </div>
    </div>
  );
};
