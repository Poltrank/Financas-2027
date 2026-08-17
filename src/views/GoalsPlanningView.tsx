import React, { useState } from 'react';
import { useFinancial } from '../context/FinancialContext';
import { 
  Target, 
  Sparkles, 
  TrendingUp, 
  DollarSign, 
  Fuel, 
  Receipt, 
  CreditCard as CardIcon, 
  Wrench, 
  CheckCircle2, 
  Calendar,
  Layers,
  ArrowRight,
  Car,
  Sliders
} from 'lucide-react';
import { formatCurrency } from '../utils/dateUtils';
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
    setIsVehicleModalOpen
  } = useFinancial();

  const [goalType, setGoalType] = useState<GoalType>(profile.goalType || 'liquida');
  const [desiredNet, setDesiredNet] = useState(profile.monthlyGoalNet || 5000);
  const [desiredGross, setDesiredGross] = useState(profile.monthlyGoalGross || 9500);
  const [workDays, setWorkDays] = useState(profile.workDaysPerWeek || 6);
  const [workDaysMonth, setWorkDaysMonth] = useState(profile.workDaysPerMonth || 25);
  
  // % of gross spent on fuel/energy (auto-suggested based on engine type)
  const defaultFuelRatio = profile.engineType === 'eletrico' ? 8 : (profile.fuelType === 'gnv' ? 14 : 22);
  const [estimatedFuelCostRatio, setEstimatedFuelCostRatio] = useState(defaultFuelRatio);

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

  const workingDaysInMonth = workDaysMonth || Math.round((workDays / 7) * 30);
  const operationalRatio = estimatedFuelCostRatio / 100;

  // Simulator math:
  let simulatedRequiredGross = 0;
  let simulatedEffectiveNet = 0;

  if (goalType === 'liquida') {
    // Gross Revenue * (1 - FuelRatio) = DesiredNet + TotalMonthlyCommitments
    simulatedRequiredGross = operationalRatio < 0.9
      ? Math.round((desiredNet + totalMonthlyCommitments) / (1 - operationalRatio))
      : (desiredNet + totalMonthlyCommitments) * 1.3;
    simulatedEffectiveNet = desiredNet;
  } else {
    // User sets gross target
    simulatedRequiredGross = desiredGross;
    const grossAfterFuel = simulatedRequiredGross * (1 - operationalRatio);
    simulatedEffectiveNet = Math.max(0, Math.round(grossAfterFuel - totalMonthlyCommitments));
  }

  const estimatedTotalCosts = Math.round(simulatedRequiredGross * operationalRatio);
  const simulatedDailyGrossPace = Math.ceil(simulatedRequiredGross / Math.max(1, workingDaysInMonth));
  const simulatedDailyNetPace = Math.round(simulatedEffectiveNet / Math.max(1, workingDaysInMonth));

  // Current Month Actuals
  const totalEarnedThisMonthGross = dailyEarnings.reduce((acc, curr) => acc + curr.totalGross, 0);
  const totalEarnedThisMonthNet = dailyEarnings.reduce((acc, curr) => acc + curr.netProfit, 0);
  const monthlyProgressPercent = simulatedRequiredGross > 0
    ? Math.min(100, Math.round((totalEarnedThisMonthGross / simulatedRequiredGross) * 100))
    : 0;

  const handleSaveProfileGoal = () => {
    updateProfile({
      goalType,
      monthlyGoalNet: simulatedEffectiveNet,
      monthlyGoalGross: simulatedRequiredGross,
      workDaysPerWeek: workDays,
      workDaysPerMonth: workingDaysInMonth,
    });
    alert('✅ Suas configurações de meta mensal foram salvas com sucesso no seu perfil!');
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
              Escolha entre Meta Líquida (salário no bolso) ou Meta Bruta (faturamento total).
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={() => setIsSalaryGoalModalOpen(true)}
            className="px-3.5 py-2 rounded-xl bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-500/30 text-cyan-300 font-bold text-xs sm:text-sm transition-all cursor-pointer flex items-center gap-1.5"
          >
            <Sliders className="w-4 h-4" />
            <span>Modal de Meta</span>
          </button>

          <button
            onClick={handleSaveProfileGoal}
            className="px-4 py-2 rounded-xl bg-[#00D1B2] hover:bg-[#00c4a7] text-slate-950 font-bold text-xs sm:text-sm transition-all shadow-md shadow-[#00D1B2]/20 cursor-pointer flex items-center justify-center gap-1.5"
          >
            <CheckCircle2 className="w-4 h-4 stroke-[3]" />
            <span>Salvar no Meu Perfil</span>
          </button>
        </div>
      </div>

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
        <div className="lg:col-span-6 bg-[#0E1629] border border-white/5 rounded-2xl p-4 sm:p-5 space-y-5 shadow-xl">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-cyan-400" />
              Ajustar Parâmetros da Rotina
            </h3>
            <button
              onClick={() => setIsVehicleModalOpen(true)}
              className="text-[11px] text-cyan-400 hover:text-cyan-300 font-bold flex items-center gap-1 cursor-pointer"
            >
              <Car className="w-3.5 h-3.5" />
              <span>Custos do Carro</span>
            </button>
          </div>

          {/* Goal Type Switcher */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-300 block">
              Tipo de Meta: Bruta ou Líquida
            </label>
            <div className="grid grid-cols-2 gap-2 bg-[#050B1A] p-1 rounded-xl border border-white/10">
              <button
                type="button"
                onClick={() => setGoalType('liquida')}
                className={`py-2 px-3 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  goalType === 'liquida'
                    ? 'bg-[#00D1B2] text-slate-950 shadow-md shadow-[#00D1B2]/20'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                Meta Líquida (Livre)
              </button>

              <button
                type="button"
                onClick={() => setGoalType('bruta')}
                className={`py-2 px-3 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  goalType === 'bruta'
                    ? 'bg-cyan-500 text-slate-950 shadow-md shadow-cyan-500/20'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                Meta Bruta (Total)
              </button>
            </div>
          </div>

          {/* Target Value Slider */}
          {goalType === 'liquida' ? (
            <div className="space-y-2">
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
                value={desiredNet}
                onChange={(e) => setDesiredNet(Number(e.target.value))}
                className="w-full accent-[#00D1B2] cursor-pointer"
              />
              <div className="flex justify-between text-[10px] text-slate-500">
                <span>R$ 2.000</span>
                <span>R$ 7.500</span>
                <span>R$ 15.000</span>
              </div>
            </div>
          ) : (
            <div className="space-y-2">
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
                value={desiredGross}
                onChange={(e) => setDesiredGross(Number(e.target.value))}
                className="w-full accent-cyan-400 cursor-pointer"
              />
              <div className="flex justify-between text-[10px] text-slate-500">
                <span>R$ 4.000</span>
                <span>R$ 14.500</span>
                <span>R$ 25.000</span>
              </div>
            </div>
          )}

          {/* Working Days Per Week */}
          <div className="space-y-2 pt-2 border-t border-white/5">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-slate-300">
                Quantos dias por semana você pretende rodar?
              </label>
              <span className="text-sm font-bold text-cyan-300 font-mono-num">
                {workDays} dias/semana (~{workingDaysInMonth} dias/mês)
              </span>
            </div>
            <div className="grid grid-cols-4 gap-2">
              {[4, 5, 6, 7].map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => {
                    setWorkDays(d);
                    setWorkDaysMonth(Math.round((d / 7) * 30));
                  }}
                  className={`py-2 rounded-xl text-xs font-bold transition-all cursor-pointer border ${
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

          {/* Estimated Fuel / Operation ratio */}
          <div className="space-y-2 pt-2 border-t border-white/5">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-slate-300">
                Estimativa de Combustível / Energia e Custos (%)
              </label>
              <span className="text-sm font-bold text-amber-300 font-mono-num">
                {estimatedFuelCostRatio}% do faturamento
              </span>
            </div>
            <input
              type="range"
              min="5"
              max="40"
              step="1"
              value={estimatedFuelCostRatio}
              onChange={(e) => setEstimatedFuelCostRatio(Number(e.target.value))}
              className="w-full accent-amber-400 cursor-pointer"
            />
            <p className="text-[11px] text-slate-400 leading-relaxed">
              Média típica de combustão: 20% a 25%. Híbridos/GNV: 14% a 18%. 100% Elétricos: 6% a 10%.
            </p>
          </div>
        </div>

        {/* Right: Real Breakdown & Calculated Daily Pace */}
        <div className="lg:col-span-6 bg-[#0E1629] border border-cyan-500/30 rounded-2xl p-4 sm:p-5 flex flex-col justify-between space-y-5 shadow-xl">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-cyan-400">
              Resultado do Planejamento
            </span>
            <div className="mt-1 flex items-baseline justify-between">
              <div>
                <span className="text-xs text-slate-400 block">Faturamento Bruto Mensal</span>
                <div className="text-3xl sm:text-4xl font-extrabold text-white font-mono-num">
                  {formatCurrency(simulatedRequiredGross)}
                </div>
              </div>

              <div className="text-right">
                <span className="text-xs text-slate-400 block">Líquido Sobrando</span>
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
              </div>
            </div>

            {/* Itemized math breakdown */}
            <div className="mt-4 space-y-2 text-xs">
              <div className="flex items-center justify-between py-1.5 border-b border-white/5 text-slate-300">
                <span className="flex items-center gap-2">
                  <span className="text-[#00D1B2] font-bold">1.</span>
                  Salário Líquido (Livre):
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
                  Despesas Mensais (Seguro, Financiamento, Internet, etc.):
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

              <div className="flex items-center justify-between py-1.5 border-b border-white/5 text-slate-300">
                <span className="flex items-center gap-2">
                  <span className="text-amber-400 font-bold">5.</span>
                  Combustível/Recarga e Custos Estimados:
                </span>
                <span className="font-bold text-amber-300 font-mono-num">{formatCurrency(estimatedTotalCosts)}</span>
              </div>
            </div>
          </div>

          <div className="p-3 bg-[#050B1A] border border-white/5 rounded-xl text-xs text-slate-300 leading-relaxed">
            💡 <strong>Regra de Ouro:</strong> Com {formatCurrency(simulatedDailyGrossPace)} por dia rodando {workDays} dias por semana (~{workingDaysInMonth} dias/mês), você paga todos os custos do carro e da casa e sobram <strong>{formatCurrency(simulatedEffectiveNet)} livres no seu bolso</strong>.
          </div>
        </div>
      </div>
    </div>
  );
};

