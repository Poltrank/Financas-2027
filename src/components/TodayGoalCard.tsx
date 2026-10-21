import React, { useState, useMemo, useEffect } from 'react';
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
  Car,
  Moon,
  Sun,
  Edit3,
  Calendar,
  Clock,
  Compass
} from 'lucide-react';
import { formatCurrency, formatShortDateBR, formatFullDateBR, getTodayString } from '../utils/dateUtils';
import { calculateFinancialEngine } from '../utils/financialEngine';

export const TodayGoalCard: React.FC = () => {
  const { 
    setIsCalculationModalOpen, 
    setIsAddEarningModalOpen,
    setIsSalaryGoalModalOpen,
    addOrUpdateDailyEarning,
    profile,
    dailyEarnings,
    expenses,
    creditCards
  } = useFinancial();

  const [selectedTier, setSelectedTier] = useState<'recommended' | 'minimum' | 'ideal' | 'extra'>('recommended');
  const [viewMode, setViewMode] = useState<'tomorrow' | 'summary'>('tomorrow');

  // Main screen ALWAYS uses the real current day
  const todayDateStr = getTodayString();
  const todayEarning = dailyEarnings.find((e) => e.date === todayDateStr);
  const isTodayFinished = !!todayEarning && todayEarning.isDayFinished === true;

  // Compute next day (tomorrow) date string
  const tomorrowDateStr = useMemo(() => {
    const [y, m, d] = todayDateStr.split('-').map(Number);
    const nextDate = new Date(y, m - 1, d + 1, 12, 0, 0);
    const nextY = nextDate.getFullYear();
    const nextM = String(nextDate.getMonth() + 1).padStart(2, '0');
    const nextD = String(nextDate.getDate()).padStart(2, '0');
    return `${nextY}-${nextM}-${nextD}`;
  }, [todayDateStr]);

  // Today financial engine projection
  const todayCalculation = useMemo(() => {
    return calculateFinancialEngine(profile, expenses, creditCards, dailyEarnings, {
      currentDateStr: todayDateStr,
    });
  }, [profile, expenses, creditCards, dailyEarnings, todayDateStr]);

  // Compute next day financial engine projection
  const tomorrowCalculation = useMemo(() => {
    return calculateFinancialEngine(profile, expenses, creditCards, dailyEarnings, {
      currentDateStr: tomorrowDateStr,
    });
  }, [profile, expenses, creditCards, dailyEarnings, tomorrowDateStr]);

  // Default to tomorrow view only if today is explicitly marked as finished
  useEffect(() => {
    if (isTodayFinished) {
      setViewMode('tomorrow');
    }
  }, [isTodayFinished, todayDateStr]);

  const handleReopenToday = () => {
    if (todayEarning) {
      addOrUpdateDailyEarning({
        ...todayEarning,
        isDayFinished: false,
      });
    }
  };

  const getTierGoal = (isTomorrow = false) => {
    const calc = isTomorrow ? tomorrowCalculation : todayCalculation;
    switch (selectedTier) {
      case 'minimum':
        return {
          amount: calc.todayMinimum,
          label: 'Meta Mínima',
          tag: 'Apenas Obrigações',
          desc: isTomorrow 
            ? 'Valor estritamente necessário para cobrir os boletos e cartões dos próximos dias.'
            : 'Valor estritamente necessário para pagar as próximas contas sem atrasar nada.',
          color: 'text-amber-300',
        };
      case 'recommended':
        return {
          amount: calc.todayRecommended,
          label: 'Meta Recomendada',
          tag: 'Equilibrada & Inteligente',
          desc: isTomorrow
            ? 'Cobre o próximo gargalo de vencimentos + combustível + avanço da sua meta salarial.'
            : 'Cobre o gargalo de vencimentos + provisão do carro + avanço da renda pessoal.',
          color: 'text-[#00D1B2]',
        };
      case 'ideal':
        return {
          amount: calc.todayIdeal,
          label: 'Meta Ideal',
          tag: 'Contas + Lucro Desejado',
          desc: isTomorrow
            ? 'Garante todas as despesas + reserva do carro + seu salário líquido completo.'
            : 'Garante todas as despesas + reserva de manutenção + sua meta líquida integral.',
          color: 'text-cyan-400',
        };
      case 'extra':
        return {
          amount: calc.todayExtra,
          label: 'Meta Extra',
          tag: 'Aceleração & Patrimônio',
          desc: 'Ritmo forte para turbinar sua reserva de emergência e investimentos futuros.',
          color: 'text-purple-400',
        };
    }
  };

  const activeGoal = getTierGoal(isTodayFinished && viewMode === 'tomorrow');
  const currentGross = todayCalculation.earnedTodayGross;
  const remaining = Math.max(0, activeGoal.amount - currentGross);
  const progressPercent = activeGoal.amount > 0 
    ? Math.min(100, Math.round((currentGross / activeGoal.amount) * 100))
    : 100;
  const isGoalReached = currentGross >= activeGoal.amount && activeGoal.amount > 0;

  // --------------------------------------------------------------------------
  // CASE 1: TODAY IS FINISHED (Show Tomorrow's Goals or Today's Summary)
  // --------------------------------------------------------------------------
  if (isTodayFinished) {
    const tomorrowGoal = getTierGoal(true);
    const estPacePerHour = Math.round(tomorrowGoal.amount / 8);

    return (
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-b from-[#0B1528] to-[#131F3B] border border-cyan-500/20 p-4 sm:p-5 shadow-2xl shadow-slate-950/70 space-y-4">
        {/* Decorative subtle ambient lights */}
        <div className="absolute -top-24 -right-24 w-64 h-64 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -left-24 w-64 h-64 bg-[#00D1B2]/10 rounded-full blur-3xl pointer-events-none" />

        {/* Finished Day Header & Mode Switcher */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-white/10">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex-shrink-0">
              <CheckCircle2 className="w-5 h-5 stroke-[2.5]" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-emerald-400 uppercase tracking-wider flex items-center gap-1">
                  <Moon className="w-3.5 h-3.5" /> Turno de Hoje ({formatShortDateBR(todayDateStr)}) Encerrado
                </span>
              </div>
              <h2 className="text-sm sm:text-base font-extrabold text-white tracking-tight">
                {viewMode === 'tomorrow' ? `🎯 Metas para Amanhã (${formatFullDateBR(tomorrowDateStr)})` : `📊 Resumo de Hoje (${formatFullDateBR(todayDateStr)})`}
              </h2>
            </div>
          </div>

          {/* Toggle between Tomorrow's Goal & Today's Summary */}
          <div className="flex items-center bg-[#050B1A] p-1 rounded-xl border border-white/10 gap-1 self-start sm:self-auto">
            <button
              onClick={() => setViewMode('tomorrow')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                viewMode === 'tomorrow'
                  ? 'bg-cyan-500 text-slate-950 shadow-md shadow-cyan-500/20'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Sun className="w-3.5 h-3.5" />
              <span>Metas de Amanhã</span>
            </button>
            <button
              onClick={() => setViewMode('summary')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                viewMode === 'summary'
                  ? 'bg-emerald-400 text-slate-950 shadow-md shadow-emerald-400/20'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Resumo de Hoje</span>
            </button>
          </div>
        </div>

        {/* VIEW 1: TOMORROW'S PREPARATION (Driver can sleep knowing tomorrow's targets) */}
        {viewMode === 'tomorrow' && (
          <div className="space-y-4">
            {/* Tier Selector Chips for Tomorrow */}
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <span className="text-xs text-slate-300 font-semibold flex items-center gap-1">
                <Compass className="w-3.5 h-3.5 text-cyan-400" />
                Selecione o nível de ritmo desejado para amanhã:
              </span>
              <div className="flex items-center bg-[#050B1A] p-1 rounded-xl border border-white/5 gap-1 overflow-x-auto no-scrollbar">
                {(['minimum', 'recommended', 'ideal', 'extra'] as const).map((tier) => {
                  const isSelected = selectedTier === tier;
                  return (
                    <button
                      key={tier}
                      onClick={() => setSelectedTier(tier)}
                      className={`px-2.5 py-1 rounded-lg text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                        isSelected
                          ? tier === 'minimum'
                            ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                            : tier === 'recommended'
                            ? 'bg-[#00D1B2]/20 text-[#00D1B2] border border-[#00D1B2]/40 shadow-sm'
                            : tier === 'ideal'
                            ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                            : 'bg-purple-500/20 text-purple-300 border border-purple-500/40'
                          : 'text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {tier === 'minimum' ? 'Mínima' : tier === 'recommended' ? 'Recomendada' : tier === 'ideal' ? 'Ideal' : 'Extra'}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Main Numbers for Tomorrow */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
              {/* Tomorrow Big Goal */}
              <div className="lg:col-span-6 space-y-1">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    {tomorrowGoal.label} de Amanhã
                  </span>
                  <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-[#050B1A] text-slate-300 border border-white/5">
                    {tomorrowGoal.tag}
                  </span>
                </div>

                <div className="flex items-baseline gap-2">
                  <span className={`text-4xl sm:text-5xl font-extrabold tracking-tight font-mono-num ${tomorrowGoal.color}`}>
                    {formatCurrency(tomorrowGoal.amount)}
                  </span>
                  <span className="text-xs sm:text-sm text-slate-400 font-medium">/ amanhã ({formatShortDateBR(tomorrowDateStr)})</span>
                </div>

                <p className="text-xs text-slate-300 leading-relaxed pt-0.5">
                  {tomorrowGoal.desc}
                </p>
              </div>

              {/* Tomorrow Prep Cards (Target, Next Bill, Pace) */}
              <div className="lg:col-span-6 bg-[#050B1A]/90 border border-white/5 rounded-xl p-3.5 sm:p-4 space-y-2.5">
                <span className="text-xs font-bold text-slate-300 flex items-center gap-1.5 uppercase tracking-wider">
                  <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
                  Planejamento de Partida para Amanhã
                </span>

                <div className="grid grid-cols-3 gap-2 pt-0.5">
                  <div className="bg-[#0E1629] rounded-xl p-2.5 border border-white/5 text-center">
                    <span className="text-[10px] text-slate-400 block uppercase font-medium flex items-center justify-center gap-1">
                      <Target className="w-3 h-3 text-cyan-400" /> Meta Diária
                    </span>
                    <span className="text-xs sm:text-sm font-bold text-white font-mono-num mt-0.5 block">
                      {formatCurrency(tomorrowGoal.amount)}
                    </span>
                    <span className="text-[9px] text-slate-500">{tomorrowGoal.tag}</span>
                  </div>

                  <div className="bg-[#0E1629] rounded-xl p-2.5 border border-white/5 text-center">
                    <span className="text-[10px] text-slate-400 block uppercase font-medium flex items-center justify-center gap-1">
                      <Clock className="w-3 h-3 text-cyan-400" /> Ritmo Horário
                    </span>
                    <span className="text-xs sm:text-sm font-bold text-cyan-300 font-mono-num mt-0.5 block">
                      ~{formatCurrency(estPacePerHour)}/h
                    </span>
                    <span className="text-[9px] text-slate-500">para turno de 8h</span>
                  </div>

                  <div className="bg-[#0E1629] rounded-xl p-2.5 border border-white/5 text-center">
                    <span className="text-[10px] text-slate-400 block uppercase font-medium flex items-center justify-center gap-1">
                      <ShieldCheck className="w-3 h-3 text-[#00D1B2]" /> Próx. Conta
                    </span>
                    <span className="text-xs font-bold text-slate-200 font-mono-num mt-0.5 block truncate" title={tomorrowCalculation.criticalExpenseName}>
                      {tomorrowCalculation.criticalExpenseName ? tomorrowCalculation.criticalExpenseName.split(' ')[0] : 'Em dia'}
                    </span>
                    <span className="text-[9px] text-slate-500">
                      {tomorrowCalculation.criticalAmountRemaining > 0 ? formatCurrency(tomorrowCalculation.criticalAmountRemaining) : 'Tudo ok'}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Motivational sleep note */}
            <div className="bg-[#050B1A]/80 border border-white/5 rounded-xl p-3 sm:p-3.5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
              <div className="flex items-start gap-2.5">
                <div className="p-1.5 rounded-lg bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 shrink-0 mt-0.5">
                  <Moon className="w-3.5 h-3.5" />
                </div>
                <div>
                  <p className="text-xs text-slate-300 leading-relaxed font-medium">
                    Turno de hoje finalizado. Durma tranquilo! Amanhã você inicia buscando <strong>{formatCurrency(tomorrowGoal.amount)}</strong> para manter o mês no ritmo perfeito.
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 w-full sm:w-auto shrink-0 flex-wrap">
                <button
                  onClick={handleReopenToday}
                  className="flex-1 sm:flex-initial text-xs font-bold px-3 py-2 rounded-lg bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-300 border border-cyan-500/30 transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                  title="Reabrir o turno de hoje para continuar trabalhando e lançando valores"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Continuar Trabalhando Hoje</span>
                </button>

                <button
                  onClick={() => setIsAddEarningModalOpen(true)}
                  className="flex-1 sm:flex-initial text-xs font-bold px-3 py-2 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-500/30 transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>Editar Lançamento de Hoje</span>
                </button>

                <button
                  onClick={() => setIsCalculationModalOpen(true)}
                  className="flex-1 sm:flex-initial text-xs font-semibold px-3 py-2 rounded-lg bg-[#0E1629] hover:bg-slate-800 text-slate-200 hover:text-white border border-white/5 transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <span>Ver Cálculo</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* VIEW 2: TODAY'S SUMMARY */}
        {viewMode === 'summary' && todayEarning && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              <div className="bg-[#050B1A] border border-white/5 rounded-xl p-3 text-left">
                <span className="text-[10px] text-slate-400 uppercase font-semibold block">Total Faturado</span>
                <span className="text-lg sm:text-xl font-extrabold text-white font-mono-num mt-0.5 block">
                  {formatCurrency(todayEarning.totalGross)}
                </span>
                <span className="text-[10px] text-emerald-400 mt-0.5 block">
                  {todayEarning.ridesCount
                    ? `${todayEarning.ridesCount} corridas`
                    : todayEarning.totalGross === 0
                    ? 'Folga / Sem corridas'
                    : 'Turno registrado'}
                </span>
              </div>

              <div className="bg-[#050B1A] border border-white/5 rounded-xl p-3 text-left">
                <span className="text-[10px] text-slate-400 uppercase font-semibold block">Custos Operacionais</span>
                <span className="text-lg sm:text-xl font-extrabold text-[#FF3860] font-mono-num mt-0.5 block">
                  {formatCurrency(todayEarning.totalCosts || 0)}
                </span>
                <span className="text-[10px] text-slate-400 mt-0.5 block truncate">
                  {todayEarning.fuelCost > 0 ? `Comb: ${formatCurrency(todayEarning.fuelCost)}` : ''}
                  {todayEarning.appFeeCost && todayEarning.appFeeCost > 0 ? ` • Taxas: ${formatCurrency(todayEarning.appFeeCost)}` : ''}
                  {!todayEarning.fuelCost && (!todayEarning.appFeeCost || todayEarning.appFeeCost === 0) && (todayEarning.otherCosts || 0) > 0 ? `Outros: ${formatCurrency(todayEarning.otherCosts)}` : ''}
                  {todayEarning.totalCosts === 0 ? 'Sem custos' : ''}
                </span>
              </div>

              <div className="bg-[#050B1A] border border-white/5 rounded-xl p-3 text-left">
                <span className="text-[10px] text-slate-400 uppercase font-semibold block">Lucro no Bolso</span>
                <span className="text-lg sm:text-xl font-extrabold text-[#00D1B2] font-mono-num mt-0.5 block">
                  {formatCurrency(todayEarning.netProfit)}
                </span>
                <span className="text-[10px] text-[#00D1B2] mt-0.5 block font-semibold">
                  {todayEarning.totalGross > 0 ? `${Math.round((todayEarning.netProfit / todayEarning.totalGross) * 100)}% margem líquida` : '100%'}
                </span>
              </div>

              <div className="bg-[#050B1A] border border-white/5 rounded-xl p-3 text-left">
                <span className="text-[10px] text-slate-400 uppercase font-semibold block">Tempo Online</span>
                <span className="text-lg sm:text-xl font-extrabold text-cyan-300 font-mono-num mt-0.5 block">
                  {todayEarning.hoursWorked ? `${todayEarning.hoursWorked}h` : '--'}
                </span>
                <span className="text-[10px] text-slate-400 mt-0.5 block">
                  {todayEarning.hoursWorked && todayEarning.hoursWorked > 0
                    ? `${formatCurrency(Math.round(todayEarning.totalGross / todayEarning.hoursWorked))}/h`
                    : 'Rendimento horário'}
                </span>
              </div>
            </div>

            {/* Platform breakdown */}
            <div className="p-3 bg-[#050B1A] border border-white/5 rounded-xl flex items-center justify-between flex-wrap gap-2 text-xs">
              <span className="text-slate-400 font-semibold">Ganhos por Aplicativo:</span>
              <div className="flex items-center gap-3 flex-wrap font-mono-num">
                {todayEarning.uber > 0 && (
                  <span className="text-slate-200">
                    Uber: <strong className="text-white">{formatCurrency(todayEarning.uber)}</strong>
                  </span>
                )}
                {todayEarning.novenove > 0 && (
                  <span className="text-slate-200">
                    99: <strong className="text-amber-300">{formatCurrency(todayEarning.novenove)}</strong>
                  </span>
                )}
                {todayEarning.ifood > 0 && (
                  <span className="text-slate-200">
                    iFood: <strong className="text-red-400">{formatCurrency(todayEarning.ifood)}</strong>
                  </span>
                )}
                {todayEarning.indrive > 0 && (
                  <span className="text-slate-200">
                    inDrive: <strong className="text-emerald-400">{formatCurrency(todayEarning.indrive)}</strong>
                  </span>
                )}
                {todayEarning.outros > 0 && (
                  <span className="text-slate-200">
                    Outros: <strong className="text-cyan-400">{formatCurrency(todayEarning.outros)}</strong>
                  </span>
                )}
              </div>
              <button
                onClick={() => setIsAddEarningModalOpen(true)}
                className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold transition-all cursor-pointer flex items-center gap-1 border border-white/10"
              >
                <Edit3 className="w-3.5 h-3.5" />
                <span>Editar Valores</span>
              </button>
            </div>
          </div>
        )}
      </div>
    );
  }

  // --------------------------------------------------------------------------
  // CASE 2: TODAY IS STILL OPEN (Shift in progress or not yet logged)
  // --------------------------------------------------------------------------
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
            <h2 className="text-xs sm:text-sm font-bold uppercase tracking-wider text-slate-200">
              Meta de Hoje • {formatFullDateBR(todayDateStr)}
            </h2>
          </div>
          <div className="flex items-center gap-2 mt-1 flex-wrap">
            <p className="text-[12px] text-slate-400">
              Calculado com base nas faturas reais e seu objetivo de lucro.
            </p>
            {profile.salaryGoalTargetDate && (
              <button
                type="button"
                onClick={() => setIsSalaryGoalModalOpen(true)}
                className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-500/35 text-cyan-300 text-[11px] font-bold transition-all cursor-pointer shadow-sm"
                title="Clique para ajustar sua meta ou data limite"
              >
                <Calendar className="w-3 h-3 text-cyan-400" />
                <span>Prazo: {formatShortDateBR(profile.salaryGoalTargetDate)}</span>
                {todayCalculation.salaryGoalDaysRemaining !== undefined && todayCalculation.salaryGoalDaysRemaining > 0 && (
                  <span className="text-slate-300 font-mono-num font-medium">({todayCalculation.salaryGoalDaysRemaining}d restantes)</span>
                )}
              </button>
            )}
          </div>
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
                {formatCurrency(todayCalculation.earnedTodayNet)}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Human Explanation Quote Banner & Action Buttons */}
      <div className="mt-1 bg-[#050B1A]/80 border border-white/5 rounded-xl p-3 sm:p-3.5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div className="flex items-start gap-2.5">
          <div className="p-1.5 rounded-lg bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 shrink-0 mt-0.5">
            <HelpCircle className="w-3.5 h-3.5" />
          </div>
          <div>
            <p className="text-xs text-slate-300 leading-relaxed font-medium">
              {todayCalculation.bottleneckExplanation}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto shrink-0 flex-wrap">
          <button
            id="btn-quick-end-day"
            onClick={() => setIsAddEarningModalOpen(true)}
            className="flex-1 sm:flex-initial text-xs font-bold px-3 py-2 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-500/40 transition-colors flex items-center justify-center gap-1.5 cursor-pointer shadow-sm shadow-emerald-950/40"
            title="Lançar ganhos de hoje e encerrar o dia para ver metas de amanhã"
          >
            <Moon className="w-3.5 h-3.5 text-emerald-400" />
            <span>Encerrar Dia</span>
          </button>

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
