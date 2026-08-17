import React, { useState } from 'react';
import { useFinancial } from '../context/FinancialContext';
import { 
  Sparkles, 
  HelpCircle, 
  PlusCircle, 
  CheckCircle2, 
  TrendingUp, 
  Fuel, 
  Wallet,
  ArrowRight,
  ShieldCheck,
  Zap,
  Flame,
  Target,
  Car
} from 'lucide-react';
import { formatCurrency } from '../utils/dateUtils';

export const TodayGoalCard: React.FC = () => {
  const { 
    calculation, 
    setIsCalculationModalOpen, 
    setIsAddEarningModalOpen,
    setIsSalaryGoalModalOpen,
    setIsVehicleModalOpen,
    profile
  } = useFinancial();

  const [selectedTier, setSelectedTier] = useState<'recommended' | 'minimum' | 'ideal' | 'extra'>('recommended');

  const getTierGoal = () => {
    switch (selectedTier) {
      case 'minimum':
        return {
          amount: calculation.todayMinimum,
          label: 'Meta Mínima',
          tag: 'Apenas Obrigações',
          desc: 'Valor estritamente necessário para pagar as próximas contas sem atrasar nada.',
          color: 'text-amber-300',
        };
      case 'recommended':
        return {
          amount: calculation.todayRecommended,
          label: 'Meta Recomendada',
          tag: 'Equilibrada & Inteligente',
          desc: 'Cobre o gargalo de vencimentos + provisão do carro + avanço da renda pessoal.',
          color: 'text-[#00D1B2]',
        };
      case 'ideal':
        return {
          amount: calculation.todayIdeal,
          label: 'Meta Ideal',
          tag: 'Contas + Lucro Desejado',
          desc: 'Garante todas as despesas + reserva de manutenção + sua meta líquida integral.',
          color: 'text-cyan-400',
        };
      case 'extra':
        return {
          amount: calculation.todayExtra,
          label: 'Meta Extra',
          tag: 'Aceleração & Patrimônio',
          desc: 'Ritmo forte para turbinar sua reserva de emergência e investimentos.',
          color: 'text-purple-400',
        };
    }
  };

  const activeGoal = getTierGoal();
  const currentGross = calculation.earnedTodayGross;
  const remaining = Math.max(0, activeGoal.amount - currentGross);
  const progressPercent = activeGoal.amount > 0 
    ? Math.min(100, Math.round((currentGross / activeGoal.amount) * 100))
    : 100;
  const isGoalReached = currentGross >= activeGoal.amount && activeGoal.amount > 0;

  return (
    <div className="relative overflow-hidden rounded-2xl bg-gradient-to-b from-[#0E1629] to-[#16213E] border border-white/5 p-4 sm:p-5 shadow-2xl shadow-slate-950/60">
      {/* Decorative subtle ambient lights */}
      <div className="absolute -top-24 -right-24 w-64 h-64 bg-[#00D1B2]/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-24 -left-24 w-64 h-64 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />

      {/* Top Bar: Selector of goal tiers */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3.5 border-b border-white/5">
        <div>
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center justify-center p-1 rounded-md bg-[#00D1B2]/15 text-[#00D1B2]">
              <Sparkles className="w-3.5 h-3.5" />
            </span>
            <h2 className="text-xs sm:text-sm font-bold uppercase tracking-wider text-slate-300">
              Planejamento Diário Inteligente
            </h2>
          </div>
          <p className="text-[12px] text-slate-400 mt-0.5">
            Calculado com base na data real de cada fatura e conta.
          </p>
        </div>

        {/* Tier Selector Chips */}
        <div className="flex items-center bg-[#050B1A] p-1 rounded-xl border border-white/5 gap-1 overflow-x-auto no-scrollbar">
          <button
            onClick={() => setSelectedTier('minimum')}
            className={`px-2.5 py-1 rounded-lg text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
              selectedTier === 'minimum'
                ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Mínima
          </button>
          <button
            onClick={() => setSelectedTier('recommended')}
            className={`px-2.5 py-1 rounded-lg text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
              selectedTier === 'recommended'
                ? 'bg-[#00D1B2]/20 text-[#00D1B2] border border-[#00D1B2]/40 shadow-sm shadow-[#00D1B2]/20'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Recomendada
          </button>
          <button
            onClick={() => setSelectedTier('ideal')}
            className={`px-2.5 py-1 rounded-lg text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
              selectedTier === 'ideal'
                ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Ideal
          </button>
          <button
            onClick={() => setSelectedTier('extra')}
            className={`px-2.5 py-1 rounded-lg text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
              selectedTier === 'extra'
                ? 'bg-purple-500/20 text-purple-300 border border-purple-500/30'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Extra
          </button>
        </div>
      </div>

      {/* Main Numbers Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center my-3.5">
        {/* Big Goal Display */}
        <div className="lg:col-span-6 space-y-1">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
              {activeGoal.label}
            </span>
            <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-[#050B1A] text-slate-300 border border-white/5">
              {activeGoal.tag}
            </span>
          </div>

          <div className="flex items-baseline gap-2">
            <span className={`text-4xl sm:text-5xl font-extrabold tracking-tight font-mono-num ${activeGoal.color}`}>
              {formatCurrency(activeGoal.amount)}
            </span>
            <span className="text-xs sm:text-sm text-slate-400 font-medium">/ hoje</span>
          </div>

          <p className="text-xs text-slate-400 leading-relaxed pt-0.5">
            {activeGoal.desc}
          </p>
        </div>

        {/* Real-time Progress & Breakdown */}
        <div className="lg:col-span-6 bg-[#050B1A]/90 border border-white/5 rounded-xl p-3.5 sm:p-4 space-y-3">
          {/* Progress header */}
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-slate-300 flex items-center gap-1.5">
              <TrendingUp className="w-3.5 h-3.5 text-[#00D1B2]" />
              Progresso de Hoje
            </span>
            <span className="font-bold font-mono-num text-[#00D1B2] text-sm">
              {progressPercent}%
            </span>
          </div>

          {/* Progress Bar */}
          <div className="w-full bg-[#0E1629] rounded-full h-2.5 p-0.5 border border-white/5">
            <div
              className={`h-full rounded-full transition-all duration-500 ${
                isGoalReached
                  ? 'bg-gradient-to-r from-[#00D1B2] to-cyan-400 shadow-sm shadow-[#00D1B2]/50'
                  : 'bg-gradient-to-r from-teal-500 to-[#00D1B2]'
              }`}
              style={{ width: `${progressPercent}%` }}
            />
          </div>

          {/* 3 Metric Cards */}
          <div className="grid grid-cols-3 gap-2 pt-1">
            <div className="bg-[#0E1629] rounded-lg p-2 border border-white/5 text-center">
              <span className="text-[10px] text-slate-400 block uppercase font-medium">Faturado</span>
              <span className="text-xs sm:text-sm font-bold text-slate-100 font-mono-num">
                {formatCurrency(currentGross)}
              </span>
            </div>

            <div className="bg-[#0E1629] rounded-lg p-2 border border-white/5 text-center">
              <span className="text-[10px] text-slate-400 block uppercase font-medium">Falta</span>
              <span className={`text-xs sm:text-sm font-bold font-mono-num ${remaining > 0 ? 'text-amber-300' : 'text-[#00D1B2]'}`}>
                {remaining === 0 ? 'Batida! 🎉' : formatCurrency(remaining)}
              </span>
            </div>

            <div className="bg-[#0E1629] rounded-lg p-2 border border-white/5 text-center">
              <span className="text-[10px] text-slate-400 block uppercase font-medium">Lucro Líq.</span>
              <span className="text-xs sm:text-sm font-bold text-cyan-300 font-mono-num">
                {formatCurrency(calculation.earnedTodayNet)}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Human Explanation Quote Banner */}
      <div className="mt-1 bg-[#050B1A]/80 border border-white/5 rounded-xl p-3 sm:p-3.5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div className="flex items-start gap-2.5">
          <div className="p-1.5 rounded-lg bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 shrink-0 mt-0.5">
            <HelpCircle className="w-3.5 h-3.5" />
          </div>
          <div>
            <p className="text-xs text-slate-300 leading-relaxed font-medium">
              {calculation.bottleneckExplanation}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto shrink-0 flex-wrap">
          <button
            id="btn-adjust-goal"
            onClick={() => setIsSalaryGoalModalOpen(true)}
            className="flex-1 sm:flex-initial text-xs font-bold px-3 py-2 rounded-lg bg-[#00D1B2]/10 hover:bg-[#00D1B2]/20 text-[#00D1B2] border border-[#00D1B2]/30 transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
            title="Ajustar Meta Salarial"
          >
            <Target className="w-3.5 h-3.5" />
            <span>Meta de Salário</span>
          </button>

          <button
            id="btn-see-calculation"
            onClick={() => setIsCalculationModalOpen(true)}
            className="flex-1 sm:flex-initial text-xs font-semibold px-3 py-2 rounded-lg bg-[#0E1629] hover:bg-slate-800 text-slate-200 hover:text-white border border-white/5 transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <span>Como foi calculado</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};
