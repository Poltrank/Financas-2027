import React, { useState, useEffect } from 'react';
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
  HelpCircle
} from 'lucide-react';
import { formatCurrency } from '../utils/dateUtils';
import { GoalType } from '../types';

export const SalaryGoalModal: React.FC = () => {
  const { 
    isSalaryGoalModalOpen, 
    setIsSalaryGoalModalOpen, 
    profile, 
    updateProfile,
    expenses,
    creditCards,
    calculation
  } = useFinancial();

  const [goalType, setGoalType] = useState<GoalType>(profile.goalType || 'liquida');
  const [goalValue, setGoalValue] = useState<number>(
    goalType === 'bruta' 
      ? (profile.monthlyGoalGross || 8500) 
      : (profile.monthlyGoalNet || 5000)
  );
  const [workDaysMonth, setWorkDaysMonth] = useState<number>(
    profile.workDaysPerMonth || Math.round((profile.workDaysPerWeek / 7) * 30) || 25
  );
  const [bankBalance, setBankBalance] = useState<number>(profile.currentBankBalance || 0);
  const [useBankBalance, setUseBankBalance] = useState<boolean>(profile.useBankBalanceInGoals !== false);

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
      setWorkDaysMonth(
        profile.workDaysPerMonth || Math.round((profile.workDaysPerWeek / 7) * 30) || 25
      );
      setBankBalance(profile.currentBankBalance || 0);
      setUseBankBalance(profile.useBankBalanceInGoals !== false);
    }
  }, [isSalaryGoalModalOpen, profile]);

  if (!isSalaryGoalModalOpen) return null;

  // Monthly fixed commitments sum
  const monthlyExpensesSum = expenses
    .filter((e) => e.frequency === 'mensal')
    .reduce((acc, curr) => acc + curr.amount, 0);

  const creditCardsSum = creditCards.reduce((acc, curr) => acc + curr.currentInvoice, 0);
  const annualSlice = calculation.totalAnnualProvisionsMonthly || 0;
  const totalMonthlyCommitments = monthlyExpensesSum + creditCardsSum + annualSlice;

  const validDays = Math.max(1, Math.min(31, Number(workDaysMonth) || 25));

  // Daily fixed costs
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
              <p className="text-[11px] text-slate-400 mt-1 italic">
                {goalType === 'liquida'
                  ? `* Para sobrar ${formatCurrency(calculatedNetMonthly)} limpo no mês em ${validDays} dias.`
                  : `* Com ${formatCurrency(calculatedGrossMonthly)} bruto, sobrará ${formatCurrency(calculatedNetMonthly)} limpo em ${validDays} dias.`}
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
