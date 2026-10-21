import React, { useState, useMemo } from 'react';
import { useFinancial } from '../context/FinancialContext';
import { 
  Plus, 
  Filter, 
  CheckCircle2, 
  Calendar, 
  Clock, 
  Trash2, 
  Edit, 
  Sparkles,
  HelpCircle,
  Car,
  Home,
  Tag,
  CircleDollarSign,
  TrendingUp,
  TrendingDown,
  DollarSign,
  Fuel,
  CreditCard as CardIcon,
  ChevronLeft,
  ChevronRight,
  Receipt,
  Layers,
  ArrowUpRight,
  ArrowDownRight,
  AlertTriangle,
  PieChart,
  BarChart3,
  CalendarDays,
  ShoppingBag,
  Utensils,
  Shield,
  Zap,
  Info
} from 'lucide-react';
import { formatCurrency, formatRelativeDays, getNextDueDate, getObligationCycleStatus } from '../utils/dateUtils';
import { Expense, CreditCard, EXPENSE_CATEGORY_CONFIG, ExpenseCategory } from '../types';

export const ExpensesView: React.FC = () => {
  const {
    expenses,
    creditCards,
    dailyEarnings,
    simulatedDate,
    openAddExpenseModalWithDate,
    openEditExpenseModal,
    setPartialPaymentTarget,
    deleteExpense,
    setIsAddEarningModalOpen,
  } = useFinancial();

  // Active cycle filter: default to simulatedDate's YYYY-MM
  const currentSystemCycle = simulatedDate ? simulatedDate.slice(0, 7) : new Date().toISOString().slice(0, 7);
  const [selectedCycle, setSelectedCycle] = useState<string>(currentSystemCycle);

  // Sub-tabs: 'contas' | 'entradas' | 'operacionais'
  const [activeSubTab, setActiveSubTab] = useState<'contas' | 'entradas' | 'operacionais'>('contas');

  // Filter & Search inside Contas
  const [activeFilter, setActiveFilter] = useState<'all' | 'pending' | 'paid' | 'monthly' | 'annual' | 'unica' | 'vehicle'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [expenseToDelete, setExpenseToDelete] = useState<Expense | null>(null);

  // Month navigation helpers
  const handlePrevMonth = () => {
    const [y, m] = selectedCycle.split('-').map(Number);
    const prevDate = new Date(y, m - 2, 1);
    setSelectedCycle(`${prevDate.getFullYear()}-${String(prevDate.getMonth() + 1).padStart(2, '0')}`);
  };

  const handleNextMonth = () => {
    const [y, m] = selectedCycle.split('-').map(Number);
    const nextDate = new Date(y, m, 1);
    setSelectedCycle(`${nextDate.getFullYear()}-${String(nextDate.getMonth() + 1).padStart(2, '0')}`);
  };

  const getMonthLabel = (yearMonth: string) => {
    const [y, m] = yearMonth.split('-').map(Number);
    const date = new Date(y, m - 1, 1);
    const monthName = date.toLocaleDateString('pt-BR', { month: 'long' });
    return `${monthName.charAt(0).toUpperCase() + monthName.slice(1)} de ${y}`;
  };

  // 1. EARNINGS / RECEITAS CALCULATION FOR SELECTED MONTH
  const monthEarnings = useMemo(() => {
    return dailyEarnings.filter((e) => e.date.startsWith(selectedCycle));
  }, [dailyEarnings, selectedCycle]);

  const totalGrossRevenue = useMemo(() => {
    return monthEarnings.reduce((acc, e) => acc + (e.totalGross || 0), 0);
  }, [monthEarnings]);

  const revenueByApp = useMemo(() => {
    let uber = 0;
    let novenove = 0;
    let indrive = 0;
    let outros = 0;

    monthEarnings.forEach((e) => {
      uber += e.uber || 0;
      novenove += e.novenove || 0;
      indrive += e.indrive || 0;
      outros += e.outros || 0;
    });

    return { uber, novenove, indrive, outros };
  }, [monthEarnings]);

  // 2. OPERATIONAL COSTS LOGGED IN DAILY EARNINGS FOR SELECTED MONTH
  const totalOperationalCosts = useMemo(() => {
    let fuel = 0;
    let appFees = 0;
    let streetCosts = 0;

    monthEarnings.forEach((e) => {
      fuel += e.fuelCost || 0;
      appFees += e.appFeeCost || 0;
      streetCosts += e.otherCosts || 0;
    });

    return {
      fuel,
      appFees,
      streetCosts,
      total: fuel + appFees + streetCosts,
    };
  }, [monthEarnings]);

  // 3. FIXED EXPENSES CALCULATION FOR SELECTED MONTH
  const vehicleCategories = ['financiamento', 'aluguel', 'seguro', 'ipva', 'licenciamento', 'manutencao', 'oleo', 'pneus', 'combustivel'];

  const expensesStatusList = useMemo(() => {
    return expenses.map((exp) => {
      const cycleStatus = getObligationCycleStatus(exp, selectedCycle, exp.amount);
      return {
        expense: exp,
        cycleStatus,
      };
    });
  }, [expenses, selectedCycle]);

  // Expenses totals
  const { totalFixedPaid, totalFixedPending, totalAnnualProvisions } = useMemo(() => {
    let paid = 0;
    let pending = 0;
    let annualProv = 0;

    expensesStatusList.forEach(({ expense, cycleStatus }) => {
      paid += cycleStatus.paidAmount;
      pending += cycleStatus.remainingAmount;
      if (expense.frequency === 'anual') {
        annualProv += expense.amount / 12;
      }
    });

    return {
      totalFixedPaid: paid,
      totalFixedPending: pending,
      totalAnnualProvisions: annualProv,
    };
  }, [expensesStatusList]);

  // 4. CREDIT CARDS FOR SELECTED MONTH
  const cardsStatusList = useMemo(() => {
    return creditCards.map((card) => {
      const cycleStatus = getObligationCycleStatus(card, selectedCycle, card.currentInvoice);
      return {
        card,
        cycleStatus,
      };
    });
  }, [creditCards, selectedCycle]);

  const { totalCardsPaid, totalCardsPending } = useMemo(() => {
    let paid = 0;
    let pending = 0;

    cardsStatusList.forEach(({ cycleStatus }) => {
      paid += cycleStatus.paidAmount;
      pending += cycleStatus.remainingAmount;
    });

    return { totalCardsPaid: paid, totalCardsPending: pending };
  }, [cardsStatusList]);

  // GRAND TOTALS
  // Tudo que foi pago / gasto no mês
  const grandTotalSpentAndPaid = totalFixedPaid + totalCardsPaid + totalOperationalCosts.total;
  
  // Tudo que ainda está pendente de pagamento no mês
  const grandTotalPending = totalFixedPending + totalCardsPending;

  // Saldo Líquido do Mês (Entradas - Saídas Pagas)
  const netCashBalance = totalGrossRevenue - grandTotalSpentAndPaid;
  const netMarginPercent = totalGrossRevenue > 0 ? Math.round((netCashBalance / totalGrossRevenue) * 100) : 0;

  // Custo Total Comprometido (Pagas + Pendentes + Operacionais)
  const totalCommitment = grandTotalSpentAndPaid + grandTotalPending;

  // 5. EXPENSE CATEGORIES BREAKDOWN (For Charts)
  const categorySpendingBreakdown = useMemo(() => {
    const cats: Record<string, { label: string; icon: string; amount: number; color: string }> = {
      combustivel: { label: 'Combustível / Recarga', icon: '⛽', amount: totalOperationalCosts.fuel, color: 'bg-amber-500' },
      alimentacao: { label: 'Alimentação & Mercado', icon: '🍔', amount: totalOperationalCosts.streetCosts, color: 'bg-orange-500' },
      veiculo: { label: 'Veículo & Seguro', icon: '🚗', amount: 0, color: 'bg-blue-500' },
      moradia: { label: 'Moradia & Contas de Consumo', icon: '🏠', amount: 0, color: 'bg-cyan-500' },
      cartao: { label: 'Faturas de Cartões', icon: '💳', amount: totalCardsPaid, color: 'bg-purple-500' },
      taxas: { label: 'Taxas dos Aplicativos', icon: '📱', amount: totalOperationalCosts.appFees, color: 'bg-rose-500' },
      passeios: { label: 'Passeios & Lazer', icon: '🌴', amount: 0, color: 'bg-emerald-500' },
      outros: { label: 'Outras Despesas', icon: '📦', amount: 0, color: 'bg-slate-400' },
    };

    // Add paid amounts from expenses
    expensesStatusList.forEach(({ expense, cycleStatus }) => {
      const paid = cycleStatus.paidAmount;
      if (paid <= 0) return;

      const c = expense.category;
      if (c === 'combustivel') {
        cats.combustivel.amount += paid;
      } else if (c === 'alimentacao' || c === 'mercado' || c === 'ifood') {
        cats.alimentacao.amount += paid;
      } else if (c === 'financiamento' || c === 'seguro' || c === 'ipva' || c === 'licenciamento' || c === 'manutencao' || c === 'oleo' || c === 'pneus') {
        cats.veiculo.amount += paid;
      } else if (c === 'aluguel' || c === 'energia' || c === 'agua' || c === 'internet' || c === 'telefone' || c === 'impostos') {
        cats.moradia.amount += paid;
      } else if (c === 'passeios') {
        cats.passeios.amount += paid;
      } else {
        cats.outros.amount += paid;
      }
    });

    return Object.entries(cats)
      .map(([id, data]) => ({
        id,
        ...data,
        percentage: grandTotalSpentAndPaid > 0 ? Math.round((data.amount / grandTotalSpentAndPaid) * 100) : 0,
      }))
      .filter((item) => item.amount > 0)
      .sort((a, b) => b.amount - a.amount);
  }, [totalOperationalCosts, totalCardsPaid, expensesStatusList, grandTotalSpentAndPaid]);

  // 6. DAILY TIMELINE BARS FOR SELECTED MONTH
  const dailyTimelineData = useMemo(() => {
    const [y, m] = selectedCycle.split('-').map(Number);
    const daysCount = new Date(y, m, 0).getDate();
    const list = [];

    let maxDayVal = 1;

    for (let day = 1; day <= daysCount; day++) {
      const dateStr = `${selectedCycle}-${String(day).padStart(2, '0')}`;
      const earning = monthEarnings.find((e) => e.date === dateStr);

      const income = earning ? earning.totalGross || 0 : 0;
      const opCosts = earning ? (earning.fuelCost || 0) + (earning.appFeeCost || 0) + (earning.otherCosts || 0) : 0;
      
      const dayTotal = Math.max(income, opCosts);
      if (dayTotal > maxDayVal) maxDayVal = dayTotal;

      list.push({
        day,
        dateStr,
        income,
        opCosts,
        net: income - opCosts,
        hasActivity: income > 0 || opCosts > 0,
      });
    }

    return { list, maxDayVal };
  }, [selectedCycle, monthEarnings]);

  // Filtered expenses list for management
  const filteredExpenses = useMemo(() => {
    return expensesStatusList.filter(({ expense, cycleStatus }) => {
      const isPaid = cycleStatus.isPaid;
      const matchesSearch = 
        expense.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
        expense.category.toLowerCase().includes(searchQuery.toLowerCase());

      if (!matchesSearch) return false;

      switch (activeFilter) {
        case 'pending':
          return !isPaid;
        case 'paid':
          return isPaid;
        case 'monthly':
          return expense.frequency === 'mensal';
        case 'annual':
          return expense.frequency === 'anual';
        case 'unica':
          return expense.frequency === 'unica';
        case 'vehicle':
          return vehicleCategories.includes(expense.category);
        case 'all':
        default:
          return true;
      }
    });
  }, [expensesStatusList, searchQuery, activeFilter]);

  return (
    <div className="space-y-6 pb-20">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-[#0E1629] border border-[#00D1B2]/30 rounded-2xl p-4 sm:p-5 shadow-xl">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-xl bg-[#00D1B2]/15 text-[#00D1B2] border border-[#00D1B2]/30 shrink-0">
            <CircleDollarSign className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg sm:text-xl font-bold text-white tracking-tight">
                Receitas & Despesas do Mês
              </h2>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#00D1B2]/20 text-[#00D1B2] border border-[#00D1B2]/40 hidden xs:inline-block">
                Fluxo Mensal
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Tudo o que entrou e tudo o que foi pago somado em tempo real com gráficos e balanço.
            </p>
          </div>
        </div>

        {/* Action Buttons: Add Revenue and Add Expense */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsAddEarningModalOpen(true)}
            className="flex-1 sm:flex-none px-3.5 py-2 rounded-xl bg-[#00D1B2] hover:bg-[#00bda1] text-slate-950 font-bold text-xs sm:text-sm transition-all shadow-md shadow-[#00D1B2]/20 flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <TrendingUp className="w-4 h-4 stroke-[3]" />
            <span>+ Registrar Receita</span>
          </button>

          <button
            onClick={() => openAddExpenseModalWithDate()}
            className="flex-1 sm:flex-none px-3.5 py-2 rounded-xl bg-[#FF3860] hover:bg-[#e03153] text-white font-bold text-xs sm:text-sm transition-all shadow-md shadow-[#FF3860]/20 flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4 stroke-[3]" />
            <span>+ Nova Despesa</span>
          </button>
        </div>
      </div>

      {/* Month Navigator Toolbar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-[#0E1629] border border-white/5 p-3 rounded-2xl shadow-md">
        <div className="flex items-center gap-2 w-full sm:w-auto justify-between sm:justify-start">
          <button
            onClick={handlePrevMonth}
            className="p-1.5 rounded-lg bg-[#050B1A] border border-white/10 text-slate-300 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
            title="Mês Anterior"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <div className="flex items-center gap-2 px-3 py-1 rounded-xl bg-[#050B1A] border border-white/10">
            <CalendarDays className="w-4 h-4 text-[#00D1B2]" />
            <span className="text-sm font-bold text-white tracking-wide">
              {getMonthLabel(selectedCycle)}
            </span>
          </div>

          <button
            onClick={handleNextMonth}
            className="p-1.5 rounded-lg bg-[#050B1A] border border-white/10 text-slate-300 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
            title="Próximo Mês"
          >
            <ChevronRight className="w-4 h-4" />
          </button>

          {selectedCycle !== currentSystemCycle && (
            <button
              onClick={() => setSelectedCycle(currentSystemCycle)}
              className="text-[11px] font-semibold text-[#00D1B2] hover:underline px-2 cursor-pointer"
            >
              Voltar ao Mês Atual
            </button>
          )}
        </div>

        <div className="flex items-center gap-3 text-xs text-slate-400 w-full sm:w-auto justify-end">
          <span className="flex items-center gap-1">
            <strong className="text-white font-mono-num">{monthEarnings.length}</strong> turnos registrados
          </span>
          <span>•</span>
          <span className="flex items-center gap-1">
            <strong className="text-[#00D1B2] font-mono-num">
              {expensesStatusList.filter((e) => e.cycleStatus.isPaid).length}
            </strong> contas quitadas
          </span>
        </div>
      </div>

      {/* 4 HIGHLIGHT KPI CARDS: RECEITAS VS DESPESAS PAGAS VS SALDO VS A PAGAR */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {/* Total Receitas Entradas */}
        <div className="bg-[#0E1629] border border-[#00D1B2]/30 rounded-2xl p-4 space-y-2 shadow-xl relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-24 h-24 bg-[#00D1B2]/5 rounded-bl-full pointer-events-none" />
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase text-slate-400 tracking-wider">
              Tudo que Entrou (Receitas)
            </span>
            <div className="p-1.5 rounded-lg bg-[#00D1B2]/10 text-[#00D1B2]">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <span className="text-xl sm:text-2xl font-black text-[#00D1B2] font-mono-num block">
            {formatCurrency(totalGrossRevenue)}
          </span>
          <div className="flex items-center justify-between text-[11px] text-slate-400 pt-1 border-t border-white/5">
            <span>{monthEarnings.length} lançamentos</span>
            <span className="text-[#00D1B2] font-semibold">100% Recebido</span>
          </div>
        </div>

        {/* Total Despesas Pagas */}
        <div className="bg-[#0E1629] border border-[#FF3860]/30 rounded-2xl p-4 space-y-2 shadow-xl relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-24 h-24 bg-[#FF3860]/5 rounded-bl-full pointer-events-none" />
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase text-slate-400 tracking-wider">
              Tudo que Gastou (Pago no Mês)
            </span>
            <div className="p-1.5 rounded-lg bg-[#FF3860]/10 text-[#FF3860]">
              <TrendingDown className="w-4 h-4" />
            </div>
          </div>
          <span className="text-xl sm:text-2xl font-black text-[#FF3860] font-mono-num block">
            {formatCurrency(grandTotalSpentAndPaid)}
          </span>
          <div className="flex items-center justify-between text-[11px] text-slate-400 pt-1 border-t border-white/5">
            <span>Contas + Combustível + Rua</span>
            <span className="text-[#FF3860] font-semibold">
              {totalGrossRevenue > 0 ? `${Math.round((grandTotalSpentAndPaid / totalGrossRevenue) * 100)}% da renda` : '0%'}
            </span>
          </div>
        </div>

        {/* Saldo Líquido do Mês */}
        <div className={`bg-[#0E1629] border ${netCashBalance >= 0 ? 'border-cyan-500/30' : 'border-rose-500/30'} rounded-2xl p-4 space-y-2 shadow-xl relative overflow-hidden`}>
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase text-slate-400 tracking-wider">
              Saldo Líquido em Caixa
            </span>
            <div className={`p-1.5 rounded-lg ${netCashBalance >= 0 ? 'bg-cyan-500/10 text-cyan-400' : 'bg-rose-500/10 text-rose-400'}`}>
              <DollarSign className="w-4 h-4" />
            </div>
          </div>
          <span className={`text-xl sm:text-2xl font-black font-mono-num block ${netCashBalance >= 0 ? 'text-cyan-300' : 'text-rose-400'}`}>
            {formatCurrency(netCashBalance)}
          </span>
          <div className="flex items-center justify-between text-[11px] text-slate-400 pt-1 border-t border-white/5">
            <span>Sobra do Mês</span>
            <span className={`font-bold ${netCashBalance >= 0 ? 'text-cyan-300' : 'text-rose-400'}`}>
              {netMarginPercent}% de margem
            </span>
          </div>
        </div>

        {/* Contas a Pagar (Pendentes) */}
        <div className="bg-[#0E1629] border border-amber-500/30 rounded-2xl p-4 space-y-2 shadow-xl relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase text-slate-400 tracking-wider">
              A Pagar (Ainda Pendente)
            </span>
            <div className="p-1.5 rounded-lg bg-amber-500/10 text-amber-400">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <span className="text-xl sm:text-2xl font-black text-amber-300 font-mono-num block">
            {formatCurrency(grandTotalPending)}
          </span>
          <div className="flex items-center justify-between text-[11px] text-slate-400 pt-1 border-t border-white/5">
            <span>Compromissos abertos</span>
            <span className="text-amber-400 font-semibold">
              {expensesStatusList.filter((e) => !e.cycleStatus.isPaid).length} contas
            </span>
          </div>
        </div>
      </div>

      {/* CHARTS SECTION WITH VALUES */}
      <div className="space-y-4">
        {/* CHART 1: COMPARATIVO GERAL ENTRADAS VS SAÍDAS PAGAS VS SALDO */}
        <div className="bg-[#0E1629] border border-white/5 rounded-2xl p-4 sm:p-5 space-y-4 shadow-xl">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h3 className="text-sm sm:text-base font-bold text-white flex items-center gap-2">
                <BarChart3 className="w-4 h-4 text-[#00D1B2]" />
                Balanço Geral do Mês: Entradas vs. Gastos Pagos
              </h3>
              <p className="text-xs text-slate-400">
                Visualização gráfica da proporção entre o que entrou e o que foi pago.
              </p>
            </div>
            <div className="flex items-center gap-3 text-xs font-mono-num">
              <span className="text-[#00D1B2] font-semibold">
                Entradas: {formatCurrency(totalGrossRevenue)}
              </span>
              <span>vs</span>
              <span className="text-[#FF3860] font-semibold">
                Pagos: {formatCurrency(grandTotalSpentAndPaid)}
              </span>
            </div>
          </div>

          {/* Visual Proportion Bar */}
          <div className="space-y-2">
            <div className="h-5 w-full bg-[#050B1A] rounded-full overflow-hidden flex border border-white/5 p-0.5 shadow-inner">
              {totalGrossRevenue > 0 ? (
                <>
                  <div
                    style={{ width: `${Math.min(100, (grandTotalSpentAndPaid / totalGrossRevenue) * 100)}%` }}
                    className="bg-[#FF3860] h-full rounded-l-full transition-all duration-500"
                    title={`Gastos Pagos: ${formatCurrency(grandTotalSpentAndPaid)} (${Math.round((grandTotalSpentAndPaid / totalGrossRevenue) * 100)}%)`}
                  />
                  {netCashBalance > 0 && (
                    <div
                      style={{ width: `${Math.max(0, (netCashBalance / totalGrossRevenue) * 100)}%` }}
                      className="bg-[#00D1B2] h-full rounded-r-full transition-all duration-500"
                      title={`Saldo Livre: ${formatCurrency(netCashBalance)} (${netMarginPercent}%)`}
                    />
                  )}
                </>
              ) : (
                <div className="w-full bg-slate-800 h-full rounded-full flex items-center justify-center text-[10px] text-slate-500">
                  Sem faturamento lançado neste mês
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 text-xs pt-1">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-[#FF3860] inline-block" />
                <span className="text-slate-300">
                  Gastos Já Pagos: <strong className="text-white font-mono-num">{formatCurrency(grandTotalSpentAndPaid)}</strong>
                  {totalGrossRevenue > 0 && (
                    <span className="text-slate-400 ml-1">({Math.round((grandTotalSpentAndPaid / totalGrossRevenue) * 100)}%)</span>
                  )}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-[#00D1B2] inline-block" />
                <span className="text-slate-300">
                  Saldo Livre Restante: <strong className="text-[#00D1B2] font-mono-num">{formatCurrency(Math.max(0, netCashBalance))}</strong>
                  {totalGrossRevenue > 0 && (
                    <span className="text-slate-400 ml-1">({netMarginPercent}%)</span>
                  )}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* 2-COLUMN GRID: GASTOS POR CATEGORIA & RECEITAS POR APLICATIVO */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* CHART 2: COMPOSIÇÃO DOS GASTOS PAGOS DO MÊS */}
          <div className="bg-[#0E1629] border border-white/5 rounded-2xl p-4 sm:p-5 space-y-4 shadow-xl">
            <div className="flex items-center justify-between">
              <h4 className="text-xs sm:text-sm font-bold uppercase tracking-wider text-slate-200 flex items-center gap-2">
                <PieChart className="w-4 h-4 text-[#FF3860]" />
                Para Onde Foi o Dinheiro (Gastos Pagos)
              </h4>
              <span className="text-xs font-mono-num font-bold text-[#FF3860]">
                {formatCurrency(grandTotalSpentAndPaid)}
              </span>
            </div>

            {categorySpendingBreakdown.length === 0 ? (
              <div className="py-8 text-center text-xs text-slate-500 bg-[#050B1A] rounded-xl border border-white/5 p-4">
                Nenhum pagamento registrado neste mês ainda.
              </div>
            ) : (
              <div className="space-y-3">
                {categorySpendingBreakdown.map((cat) => (
                  <div key={cat.id} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-slate-300 flex items-center gap-1.5">
                        <span>{cat.icon}</span>
                        <span>{cat.label}</span>
                      </span>
                      <div className="flex items-center gap-2 font-mono-num">
                        <span className="font-bold text-white">{formatCurrency(cat.amount)}</span>
                        <span className="text-[11px] text-slate-400">({cat.percentage}%)</span>
                      </div>
                    </div>
                    <div className="h-2 w-full bg-[#050B1A] rounded-full overflow-hidden border border-white/5">
                      <div
                        style={{ width: `${cat.percentage}%` }}
                        className={`h-full rounded-full ${cat.color} transition-all duration-300`}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* CHART 3: ORIGEM DAS RECEITAS POR APLICATIVO */}
          <div className="bg-[#0E1629] border border-white/5 rounded-2xl p-4 sm:p-5 space-y-4 shadow-xl">
            <div className="flex items-center justify-between">
              <h4 className="text-xs sm:text-sm font-bold uppercase tracking-wider text-slate-200 flex items-center gap-2">
                <Car className="w-4 h-4 text-[#00D1B2]" />
                De Onde Veio a Renda (Ganhos por App)
              </h4>
              <span className="text-xs font-mono-num font-bold text-[#00D1B2]">
                {formatCurrency(totalGrossRevenue)}
              </span>
            </div>

            {totalGrossRevenue === 0 ? (
              <div className="py-8 text-center text-xs text-slate-500 bg-[#050B1A] rounded-xl border border-white/5 p-4">
                Nenhuma receita registrada neste mês ainda.
              </div>
            ) : (
              <div className="space-y-3">
                {[
                  { name: 'Uber', amount: revenueByApp.uber, color: 'bg-black border border-white/20', textColor: 'text-white' },
                  { name: '99 App / Pop', amount: revenueByApp.novenove, color: 'bg-amber-500', textColor: 'text-amber-300' },
                  { name: 'inDrive / Outros Apps', amount: revenueByApp.indrive, color: 'bg-emerald-500', textColor: 'text-emerald-300' },
                  { name: 'Particular / Gorjetas', amount: revenueByApp.outros, color: 'bg-cyan-500', textColor: 'text-cyan-300' },
                ].map((app) => {
                  const percent = totalGrossRevenue > 0 ? Math.round((app.amount / totalGrossRevenue) * 100) : 0;
                  return (
                    <div key={app.name} className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold text-slate-300">{app.name}</span>
                        <div className="flex items-center gap-2 font-mono-num">
                          <span className={`font-bold ${app.textColor}`}>{formatCurrency(app.amount)}</span>
                          <span className="text-[11px] text-slate-400">({percent}%)</span>
                        </div>
                      </div>
                      <div className="h-2 w-full bg-[#050B1A] rounded-full overflow-hidden border border-white/5">
                        <div
                          style={{ width: `${percent}%` }}
                          className={`h-full rounded-full ${app.color} transition-all duration-300`}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* CHART 4: EVOLUÇÃO DIÁRIA NO MÊS (TIMELINE BARS) */}
        <div className="bg-[#0E1629] border border-white/5 rounded-2xl p-4 sm:p-5 space-y-4 shadow-xl">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h4 className="text-xs sm:text-sm font-bold uppercase tracking-wider text-slate-200 flex items-center gap-2">
                <Calendar className="w-4 h-4 text-cyan-400" />
                Linha do Tempo Diária no Mês (Entradas vs Custos Diários)
              </h4>
              <p className="text-xs text-slate-400">
                Acompanhe o faturamento e os gastos diários ao longo dos dias do mês.
              </p>
            </div>
            <div className="flex items-center gap-3 text-xs">
              <span className="flex items-center gap-1.5 text-slate-300">
                <span className="w-2.5 h-2.5 rounded-sm bg-[#00D1B2]" /> Entradas
              </span>
              <span className="flex items-center gap-1.5 text-slate-300">
                <span className="w-2.5 h-2.5 rounded-sm bg-[#FF3860]" /> Custos do Dia
              </span>
            </div>
          </div>

          {/* Daily Bar Chart */}
          <div className="overflow-x-auto no-scrollbar pt-4 pb-2">
            <div className="min-w-[620px] h-36 flex items-end justify-between gap-1 px-1 bg-[#050B1A] rounded-xl p-3 border border-white/5">
              {dailyTimelineData.list.map((item) => {
                const incomeHeight = dailyTimelineData.maxDayVal > 0 ? (item.income / dailyTimelineData.maxDayVal) * 100 : 0;
                const costHeight = dailyTimelineData.maxDayVal > 0 ? (item.opCosts / dailyTimelineData.maxDayVal) * 100 : 0;

                return (
                  <div
                    key={item.day}
                    className="flex-1 flex flex-col items-center justify-end h-full group relative cursor-pointer"
                  >
                    {/* Tooltip on hover */}
                    <div className="opacity-0 group-hover:opacity-100 transition-opacity absolute bottom-full mb-2 bg-[#0E1629] border border-white/10 rounded-lg p-2 text-[10px] whitespace-nowrap z-30 shadow-xl pointer-events-none">
                      <div className="font-bold text-white border-b border-white/5 pb-0.5 mb-1">
                        Dia {item.day}/{selectedCycle.split('-')[1]}
                      </div>
                      <div className="text-[#00D1B2]">Entrou: {formatCurrency(item.income)}</div>
                      <div className="text-[#FF3860]">Custos: {formatCurrency(item.opCosts)}</div>
                      <div className="text-cyan-300 font-bold border-t border-white/5 pt-0.5 mt-0.5">
                        Líquido: {formatCurrency(item.net)}
                      </div>
                    </div>

                    {/* Side-by-side or stacked bars */}
                    <div className="w-full flex items-end justify-center gap-0.5 h-[85%]">
                      {/* Income Bar */}
                      <div
                        style={{ height: `${Math.max(item.income > 0 ? 8 : 0, incomeHeight)}%` }}
                        className={`w-1.5 sm:w-2 rounded-t-sm transition-all duration-300 ${item.income > 0 ? 'bg-[#00D1B2]' : 'bg-transparent'}`}
                      />
                      {/* Operational Costs Bar */}
                      <div
                        style={{ height: `${Math.max(item.opCosts > 0 ? 8 : 0, costHeight)}%` }}
                        className={`w-1.5 sm:w-2 rounded-t-sm transition-all duration-300 ${item.opCosts > 0 ? 'bg-[#FF3860]' : 'bg-transparent'}`}
                      />
                    </div>

                    {/* Day label */}
                    <span className={`text-[9px] font-mono-num mt-1 ${item.hasActivity ? 'text-white font-bold' : 'text-slate-600'}`}>
                      {item.day}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* SUB-TABS TO MANAGE: CONTAS E DESPESAS | ENTRADAS DO MÊS | GASTOS DE RUA */}
      <div className="space-y-4">
        <div className="flex items-center gap-2 border-b border-white/5 pb-2">
          <button
            onClick={() => setActiveSubTab('contas')}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer flex items-center gap-2 ${
              activeSubTab === 'contas'
                ? 'bg-[#FF3860]/20 text-[#FF3860] border border-[#FF3860]/40 shadow-sm'
                : 'text-slate-400 hover:text-white bg-[#0E1629]'
            }`}
          >
            <Receipt className="w-4 h-4" />
            <span>Contas & Despesas ({expenses.length})</span>
          </button>

          <button
            onClick={() => setActiveSubTab('entradas')}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer flex items-center gap-2 ${
              activeSubTab === 'entradas'
                ? 'bg-[#00D1B2]/20 text-[#00D1B2] border border-[#00D1B2]/40 shadow-sm'
                : 'text-slate-400 hover:text-white bg-[#0E1629]'
            }`}
          >
            <TrendingUp className="w-4 h-4" />
            <span>Extrato de Entradas ({monthEarnings.length})</span>
          </button>

          <button
            onClick={() => setActiveSubTab('operacionais')}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer flex items-center gap-2 ${
              activeSubTab === 'operacionais'
                ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40 shadow-sm'
                : 'text-slate-400 hover:text-white bg-[#0E1629]'
            }`}
          >
            <Fuel className="w-4 h-4" />
            <span>Gastos Operacionais de Rua</span>
          </button>
        </div>

        {/* TAB 1: CONTAS & DESPESAS (WITH FULL CONTROLS, FILTERS AND PARTIAL/FULL PAYMENT) */}
        {activeSubTab === 'contas' && (
          <div className="space-y-4">
            {/* Filter and Search Bar */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-[#0E1629] border border-white/5 p-3 rounded-xl shadow-md">
              {/* Filter Chips */}
              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar w-full sm:w-auto">
                {[
                  { id: 'all', label: 'Todas' },
                  { id: 'pending', label: 'Pendentes' },
                  { id: 'paid', label: 'Pagas' },
                  { id: 'monthly', label: 'Mensais' },
                  { id: 'annual', label: 'Anuais' },
                  { id: 'unica', label: 'Eventuais / Únicas ⚡' },
                  { id: 'vehicle', label: 'Veículo 🚗' },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveFilter(tab.id as any)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all cursor-pointer border ${
                      activeFilter === tab.id
                        ? 'bg-[#FF3860]/20 text-[#FF3860] border-[#FF3860]/40 shadow-sm shadow-[#FF3860]/20'
                        : 'bg-[#050B1A] border-white/5 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {/* Search input */}
              <div className="w-full sm:w-64">
                <input
                  type="text"
                  placeholder="Buscar conta ou categoria..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-[#050B1A] border border-white/5 rounded-lg px-3 py-1.5 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-[#FF3860]"
                />
              </div>
            </div>

            {/* Expenses Cards Grid */}
            {filteredExpenses.length === 0 ? (
              <div className="py-12 text-center bg-[#0E1629] rounded-2xl border border-white/5 p-6 space-y-3 shadow-xl">
                <Receipt className="w-10 h-10 mx-auto text-slate-600" />
                <h3 className="text-sm font-bold text-slate-300">Nenhuma conta encontrada</h3>
                <p className="text-xs text-slate-500">Tente ajustar seus filtros ou adicione uma nova despesa.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filteredExpenses.map(({ expense: exp, cycleStatus }) => {
                  const nextDue = getNextDueDate(exp.dueDay, exp.frequency, exp.dueMonth, exp.dueYear, simulatedDate);
                  const rel = formatRelativeDays(nextDue.daysRemaining);
                  const paid = cycleStatus.paidAmount;
                  const remaining = cycleStatus.remainingAmount;
                  const isPaid = cycleStatus.isPaid;
                  const [y, m, d] = nextDue.dateStr.split('-');
                  const formattedDate = `${d}/${m}`;

                  return (
                    <div
                      key={exp.id}
                      className="rounded-2xl bg-[#0E1629] border border-white/5 hover:border-slate-700 p-4 sm:p-5 flex flex-col justify-between space-y-3 shadow-xl transition-all"
                    >
                      {/* Header */}
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="flex items-center gap-2">
                            <h3 className="text-sm sm:text-base font-bold text-white">
                              {exp.name}
                            </h3>
                            {isPaid ? (
                              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#00D1B2]/20 text-[#00D1B2] border border-[#00D1B2]/40">
                                Paga no Mês ✅
                              </span>
                            ) : (
                              <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${rel.badgeColor}`}>
                                {rel.text}
                              </span>
                            )}
                          </div>

                          <div className="flex items-center gap-2 text-xs text-slate-400 mt-1">
                            <span className="px-2 py-0.5 rounded bg-[#050B1A] border border-white/5 text-[10px] font-semibold text-cyan-300 flex items-center gap-1">
                              <span>{EXPENSE_CATEGORY_CONFIG[exp.category]?.icon || '🏷️'}</span>
                              <span>{EXPENSE_CATEGORY_CONFIG[exp.category]?.label || exp.category}</span>
                            </span>
                            <span>•</span>
                            <span>
                              Vencimento: <strong className="text-slate-300">{formattedDate}</strong> ({exp.frequency === 'unica' ? 'Única' : exp.frequency === 'anual' ? 'Anual' : 'Mensal'})
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => openEditExpenseModal(exp)}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
                            title="Editar"
                          >
                            <Edit className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => setExpenseToDelete(exp)}
                            className="p-1.5 rounded-lg text-slate-500 hover:text-[#FF3860] hover:bg-[#FF3860]/10 transition-colors cursor-pointer"
                            title="Excluir"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      {/* Values & Notes */}
                      <div className="bg-[#050B1A] rounded-xl p-3 border border-white/5 space-y-1.5">
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-slate-400">Valor Total:</span>
                          <span className="font-bold text-slate-100 font-mono-num">
                            {formatCurrency(exp.amount)}
                          </span>
                        </div>

                        {paid > 0 && (
                          <div className="flex items-center justify-between text-xs">
                            <span className="text-slate-400">Valor Já Pago neste Mês:</span>
                            <span className="font-semibold text-[#00D1B2] font-mono-num">
                              {formatCurrency(paid)}
                            </span>
                          </div>
                        )}

                        {exp.notes && (
                          <p className="text-[11px] text-slate-400 pt-1 border-t border-white/5">
                            💡 {exp.notes}
                          </p>
                        )}
                      </div>

                      {/* Footer Action */}
                      <div className="pt-2 flex items-center justify-between gap-2 border-t border-white/5">
                        <span className="text-xs text-slate-400 font-mono-num">
                          Restante:{' '}
                          <strong className={remaining > 0 ? 'text-amber-300' : 'text-[#00D1B2]'}>
                            {formatCurrency(remaining)}
                          </strong>
                        </span>

                        <button
                          onClick={() => setPartialPaymentTarget({ 
                            type: 'expense', 
                            item: exp, 
                            targetCycle: selectedCycle,
                            targetDate: `${selectedCycle}-${String(exp.dueDay).padStart(2, '0')}`
                          })}
                          className="px-3 py-1.5 rounded-xl bg-[#00D1B2]/20 hover:bg-[#00D1B2]/30 text-[#00D1B2] border border-[#00D1B2]/40 font-bold text-xs transition-all cursor-pointer flex items-center gap-1"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>{isPaid ? 'Novo Pagamento' : 'Dar Baixa / Pagar'}</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* TAB 2: EXTRATO DE ENTRADAS DO MÊS */}
        {activeSubTab === 'entradas' && (
          <div className="bg-[#0E1629] border border-white/5 rounded-2xl p-4 sm:p-5 shadow-xl space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-bold text-white flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-[#00D1B2]" />
                Entradas Registradas em {getMonthLabel(selectedCycle)}
              </h4>
              <button
                onClick={() => setIsAddEarningModalOpen(true)}
                className="px-3 py-1.5 rounded-xl bg-[#00D1B2] text-slate-950 font-bold text-xs transition-all cursor-pointer"
              >
                + Lançar Ganho
              </button>
            </div>

            {monthEarnings.length === 0 ? (
              <div className="py-8 text-center text-xs text-slate-500 bg-[#050B1A] rounded-xl border border-white/5 p-4">
                Nenhuma entrada lançada para este mês ainda.
              </div>
            ) : (
              <div className="divide-y divide-white/5">
                {monthEarnings
                  .sort((a, b) => b.date.localeCompare(a.date))
                  .map((e) => {
                    const [y, m, d] = e.date.split('-');
                    return (
                      <div key={e.id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-white text-sm">
                              Dia {d}/{m}/{y}
                            </span>
                            {e.notes && (
                              <span className="text-[10px] text-slate-400 bg-white/5 px-2 py-0.5 rounded">
                                {e.notes}
                              </span>
                            )}
                          </div>
                          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-400 mt-1">
                            {e.uber > 0 && <span>Uber: <strong className="text-white font-mono-num">{formatCurrency(e.uber)}</strong></span>}
                            {e.novenove > 0 && <span>99: <strong className="text-white font-mono-num">{formatCurrency(e.novenove)}</strong></span>}
                            {e.indrive > 0 && <span>inDrive: <strong className="text-white font-mono-num">{formatCurrency(e.indrive)}</strong></span>}
                            {e.outros > 0 && <span>Outros: <strong className="text-white font-mono-num">{formatCurrency(e.outros)}</strong></span>}
                          </div>
                        </div>

                        <div className="text-right flex items-center justify-between sm:justify-end gap-3">
                          <div>
                            <span className="text-xs text-slate-400 block">Faturamento Bruto</span>
                            <span className="text-sm font-extrabold text-[#00D1B2] font-mono-num block">
                              +{formatCurrency(e.totalGross)}
                            </span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
              </div>
            )}
          </div>
        )}

        {/* TAB 3: GASTOS OPERACIONAIS DE RUA */}
        {activeSubTab === 'operacionais' && (
          <div className="bg-[#0E1629] border border-white/5 rounded-2xl p-4 sm:p-5 shadow-xl space-y-4">
            <h4 className="text-sm font-bold text-white flex items-center gap-2">
              <Fuel className="w-4 h-4 text-amber-400" />
              Gastos Operacionais no Trânsito em {getMonthLabel(selectedCycle)}
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="bg-[#050B1A] border border-white/5 p-3 rounded-xl">
                <span className="text-[10px] text-slate-400 uppercase font-semibold block">Combustível Total</span>
                <span className="text-base font-bold text-amber-300 font-mono-num block mt-1">
                  {formatCurrency(totalOperationalCosts.fuel)}
                </span>
              </div>
              <div className="bg-[#050B1A] border border-white/5 p-3 rounded-xl">
                <span className="text-[10px] text-slate-400 uppercase font-semibold block">Taxas de Aplicativo</span>
                <span className="text-base font-bold text-rose-300 font-mono-num block mt-1">
                  {formatCurrency(totalOperationalCosts.appFees)}
                </span>
              </div>
              <div className="bg-[#050B1A] border border-white/5 p-3 rounded-xl">
                <span className="text-[10px] text-slate-400 uppercase font-semibold block">Alimentação & Pedágio de Rua</span>
                <span className="text-base font-bold text-orange-300 font-mono-num block mt-1">
                  {formatCurrency(totalOperationalCosts.streetCosts)}
                </span>
              </div>
            </div>

            <div className="divide-y divide-white/5 pt-2">
              {monthEarnings
                .filter((e) => (e.fuelCost || 0) + (e.appFeeCost || 0) + (e.otherCosts || 0) > 0)
                .sort((a, b) => b.date.localeCompare(a.date))
                .map((e) => {
                  const [y, m, d] = e.date.split('-');
                  const dailyTotal = (e.fuelCost || 0) + (e.appFeeCost || 0) + (e.otherCosts || 0);
                  return (
                    <div key={e.id} className="py-2.5 flex items-center justify-between text-xs">
                      <div>
                        <span className="font-bold text-white">Dia {d}/{m}/{y}</span>
                        <div className="flex items-center gap-3 text-slate-400 text-[11px] mt-0.5">
                          {e.fuelCost > 0 && <span>Combustível: {formatCurrency(e.fuelCost)}</span>}
                          {e.appFeeCost > 0 && <span>Taxa: {formatCurrency(e.appFeeCost)}</span>}
                          {e.otherCosts > 0 && <span>Alimentação/Pedágio: {formatCurrency(e.otherCosts)}</span>}
                        </div>
                      </div>
                      <span className="font-bold text-[#FF3860] font-mono-num">
                        -{formatCurrency(dailyTotal)}
                      </span>
                    </div>
                  );
                })}
            </div>
          </div>
        )}
      </div>

      {/* In-App Delete Confirmation Modal */}
      {expenseToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-[#0E1629] border border-[#FF3860]/30 rounded-2xl p-5 w-full max-w-md shadow-2xl space-y-4">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-[#FF3860]/15 text-[#FF3860] border border-[#FF3860]/30 shrink-0">
                <Trash2 className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-base font-bold text-white">
                  Excluir Despesa?
                </h4>
                <p className="text-xs text-slate-400">
                  Esta ação removerá a conta permanentemente
                </p>
              </div>
            </div>

            <p className="text-sm text-slate-200 bg-[#050B1A] p-3 rounded-xl border border-white/5">
              Tem certeza que deseja excluir <strong className="text-white">"{expenseToDelete.name}"</strong>?
              As metas de faturamento e os gráficos do mês serão recalculados.
            </p>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setExpenseToDelete(null)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={() => {
                  deleteExpense(expenseToDelete.id);
                  setExpenseToDelete(null);
                }}
                className="px-4 py-2 rounded-xl bg-[#FF3860] hover:bg-[#e03153] text-white text-xs font-bold transition-all shadow-md shadow-[#FF3860]/20 flex items-center gap-1.5 cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
                <span>Sim, Excluir</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
