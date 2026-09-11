import React, { useState, useMemo } from 'react';
import { useFinancial } from '../context/FinancialContext';
import { 
  BarChart3, 
  TrendingUp, 
  TrendingDown,
  Fuel, 
  Clock, 
  Navigation, 
  DollarSign, 
  Download, 
  Upload, 
  RotateCcw, 
  Trash2, 
  Edit,
  Sparkles,
  Plus,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Filter,
  PieChart,
  Lightbulb,
  Share2,
  CheckCircle2,
  AlertCircle,
  Car,
  Receipt,
  Utensils,
  CreditCard as CardIcon,
  Layers,
  ArrowUpRight,
  ArrowDownRight,
  Wifi,
  Home,
  ShieldCheck,
  Smartphone,
  Wrench,
  Percent,
  Copy,
  Check
} from 'lucide-react';
import { formatCurrency, formatShortDateBR, getObligationCycleStatus } from '../utils/dateUtils';
import { DailyEarning, Expense, CreditCard, ExpenseStatus, EXPENSE_CATEGORY_CONFIG, ExpenseCategory } from '../types';

export const HistoryView: React.FC = () => {
  const {
    dailyEarnings,
    expenses,
    creditCards,
    profile,
    setIsAddEarningModalOpen,
    deleteDailyEarning,
    resetToDefaultData,
    exportDataJson,
    importDataJson,
    setSimulatedDate,
    simulatedDate,
  } = useFinancial();

  // Active view tab in History
  const [activeHistoryTab, setActiveHistoryTab] = useState<'dre' | 'itemized' | 'improvements' | 'daily'>('dre');

  // Month filtering
  // Extract all distinct months (YYYY-MM) from dailyEarnings and simulatedDate
  const availableMonths = useMemo(() => {
    const monthsSet = new Set<string>();
    const currentMonth = (simulatedDate || new Date().toISOString().slice(0, 10)).slice(0, 7);
    monthsSet.add(currentMonth);

    dailyEarnings.forEach((earn) => {
      if (earn.date && earn.date.length >= 7) {
        monthsSet.add(earn.date.slice(0, 7));
      }
    });

    // Also add current calendar year months that have context
    const currentYear = new Date().getFullYear();
    for (let m = 1; m <= 12; m++) {
      const mStr = `${currentYear}-${String(m).padStart(2, '0')}`;
      // Add if within reasonable range
      if (mStr <= `${currentYear + 1}-12`) {
        // keep available
      }
    }

    const sorted = Array.from(monthsSet).sort().reverse();
    return sorted;
  }, [dailyEarnings, simulatedDate]);

  // Selected month state (default to current month of simulatedDate or 'all')
  const defaultMonth = (simulatedDate || new Date().toISOString().slice(0, 10)).slice(0, 7);
  const [selectedMonth, setSelectedMonth] = useState<string>(defaultMonth); // 'YYYY-MM' or 'all'

  const [importText, setImportText] = useState('');
  const [showImportBox, setShowImportBox] = useState(false);
  const [copiedReport, setCopiedReport] = useState(false);

  // Month navigation helper
  const handlePrevMonth = () => {
    if (selectedMonth === 'all') {
      if (availableMonths.length > 0) setSelectedMonth(availableMonths[0]);
      return;
    }
    const [y, m] = selectedMonth.split('-').map(Number);
    const prevDate = new Date(y, m - 2, 1);
    const prevStr = `${prevDate.getFullYear()}-${String(prevDate.getMonth() + 1).padStart(2, '0')}`;
    setSelectedMonth(prevStr);
  };

  const handleNextMonth = () => {
    if (selectedMonth === 'all') {
      if (availableMonths.length > 0) setSelectedMonth(availableMonths[0]);
      return;
    }
    const [y, m] = selectedMonth.split('-').map(Number);
    const nextDate = new Date(y, m, 1);
    const nextStr = `${nextDate.getFullYear()}-${String(nextDate.getMonth() + 1).padStart(2, '0')}`;
    setSelectedMonth(nextStr);
  };

  // Filter daily earnings by selected month
  const filteredEarnings = useMemo(() => {
    if (selectedMonth === 'all') {
      return [...dailyEarnings].sort((a, b) => b.date.localeCompare(a.date));
    }
    return dailyEarnings
      .filter((e) => e.date.startsWith(selectedMonth))
      .sort((a, b) => b.date.localeCompare(a.date));
  }, [dailyEarnings, selectedMonth]);

  // Format month name for display (e.g. "Agosto de 2026")
  const getMonthDisplayName = (monthStr: string) => {
    if (monthStr === 'all') return 'Todo o Período (Todos os Meses)';
    const [y, m] = monthStr.split('-').map(Number);
    const monthNames = [
      'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
      'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
    ];
    return `${monthNames[m - 1] || ''} de ${y}`;
  };

  // ==========================================
  // AGGREGATE CALCULATIONS FOR SELECTED PERIOD
  // ==========================================

  // 1. Operational Earnings from Daily Logs
  let totalUber = 0;
  let total99 = 0;
  let totalIndrive = 0;
  let totalIfoodOutros = 0;
  let totalGross = 0;

  let totalFuelCost = 0;
  let totalAppFees = 0;
  let totalOtherOperationalCosts = 0;
  let totalOperationalCosts = 0;
  let totalNetOperational = 0;

  let totalHours = 0;
  let totalKm = 0;
  let totalRides = 0;
  let daysWorkedCount = filteredEarnings.length;

  for (const item of filteredEarnings) {
    totalUber += item.uber || 0;
    total99 += item.novenove || 0;
    totalIndrive += item.indrive || 0;
    totalIfoodOutros += (item.ifood || 0) + (item.outros || 0);
    totalGross += item.totalGross || 0;

    totalFuelCost += item.fuelCost || 0;
    totalAppFees += item.appFeeCost || 0;
    totalOtherOperationalCosts += item.otherCosts || 0;
    totalOperationalCosts += item.totalCosts || 0;
    totalNetOperational += item.netProfit || 0;

    totalHours += item.hoursWorked || 0;
    totalKm += item.kmDriven || 0;
    totalRides += item.ridesCount || 0;
  }

  // 2. Fixed & Recurring Expenses for the selected cycle
  // If a specific month is selected, compute what was paid / due in this cycle
  const selectedCycle = selectedMonth === 'all' ? defaultMonth : selectedMonth;
  const [cycleYear, cycleMonth] = selectedCycle.split('-').map(Number);

  interface ItemizedCostItem {
    id: string;
    name: string;
    category: string;
    type: 'operacional' | 'fixa' | 'cartao';
    amount: number;
    paidAmount: number;
    status: ExpenseStatus | 'operacional';
    iconType?: string;
  }

  const fixedExpensesDetails: ItemizedCostItem[] = useMemo(() => {
    const list: ItemizedCostItem[] = [];

    expenses.forEach((exp) => {
      // Check if expense applies to this month
      let applies = false;
      if (selectedMonth === 'all') {
        applies = true;
      } else if (exp.frequency === 'mensal') {
        applies = true;
      } else if (exp.frequency === 'anual' && exp.dueMonth === cycleMonth) {
        applies = true;
      } else if (exp.frequency === 'unica' && exp.dueMonth === cycleMonth && exp.dueYear === cycleYear) {
        applies = true;
      } else if (exp.lastPaidDate && exp.lastPaidDate.startsWith(selectedCycle)) {
        applies = true;
      }

      if (applies) {
        const cycleStatus = getObligationCycleStatus(exp, selectedCycle, exp.amount);
        list.push({
          id: exp.id,
          name: exp.name,
          category: EXPENSE_CATEGORY_CONFIG[exp.category as ExpenseCategory]?.label || exp.category || 'Geral',
          type: 'fixa',
          amount: exp.amount,
          paidAmount: cycleStatus.paidAmount,
          status: cycleStatus.status,
        });
      }
    });

    return list;
  }, [expenses, selectedMonth, selectedCycle, cycleMonth, cycleYear]);

  // 3. Credit Cards for the selected cycle
  const creditCardsDetails: ItemizedCostItem[] = useMemo(() => {
    return creditCards.map((card) => {
      const cycleStatus = getObligationCycleStatus(card, selectedCycle, card.currentInvoice);
      return {
        id: card.id,
        name: `Cartão ${card.name}`,
        category: 'Cartão de Crédito',
        type: 'cartao',
        amount: card.currentInvoice,
        paidAmount: cycleStatus.paidAmount,
        status: cycleStatus.status,
      };
    });
  }, [creditCards, selectedCycle]);

  // Sum totals of fixed expenses & cards
  const totalFixedExpensesDue = fixedExpensesDetails.reduce((acc, curr) => acc + curr.amount, 0);
  const totalFixedExpensesPaid = fixedExpensesDetails.reduce((acc, curr) => acc + curr.paidAmount, 0);

  const totalCardsDue = creditCardsDetails.reduce((acc, curr) => acc + curr.amount, 0);
  const totalCardsPaid = creditCardsDetails.reduce((acc, curr) => acc + curr.paidAmount, 0);

  const totalBillsDue = totalFixedExpensesDue + totalCardsDue;
  const totalBillsPaid = totalFixedExpensesPaid + totalCardsPaid;

  // GRAND TOTAL OF ALL COSTS (Operational + Bills)
  const grandTotalCosts = totalOperationalCosts + totalBillsDue;
  const grandTotalCostsPaid = totalOperationalCosts + totalBillsPaid;

  // REAL FINAL NET PROFIT (Bruto - Todos os Custos)
  const finalRealNetProfit = totalGross - grandTotalCosts;
  const realNetMarginPercent = totalGross > 0 ? Math.round((finalRealNetProfit / totalGross) * 100) : 0;
  const operationalMarginPercent = totalGross > 0 ? Math.round((totalNetOperational / totalGross) * 100) : 0;

  // Performance averages
  const averageHourlyGross = totalHours > 0 ? totalGross / totalHours : 0;
  const averageHourlyNet = totalHours > 0 ? finalRealNetProfit / totalHours : 0;
  const averagePerKmGross = totalKm > 0 ? totalGross / totalKm : 0;
  const averageCostPerKm = totalKm > 0 ? totalOperationalCosts / totalKm : 0;
  const averagePerDayGross = daysWorkedCount > 0 ? totalGross / daysWorkedCount : 0;
  const averagePerDayNet = daysWorkedCount > 0 ? finalRealNetProfit / daysWorkedCount : 0;

  // Fuel efficiency metric
  const fuelPercentOfGross = totalGross > 0 ? Math.round((totalFuelCost / totalGross) * 100) : 0;

  // Best App of the month
  const appsRanking = [
    { name: 'Uber', amount: totalUber, color: 'text-slate-200', bg: 'bg-slate-700' },
    { name: '99 App', amount: total99, color: 'text-amber-400', bg: 'bg-amber-500' },
    { name: 'inDrive / Particular', amount: totalIndrive, color: 'text-cyan-400', bg: 'bg-cyan-500' },
    { name: 'iFood / Outros', amount: totalIfoodOutros, color: 'text-rose-400', bg: 'bg-rose-500' },
  ].sort((a, b) => b.amount - a.amount);

  const topApp = appsRanking[0];

  // Group all itemized costs for the itemized list
  const allItemizedCosts = useMemo(() => {
    const items: {
      name: string;
      category: string;
      amount: number;
      percentageOfTotal: number;
      type: 'combustivel' | 'taxa_app' | 'comida_rua' | 'fixa' | 'cartao';
      icon: any;
      color: string;
    }[] = [];

    if (totalFuelCost > 0) {
      items.push({
        name: 'Combustível / Recarga Elétrica',
        category: 'Operacional (Turno)',
        amount: totalFuelCost,
        percentageOfTotal: grandTotalCosts > 0 ? Math.round((totalFuelCost / grandTotalCosts) * 100) : 0,
        type: 'combustivel',
        icon: Fuel,
        color: 'text-amber-400 bg-amber-500/15 border-amber-500/30',
      });
    }

    if (totalAppFees > 0) {
      items.push({
        name: 'Taxas da Uber / 99',
        category: 'Operacional (Taxas)',
        amount: totalAppFees,
        percentageOfTotal: grandTotalCosts > 0 ? Math.round((totalAppFees / grandTotalCosts) * 100) : 0,
        type: 'taxa_app',
        icon: Percent,
        color: 'text-rose-400 bg-rose-500/15 border-rose-500/30',
      });
    }

    if (totalOtherOperationalCosts > 0) {
      items.push({
        name: 'Alimentação de Rua / Pedágios / Outros',
        category: 'Operacional (Turno)',
        amount: totalOtherOperationalCosts,
        percentageOfTotal: grandTotalCosts > 0 ? Math.round((totalOtherOperationalCosts / grandTotalCosts) * 100) : 0,
        type: 'comida_rua',
        icon: Utensils,
        color: 'text-orange-400 bg-orange-500/15 border-orange-500/30',
      });
    }

    // Add fixed expenses
    fixedExpensesDetails.forEach((exp) => {
      if (exp.amount > 0) {
        items.push({
          name: exp.name,
          category: EXPENSE_CATEGORY_CONFIG[exp.category as ExpenseCategory]?.label || exp.category,
          amount: exp.amount,
          percentageOfTotal: grandTotalCosts > 0 ? Math.round((exp.amount / grandTotalCosts) * 100) : 0,
          type: 'fixa',
          icon: exp.category.toLowerCase().includes('internet') ? Wifi :
                exp.category.toLowerCase().includes('carro') || exp.category.toLowerCase().includes('veículo') ? Car :
                exp.category.toLowerCase().includes('seguro') ? ShieldCheck :
                exp.category.toLowerCase().includes('celular') ? Smartphone :
                exp.category.toLowerCase().includes('casa') || exp.category.toLowerCase().includes('moradia') ? Home :
                Receipt,
          color: 'text-cyan-400 bg-cyan-500/15 border-cyan-500/30',
        });
      }
    });

    // Add cards
    creditCardsDetails.forEach((card) => {
      if (card.amount > 0) {
        items.push({
          name: card.name,
          category: 'Fatura de Cartão',
          amount: card.amount,
          percentageOfTotal: grandTotalCosts > 0 ? Math.round((card.amount / grandTotalCosts) * 100) : 0,
          type: 'cartao',
          icon: CardIcon,
          color: 'text-purple-400 bg-purple-500/15 border-purple-500/30',
        });
      }
    });

    return items.sort((a, b) => b.amount - a.amount);
  }, [totalFuelCost, totalAppFees, totalOtherOperationalCosts, fixedExpensesDetails, creditCardsDetails, grandTotalCosts]);

  // Top Cost Driver
  const topCostItem = allItemizedCosts[0];

  // Generate copyable WhatsApp text summary
  const handleCopyReport = () => {
    const text = `📊 *CPMA - Relatório Financeiro (${getMonthDisplayName(selectedMonth)})*

💰 *Ganhos & Faturamento:*
• Uber: ${formatCurrency(totalUber)} (${totalGross > 0 ? Math.round((totalUber / totalGross) * 100) : 0}%)
• 99 App: ${formatCurrency(total99)} (${totalGross > 0 ? Math.round((total99 / totalGross) * 100) : 0}%)
• inDrive/Particular: ${formatCurrency(totalIndrive)}
• iFood/Outros: ${formatCurrency(totalIfoodOutros)}
👉 *Faturamento Bruto:* ${formatCurrency(totalGross)}

🔻 *Custos Operacionais de Rua:*
• Combustível/Energia: ${formatCurrency(totalFuelCost)} (${fuelPercentOfGross}% do faturamento)
• Taxas de Apps: ${formatCurrency(totalAppFees)}
• Alimentação/Pedágios: ${formatCurrency(totalOtherOperationalCosts)}
👉 *Total Custos de Turno:* ${formatCurrency(totalOperationalCosts)}

📋 *Contas Fixas & Cartões do Mês:*
• Despesas Cadastradas: ${formatCurrency(totalFixedExpensesDue)}
• Faturas de Cartão: ${formatCurrency(totalCardsDue)}
👉 *Total Contas:* ${formatCurrency(totalBillsDue)}

✨ *TOTAL GERAL DE CUSTOS:* ${formatCurrency(grandTotalCosts)}
🚀 *LUCRO LÍQUIDO REAL:* ${formatCurrency(finalRealNetProfit)} (Margem Real: ${realNetMarginPercent}%)

⏱️ *Produtividade:*
• Dias Trabalhados: ${daysWorkedCount} dias
• Horas Online: ${totalHours.toFixed(1)}h (Média: ${formatCurrency(averageHourlyGross)}/h)
• KM Rodados: ${totalKm} km (Média: ${formatCurrency(averagePerKmGross)}/km)

_Gerado pelo CPMA Controle Financeiro_`;

    navigator.clipboard.writeText(text);
    setCopiedReport(true);
    setTimeout(() => setCopiedReport(false), 3000);
  };

  const handleExport = () => {
    const jsonStr = exportDataJson();
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `backup_cpma_${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImport = () => {
    if (!importText.trim()) return;
    const success = importDataJson(importText);
    if (success) {
      alert('✅ Dados importados com sucesso!');
      setShowImportBox(false);
      setImportText('');
    } else {
      alert('❌ Erro ao importar arquivo JSON. Verifique o formato dos dados.');
    }
  };

  return (
    <div className="space-y-6 pb-24">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[#0E1629] border border-[#00D1B2]/30 rounded-2xl p-4 sm:p-5 shadow-xl">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-xl bg-[#00D1B2]/15 text-[#00D1B2] border border-[#00D1B2]/30">
            <BarChart3 className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-lg sm:text-xl font-bold text-white tracking-tight">
              Histórico & Relatórios de Desempenho
            </h2>
            <p className="text-xs text-slate-400">
              Analise faturamento, detalhamento de cada custo/lucro e descubra como lucrar mais no próximo mês.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleCopyReport}
            className="px-3.5 py-2.5 rounded-xl bg-[#050B1A] hover:bg-slate-800 text-slate-200 border border-white/10 font-semibold text-xs transition-all flex items-center gap-1.5 cursor-pointer"
            title="Copiar Resumo para WhatsApp"
          >
            {copiedReport ? <Check className="w-4 h-4 text-[#00D1B2]" /> : <Share2 className="w-4 h-4 text-cyan-400" />}
            <span>{copiedReport ? 'Copiado!' : 'Relatório WhatsApp'}</span>
          </button>

          <button
            onClick={() => setIsAddEarningModalOpen(true)}
            className="px-4 py-2.5 rounded-xl bg-[#00D1B2] hover:bg-[#00c4a7] text-slate-950 font-bold text-xs sm:text-sm transition-all shadow-md shadow-[#00D1B2]/20 flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4 stroke-[3]" />
            <span>Lançar Turno</span>
          </button>
        </div>
      </div>

      {/* Month Filter Selector Bar */}
      <div className="bg-[#0E1629] border border-white/10 rounded-2xl p-3.5 sm:p-4 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Calendar className="w-5 h-5 text-[#00D1B2] shrink-0" />
          <span className="text-xs font-bold text-slate-300 uppercase tracking-wider">Período de Análise:</span>
        </div>

        <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap">
          <button
            onClick={handlePrevMonth}
            className="p-2 rounded-xl bg-[#050B1A] hover:bg-slate-800 border border-white/5 text-slate-300 transition-colors cursor-pointer"
            title="Mês Anterior"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <select
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
            className="bg-[#050B1A] border border-white/10 text-white font-bold text-xs sm:text-sm rounded-xl px-3.5 py-2 focus:outline-none focus:border-[#00D1B2] cursor-pointer min-w-[200px]"
          >
            <option value="all">📅 Todo o Período (Todos os registros)</option>
            {availableMonths.map((m) => (
              <option key={m} value={m}>
                {getMonthDisplayName(m)}
              </option>
            ))}
          </select>

          <button
            onClick={handleNextMonth}
            className="p-2 rounded-xl bg-[#050B1A] hover:bg-slate-800 border border-white/5 text-slate-300 transition-colors cursor-pointer"
            title="Próximo Mês"
          >
            <ChevronRight className="w-4 h-4" />
          </button>

          {selectedMonth !== defaultMonth && (
            <button
              onClick={() => setSelectedMonth(defaultMonth)}
              className="text-[11px] text-[#00D1B2] hover:underline font-semibold px-2 py-1 cursor-pointer"
            >
              Voltar para Mês Atual
            </button>
          )}
        </div>

        <div className="flex items-center gap-3 text-xs text-slate-400">
          <span className="px-2.5 py-1 rounded-lg bg-[#050B1A] border border-white/5 font-mono-num text-slate-300">
            <strong>{daysWorkedCount}</strong> dias trabalhados
          </span>
          <span className="px-2.5 py-1 rounded-lg bg-[#050B1A] border border-white/5 font-mono-num text-slate-300">
            <strong>{totalHours.toFixed(1)}h</strong> rodadas
          </span>
        </div>
      </div>

      {/* Main KPI Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {/* Faturamento Bruto */}
        <div className="bg-[#0E1629] border border-white/5 rounded-2xl p-4 space-y-1.5 shadow-lg relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase text-slate-400 flex items-center gap-1">
              <DollarSign className="w-3.5 h-3.5 text-[#00D1B2]" />
              Faturamento Bruto
            </span>
            <span className="text-[10px] text-[#00D1B2] bg-[#00D1B2]/10 px-2 py-0.5 rounded-full font-bold">
              {daysWorkedCount > 0 ? `${formatCurrency(averagePerDayGross)}/dia` : 'R$ 0'}
            </span>
          </div>
          <span className="text-lg sm:text-2xl font-extrabold text-white font-mono-num block">
            {formatCurrency(totalGross)}
          </span>
          <span className="text-[11px] text-slate-400 block truncate">
            Top: <strong className="text-white">{topApp ? `${topApp.name} (${formatCurrency(topApp.amount)})` : 'Nenhum'}</strong>
          </span>
        </div>

        {/* Custos Totais de Tudo */}
        <div className="bg-[#0E1629] border border-[#FF3860]/20 rounded-2xl p-4 space-y-1.5 shadow-lg relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase text-slate-400 flex items-center gap-1">
              <TrendingDown className="w-3.5 h-3.5 text-[#FF3860]" />
              Custos Totais (Tudo)
            </span>
            <span className="text-[10px] text-[#FF3860] bg-[#FF3860]/10 px-2 py-0.5 rounded-full font-bold">
              {totalGross > 0 ? `${Math.round((grandTotalCosts / totalGross) * 100)}% bruto` : '-'}
            </span>
          </div>
          <span className="text-lg sm:text-2xl font-extrabold text-[#FF3860] font-mono-num block">
            {formatCurrency(grandTotalCosts)}
          </span>
          <span className="text-[11px] text-slate-400 block truncate">
            Rua: <strong className="text-slate-300">{formatCurrency(totalOperationalCosts)}</strong> • Contas: <strong className="text-slate-300">{formatCurrency(totalBillsDue)}</strong>
          </span>
        </div>

        {/* Lucro Líquido Real de Bolso */}
        <div className="bg-[#0E1629] border border-[#00D1B2]/25 rounded-2xl p-4 space-y-1.5 shadow-lg relative overflow-hidden bg-gradient-to-br from-[#0E1629] to-[#00D1B2]/5">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase text-slate-400 flex items-center gap-1">
              <TrendingUp className="w-3.5 h-3.5 text-[#00D1B2]" />
              Lucro Líquido Livre
            </span>
            <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
              finalRealNetProfit >= 0 ? 'text-[#00D1B2] bg-[#00D1B2]/10' : 'text-[#FF3860] bg-[#FF3860]/10'
            }`}>
              {realNetMarginPercent}% margem real
            </span>
          </div>
          <span className={`text-lg sm:text-2xl font-extrabold font-mono-num block ${
            finalRealNetProfit >= 0 ? 'text-[#00D1B2]' : 'text-[#FF3860]'
          }`}>
            {formatCurrency(finalRealNetProfit)}
          </span>
          <span className="text-[11px] text-slate-400 block">
            Livre no bolso: <strong className="text-slate-200">{formatCurrency(averagePerDayNet)}/dia</strong>
          </span>
        </div>

        {/* Rendimento por Hora & KM */}
        <div className="bg-[#0E1629] border border-white/5 rounded-2xl p-4 space-y-1.5 shadow-lg">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase text-slate-400 flex items-center gap-1">
              <Clock className="w-3.5 h-3.5 text-cyan-400" />
              Eficiência / Hora
            </span>
            <span className="text-[10px] text-cyan-300 bg-cyan-500/10 px-2 py-0.5 rounded-full font-bold">
              {totalKm > 0 ? `${formatCurrency(averagePerKmGross)}/km` : '-'}
            </span>
          </div>
          <span className="text-lg sm:text-2xl font-extrabold text-cyan-300 font-mono-num block">
            {formatCurrency(averageHourlyGross)}
            <span className="text-xs font-normal text-slate-400">/h</span>
          </span>
          <span className="text-[11px] text-slate-400 block truncate">
            Líquido: <strong className="text-cyan-200">{formatCurrency(averageHourlyNet)}/h</strong> • Custo: <strong className="text-rose-400">{formatCurrency(averageCostPerKm)}/km</strong>
          </span>
        </div>
      </div>

      {/* Navigation Sub-Tabs */}
      <div className="flex items-center gap-2 p-1.5 bg-[#050B1A] border border-white/5 rounded-2xl overflow-x-auto">
        <button
          onClick={() => setActiveHistoryTab('dre')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-xs sm:text-sm whitespace-nowrap transition-all cursor-pointer ${
            activeHistoryTab === 'dre'
              ? 'bg-[#00D1B2] text-slate-950 shadow-md shadow-[#00D1B2]/20'
              : 'text-slate-400 hover:text-white hover:bg-[#0E1629]'
          }`}
        >
          <BarChart3 className="w-4 h-4" />
          <span>Resumo & DRE do Mês</span>
        </button>

        <button
          onClick={() => setActiveHistoryTab('itemized')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-xs sm:text-sm whitespace-nowrap transition-all cursor-pointer ${
            activeHistoryTab === 'itemized'
              ? 'bg-[#00D1B2] text-slate-950 shadow-md shadow-[#00D1B2]/20'
              : 'text-slate-400 hover:text-white hover:bg-[#0E1629]'
          }`}
        >
          <Receipt className="w-4 h-4" />
          <span>Custos & Lucros Item por Item</span>
        </button>

        <button
          onClick={() => setActiveHistoryTab('improvements')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-xs sm:text-sm whitespace-nowrap transition-all cursor-pointer ${
            activeHistoryTab === 'improvements'
              ? 'bg-[#00D1B2] text-slate-950 shadow-md shadow-[#00D1B2]/20'
              : 'text-slate-400 hover:text-white hover:bg-[#0E1629]'
          }`}
        >
          <Lightbulb className="w-4 h-4 text-amber-400" />
          <span>Melhorias para o Próximo Mês</span>
        </button>

        <button
          onClick={() => setActiveHistoryTab('daily')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-xs sm:text-sm whitespace-nowrap transition-all cursor-pointer ${
            activeHistoryTab === 'daily'
              ? 'bg-[#00D1B2] text-slate-950 shadow-md shadow-[#00D1B2]/20'
              : 'text-slate-400 hover:text-white hover:bg-[#0E1629]'
          }`}
        >
          <Calendar className="w-4 h-4" />
          <span>Lançamentos Diários ({filteredEarnings.length})</span>
        </button>
      </div>

      {/* ========================================================================= */}
      {/* TAB 1: RESUMO & DRE DO MÊS                                                */}
      {/* ========================================================================= */}
      {activeHistoryTab === 'dre' && (
        <div className="space-y-6">
          {/* Demonstração do Resultado do Mês (DRE) */}
          <div className="bg-[#0E1629] border border-white/5 rounded-2xl p-4 sm:p-6 space-y-5 shadow-xl">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-white/5 pb-4">
              <div>
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <PieChart className="w-5 h-5 text-[#00D1B2]" />
                  Demonstração Financeira Consolidada — {getMonthDisplayName(selectedMonth)}
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Visão completa de quanto entrou, todos os custos discriminados e o lucro líquido que realmente sobrou.
                </p>
              </div>
              <div className="text-right">
                <span className="text-xs text-slate-400 block">Margem Líquida Real</span>
                <span className="text-sm font-bold text-[#00D1B2]">{realNetMarginPercent}% do Bruto</span>
              </div>
            </div>

            {/* DRE Rows */}
            <div className="space-y-3 font-mono-num text-xs sm:text-sm">
              {/* 1. (+) Faturamento Bruto */}
              <div className="p-3.5 rounded-xl bg-[#050B1A] border border-white/5 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-[#00D1B2]/15 text-[#00D1B2] flex items-center justify-center font-bold text-sm">
                    (+)
                  </div>
                  <div>
                    <span className="font-bold text-white block">Faturamento Bruto Total</span>
                    <span className="text-[11px] text-slate-400 font-sans">
                      Soma de Uber ({formatCurrency(totalUber)}), 99 ({formatCurrency(total99)}), inDrive ({formatCurrency(totalIndrive)}) e outros
                    </span>
                  </div>
                </div>
                <span className="text-base sm:text-lg font-extrabold text-white">
                  {formatCurrency(totalGross)}
                </span>
              </div>

              {/* 2. (-) Custos Operacionais de Rua */}
              <div className="p-3.5 rounded-xl bg-[#050B1A] border border-white/5 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-amber-500/15 text-amber-400 flex items-center justify-center font-bold text-sm">
                    (-)
                  </div>
                  <div>
                    <span className="font-bold text-slate-200 block">Custos Operacionais de Turno (Rua)</span>
                    <span className="text-[11px] text-slate-400 font-sans">
                      Combustível ({formatCurrency(totalFuelCost)}) + Taxas Apps ({formatCurrency(totalAppFees)}) + Alimentação/Pedágios ({formatCurrency(totalOtherOperationalCosts)})
                    </span>
                  </div>
                </div>
                <span className="text-base font-bold text-amber-400">
                  -{formatCurrency(totalOperationalCosts)}
                </span>
              </div>

              {/* Subtotal: Lucro Operacional de Rua */}
              <div className="p-2.5 rounded-xl bg-[#0E1629] border border-white/5 flex items-center justify-between text-xs text-slate-300">
                <span className="font-sans font-semibold text-slate-400 pl-11">
                  (=) Lucro Operacional dos Turnos (Margem: {operationalMarginPercent}%)
                </span>
                <span className="font-bold text-slate-200">
                  {formatCurrency(totalNetOperational)}
                </span>
              </div>

              {/* 3. (-) Contas Fixas & Despesas do Mês */}
              <div className="p-3.5 rounded-xl bg-[#050B1A] border border-white/5 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-rose-500/15 text-[#FF3860] flex items-center justify-center font-bold text-sm">
                    (-)
                  </div>
                  <div>
                    <span className="font-bold text-slate-200 block">Contas Fixas & Despesas Pessoais/Veículo</span>
                    <span className="text-[11px] text-slate-400 font-sans">
                      Internet, Seguro, Parcela do Carro, Celular, Moradia ({fixedExpensesDetails.length} despesas)
                    </span>
                  </div>
                </div>
                <span className="text-base font-bold text-[#FF3860]">
                  -{formatCurrency(totalFixedExpensesDue)}
                </span>
              </div>

              {/* 4. (-) Faturas de Cartões de Crédito */}
              {totalCardsDue > 0 && (
                <div className="p-3.5 rounded-xl bg-[#050B1A] border border-white/5 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-purple-500/15 text-purple-400 flex items-center justify-center font-bold text-sm">
                      (-)
                    </div>
                    <div>
                      <span className="font-bold text-slate-200 block">Faturas de Cartões de Crédito</span>
                      <span className="text-[11px] text-slate-400 font-sans">
                        {creditCardsDetails.map(c => c.name).join(', ')}
                      </span>
                    </div>
                  </div>
                  <span className="text-base font-bold text-purple-400">
                    -{formatCurrency(totalCardsDue)}
                  </span>
                </div>
              )}

              {/* RESULTADO FINAL: Lucro Líquido Real */}
              <div className={`p-4 rounded-xl border flex items-center justify-between ${
                finalRealNetProfit >= 0
                  ? 'bg-[#00D1B2]/10 border-[#00D1B2]/40 text-[#00D1B2]'
                  : 'bg-[#FF3860]/10 border-[#FF3860]/40 text-[#FF3860]'
              }`}>
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-white/10 flex items-center justify-center font-extrabold text-base">
                    (=)
                  </div>
                  <div>
                    <span className="font-extrabold text-white text-sm sm:text-base block font-sans">
                      LUCRO LÍQUIDO REAL (LIVRE NO BOLSO)
                    </span>
                    <span className="text-xs text-slate-300 font-sans">
                      Valor após pagar todos os custos de combustível, taxas, contas, parcelas e cartões.
                    </span>
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-lg sm:text-2xl font-black block">
                    {formatCurrency(finalRealNetProfit)}
                  </span>
                  <span className="text-[11px] font-sans font-bold text-slate-300">
                    {realNetMarginPercent}% de margem livre
                  </span>
                </div>
              </div>
            </div>

            {/* Visual Balance Bar */}
            <div className="space-y-2 pt-2">
              <div className="flex items-center justify-between text-xs text-slate-400 font-medium">
                <span>Composição do Faturamento Bruto ({formatCurrency(totalGross)})</span>
                <span>100%</span>
              </div>
              <div className="h-4 w-full bg-[#050B1A] rounded-full overflow-hidden flex border border-white/5 p-0.5">
                {totalGross > 0 ? (
                  <>
                    <div
                      style={{ width: `${Math.max(0, Math.min(100, (totalFuelCost / totalGross) * 100))}%` }}
                      className="bg-amber-500 h-full rounded-l-full"
                      title={`Combustível: ${formatCurrency(totalFuelCost)} (${Math.round((totalFuelCost / totalGross) * 100)}%)`}
                    />
                    <div
                      style={{ width: `${Math.max(0, Math.min(100, (totalAppFees / totalGross) * 100))}%` }}
                      className="bg-rose-500 h-full"
                      title={`Taxas Apps: ${formatCurrency(totalAppFees)} (${Math.round((totalAppFees / totalGross) * 100)}%)`}
                    />
                    <div
                      style={{ width: `${Math.max(0, Math.min(100, (totalOtherOperationalCosts / totalGross) * 100))}%` }}
                      className="bg-orange-500 h-full"
                      title={`Alimentação de Rua: ${formatCurrency(totalOtherOperationalCosts)} (${Math.round((totalOtherOperationalCosts / totalGross) * 100)}%)`}
                    />
                    <div
                      style={{ width: `${Math.max(0, Math.min(100, (totalBillsDue / totalGross) * 100))}%` }}
                      className="bg-purple-500 h-full"
                      title={`Contas & Cartões: ${formatCurrency(totalBillsDue)} (${Math.round((totalBillsDue / totalGross) * 100)}%)`}
                    />
                    <div
                      style={{ width: `${Math.max(0, Math.min(100, (finalRealNetProfit / totalGross) * 100))}%` }}
                      className="bg-[#00D1B2] h-full rounded-r-full"
                      title={`Lucro Livre: ${formatCurrency(finalRealNetProfit)} (${realNetMarginPercent}%)`}
                    />
                  </>
                ) : (
                  <div className="w-full bg-slate-800 h-full rounded-full" />
                )}
              </div>

              <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[11px] text-slate-400 pt-1">
                <span className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-500 inline-block" />
                  Combustível: {formatCurrency(totalFuelCost)}
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-rose-500 inline-block" />
                  Taxas Apps: {formatCurrency(totalAppFees)}
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-orange-500 inline-block" />
                  Alimentação de Rua: {formatCurrency(totalOtherOperationalCosts)}
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-purple-500 inline-block" />
                  Contas & Cartões: {formatCurrency(totalBillsDue)}
                </span>
                <span className="flex items-center gap-1.5 font-bold text-[#00D1B2]">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#00D1B2] inline-block" />
                  Lucro Real: {formatCurrency(finalRealNetProfit)}
                </span>
              </div>
            </div>
          </div>

          {/* Comparativo de Aplicativos */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Rentabilidade por Aplicativo */}
            <div className="bg-[#0E1629] border border-white/5 rounded-2xl p-4 sm:p-5 space-y-4 shadow-xl">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-2">
                <Car className="w-4 h-4 text-[#00D1B2]" />
                Participação de Ganhos por Aplicativo
              </h4>

              <div className="space-y-3">
                {appsRanking.map((app) => {
                  const percent = totalGross > 0 ? Math.round((app.amount / totalGross) * 100) : 0;
                  return (
                    <div key={app.name} className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold text-slate-300">{app.name}</span>
                        <div className="flex items-center gap-2 font-mono-num">
                          <span className="font-bold text-white">{formatCurrency(app.amount)}</span>
                          <span className="text-[11px] text-slate-400">({percent}%)</span>
                        </div>
                      </div>
                      <div className="h-2 w-full bg-[#050B1A] rounded-full overflow-hidden">
                        <div
                          style={{ width: `${percent}%` }}
                          className={`h-full rounded-full ${app.bg}`}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Raio-X de Custos Operacionais vs Fixos */}
            <div className="bg-[#0E1629] border border-white/5 rounded-2xl p-4 sm:p-5 space-y-4 shadow-xl">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-2">
                <TrendingDown className="w-4 h-4 text-[#FF3860]" />
                Distribuição dos Custos Totais ({formatCurrency(grandTotalCosts)})
              </h4>

              <div className="space-y-3">
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-300 flex items-center gap-1.5">
                      <Fuel className="w-3.5 h-3.5 text-amber-400" />
                      Combustível / Energia
                    </span>
                    <span className="font-bold font-mono-num text-amber-300">
                      {formatCurrency(totalFuelCost)} ({grandTotalCosts > 0 ? Math.round((totalFuelCost / grandTotalCosts) * 100) : 0}%)
                    </span>
                  </div>
                  <div className="h-2 w-full bg-[#050B1A] rounded-full overflow-hidden">
                    <div
                      style={{ width: `${grandTotalCosts > 0 ? (totalFuelCost / grandTotalCosts) * 100 : 0}%` }}
                      className="h-full bg-amber-500 rounded-full"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-300 flex items-center gap-1.5">
                      <Receipt className="w-3.5 h-3.5 text-cyan-400" />
                      Contas Fixas (Internet, Seguro, etc.)
                    </span>
                    <span className="font-bold font-mono-num text-cyan-300">
                      {formatCurrency(totalFixedExpensesDue)} ({grandTotalCosts > 0 ? Math.round((totalFixedExpensesDue / grandTotalCosts) * 100) : 0}%)
                    </span>
                  </div>
                  <div className="h-2 w-full bg-[#050B1A] rounded-full overflow-hidden">
                    <div
                      style={{ width: `${grandTotalCosts > 0 ? (totalFixedExpensesDue / grandTotalCosts) * 100 : 0}%` }}
                      className="h-full bg-cyan-500 rounded-full"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-300 flex items-center gap-1.5">
                      <CardIcon className="w-3.5 h-3.5 text-purple-400" />
                      Faturas de Cartões
                    </span>
                    <span className="font-bold font-mono-num text-purple-300">
                      {formatCurrency(totalCardsDue)} ({grandTotalCosts > 0 ? Math.round((totalCardsDue / grandTotalCosts) * 100) : 0}%)
                    </span>
                  </div>
                  <div className="h-2 w-full bg-[#050B1A] rounded-full overflow-hidden">
                    <div
                      style={{ width: `${grandTotalCosts > 0 ? (totalCardsDue / grandTotalCosts) * 100 : 0}%` }}
                      className="h-full bg-purple-500 rounded-full"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-300 flex items-center gap-1.5">
                      <Utensils className="w-3.5 h-3.5 text-orange-400" />
                      Alimentação na Rua & Taxas
                    </span>
                    <span className="font-bold font-mono-num text-orange-300">
                      {formatCurrency(totalOtherOperationalCosts + totalAppFees)} ({grandTotalCosts > 0 ? Math.round(((totalOtherOperationalCosts + totalAppFees) / grandTotalCosts) * 100) : 0}%)
                    </span>
                  </div>
                  <div className="h-2 w-full bg-[#050B1A] rounded-full overflow-hidden">
                    <div
                      style={{ width: `${grandTotalCosts > 0 ? ((totalOtherOperationalCosts + totalAppFees) / grandTotalCosts) * 100 : 0}%` }}
                      className="h-full bg-orange-500 rounded-full"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 2: CUSTOS & LUCROS ITEM POR ITEM                                      */}
      {/* ========================================================================= */}
      {activeHistoryTab === 'itemized' && (
        <div className="space-y-6">
          {/* Top highlight cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Maior Fonte de Lucro */}
            <div className="bg-[#0E1629] border border-[#00D1B2]/20 rounded-2xl p-4 flex items-center gap-3.5 shadow-lg">
              <div className="w-12 h-12 rounded-xl bg-[#00D1B2]/15 text-[#00D1B2] flex items-center justify-center shrink-0">
                <ArrowUpRight className="w-6 h-6" />
              </div>
              <div className="space-y-0.5">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                  Maior Fonte de Ganhos
                </span>
                <span className="text-base font-extrabold text-white block">
                  {topApp ? topApp.name : 'Nenhum'}
                </span>
                <span className="text-xs text-[#00D1B2] font-mono-num font-semibold">
                  {topApp ? `${formatCurrency(topApp.amount)} (${totalGross > 0 ? Math.round((topApp.amount / totalGross) * 100) : 0}% do faturamento)` : 'R$ 0,00'}
                </span>
              </div>
            </div>

            {/* Maior Centro de Custo */}
            <div className="bg-[#0E1629] border border-[#FF3860]/20 rounded-2xl p-4 flex items-center gap-3.5 shadow-lg">
              <div className="w-12 h-12 rounded-xl bg-[#FF3860]/15 text-[#FF3860] flex items-center justify-center shrink-0">
                <ArrowDownRight className="w-6 h-6" />
              </div>
              <div className="space-y-0.5">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                  Maior Centro de Custo
                </span>
                <span className="text-base font-extrabold text-white block">
                  {topCostItem ? topCostItem.name : 'Nenhum'}
                </span>
                <span className="text-xs text-[#FF3860] font-mono-num font-semibold">
                  {topCostItem ? `${formatCurrency(topCostItem.amount)} (${topCostItem.percentageOfTotal}% de todos os custos)` : 'R$ 0,00'}
                </span>
              </div>
            </div>
          </div>

          {/* 1. SEÇÃO DETALHADA: TODAS AS FONTES DE GANHO / LUCROS */}
          <div className="bg-[#0E1629] border border-white/5 rounded-2xl p-4 sm:p-5 space-y-4 shadow-xl">
            <div className="flex items-center justify-between border-b border-white/5 pb-3">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <DollarSign className="w-4 h-4 text-[#00D1B2]" />
                Detalhamento dos Lucros & Receitas por Item
              </h3>
              <span className="text-xs font-mono-num font-extrabold text-[#00D1B2]">
                Total: {formatCurrency(totalGross)}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {/* Uber */}
              <div className="bg-[#050B1A] border border-white/5 rounded-xl p-3.5 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
                    <Car className="w-3.5 h-3.5 text-slate-400" />
                    Uber
                  </span>
                  <span className="text-[10px] bg-slate-800 text-slate-300 font-bold px-2 py-0.5 rounded-full font-mono-num">
                    {totalGross > 0 ? Math.round((totalUber / totalGross) * 100) : 0}%
                  </span>
                </div>
                <span className="text-lg font-extrabold text-white font-mono-num block">
                  {formatCurrency(totalUber)}
                </span>
                <span className="text-[10px] text-slate-400 block font-mono-num">
                  Média: {daysWorkedCount > 0 ? formatCurrency(totalUber / daysWorkedCount) : 'R$ 0'}/dia
                </span>
              </div>

              {/* 99 App */}
              <div className="bg-[#050B1A] border border-white/5 rounded-xl p-3.5 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-amber-400 flex items-center gap-1.5">
                    <Car className="w-3.5 h-3.5 text-amber-400" />
                    99 App / Pop
                  </span>
                  <span className="text-[10px] bg-amber-500/15 text-amber-300 font-bold px-2 py-0.5 rounded-full font-mono-num">
                    {totalGross > 0 ? Math.round((total99 / totalGross) * 100) : 0}%
                  </span>
                </div>
                <span className="text-lg font-extrabold text-amber-400 font-mono-num block">
                  {formatCurrency(total99)}
                </span>
                <span className="text-[10px] text-slate-400 block font-mono-num">
                  Média: {daysWorkedCount > 0 ? formatCurrency(total99 / daysWorkedCount) : 'R$ 0'}/dia
                </span>
              </div>

              {/* inDrive / Particular */}
              <div className="bg-[#050B1A] border border-white/5 rounded-xl p-3.5 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-cyan-400 flex items-center gap-1.5">
                    <Car className="w-3.5 h-3.5 text-cyan-400" />
                    inDrive / Particular
                  </span>
                  <span className="text-[10px] bg-cyan-500/15 text-cyan-300 font-bold px-2 py-0.5 rounded-full font-mono-num">
                    {totalGross > 0 ? Math.round((totalIndrive / totalGross) * 100) : 0}%
                  </span>
                </div>
                <span className="text-lg font-extrabold text-cyan-400 font-mono-num block">
                  {formatCurrency(totalIndrive)}
                </span>
                <span className="text-[10px] text-slate-400 block font-mono-num">
                  Média: {daysWorkedCount > 0 ? formatCurrency(totalIndrive / daysWorkedCount) : 'R$ 0'}/dia
                </span>
              </div>

              {/* iFood / Outros */}
              <div className="bg-[#050B1A] border border-white/5 rounded-xl p-3.5 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-rose-400 flex items-center gap-1.5">
                    <Car className="w-3.5 h-3.5 text-rose-400" />
                    iFood / Outros
                  </span>
                  <span className="text-[10px] bg-rose-500/15 text-rose-300 font-bold px-2 py-0.5 rounded-full font-mono-num">
                    {totalGross > 0 ? Math.round((totalIfoodOutros / totalGross) * 100) : 0}%
                  </span>
                </div>
                <span className="text-lg font-extrabold text-rose-400 font-mono-num block">
                  {formatCurrency(totalIfoodOutros)}
                </span>
                <span className="text-[10px] text-slate-400 block font-mono-num">
                  Média: {daysWorkedCount > 0 ? formatCurrency(totalIfoodOutros / daysWorkedCount) : 'R$ 0'}/dia
                </span>
              </div>
            </div>
          </div>

          {/* 2. SEÇÃO DETALHADA: TODOS OS CUSTOS DISCRIMINADOS (Internet, Comida, Gasolina, etc.) */}
          <div className="bg-[#0E1629] border border-white/5 rounded-2xl p-4 sm:p-5 space-y-4 shadow-xl">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-white/5 pb-3">
              <div>
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <Receipt className="w-4 h-4 text-[#FF3860]" />
                  Detalhamento de Custos Item por Item ({allItemizedCosts.length} itens)
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Veja exatamente para onde foi cada real (Combustível, Internet, Comida, Seguro, Cartões, etc.).
                </p>
              </div>
              <div className="text-right font-mono-num">
                <span className="text-xs text-slate-400 block">Custo Total de Tudo:</span>
                <span className="text-base font-extrabold text-[#FF3860]">
                  {formatCurrency(grandTotalCosts)}
                </span>
              </div>
            </div>

            {/* List of Itemized Costs */}
            <div className="space-y-2.5">
              {allItemizedCosts.map((item, index) => {
                const IconComp = item.icon;
                return (
                  <div
                    key={`${item.name}-${index}`}
                    className="p-3 rounded-xl bg-[#050B1A] border border-white/5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:border-white/10 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <div className={`p-2.5 rounded-xl border ${item.color}`}>
                        <IconComp className="w-4 h-4" />
                      </div>
                      <div>
                        <span className="text-xs sm:text-sm font-bold text-white block">
                          {item.name}
                        </span>
                        <div className="flex items-center gap-2 text-[11px] text-slate-400">
                          <span className="px-2 py-0.5 rounded bg-white/5 text-slate-300 font-medium">
                            {item.category}
                          </span>
                          <span>•</span>
                          <span className="font-mono-num text-slate-300 font-semibold">
                            {item.percentageOfTotal}% do total de custos
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between sm:justify-end gap-3 font-mono-num border-t sm:border-t-0 border-white/5 pt-2 sm:pt-0">
                      <div className="w-24 sm:w-32 hidden sm:block">
                        <div className="h-2 w-full bg-slate-800 rounded-full overflow-hidden">
                          <div
                            style={{ width: `${Math.min(100, item.percentageOfTotal)}%` }}
                            className="h-full bg-[#FF3860] rounded-full"
                          />
                        </div>
                      </div>
                      <span className="text-sm sm:text-base font-extrabold text-rose-300">
                        {formatCurrency(item.amount)}
                      </span>
                    </div>
                  </div>
                );
              })}

              {allItemizedCosts.length === 0 && (
                <div className="py-8 text-center bg-[#050B1A] rounded-xl border border-white/5 text-xs text-slate-400">
                  Nenhum custo registrado para o período selecionado.
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 3: MELHORIAS PARA O PRÓXIMO MÊS (DIAGNÓSTICO & INSIGHTS)              */}
      {/* ========================================================================= */}
      {activeHistoryTab === 'improvements' && (
        <div className="space-y-6">
          {/* Header Card */}
          <div className="bg-[#0E1629] border border-amber-400/30 rounded-2xl p-4 sm:p-5 shadow-xl bg-gradient-to-br from-[#0E1629] via-[#0E1629] to-amber-500/5">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-xl bg-amber-500/15 text-amber-400 border border-amber-500/30">
                <Lightbulb className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-base font-bold text-white tracking-tight">
                  Diagnóstico Inteligente & Recomendações para o Próximo Mês
                </h3>
                <p className="text-xs text-slate-400">
                  Análise baseada nos seus números reais para você enxugar despesas, focar nos melhores aplicativos e aumentar seu lucro.
                </p>
              </div>
            </div>
          </div>

          {/* Actionable Recommendations Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* 1. Eficiência de Combustível */}
            <div className="bg-[#0E1629] border border-white/5 rounded-2xl p-4 sm:p-5 space-y-3 shadow-xl">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold uppercase tracking-wider text-amber-300 flex items-center gap-2">
                  <Fuel className="w-4 h-4 text-amber-400" />
                  1. Impacto do Combustível / Energia
                </h4>
                <span className={`text-xs px-2.5 py-0.5 rounded-full font-bold font-mono-num ${
                  fuelPercentOfGross <= 22 ? 'bg-[#00D1B2]/15 text-[#00D1B2]' : 'bg-rose-500/15 text-rose-300'
                }`}>
                  {fuelPercentOfGross}% do Bruto
                </span>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                Você gastou <strong>{formatCurrency(totalFuelCost)}</strong> em combustível/recargas para faturar <strong>{formatCurrency(totalGross)}</strong>.
              </p>
              <div className="p-3 rounded-xl bg-[#050B1A] border border-white/5 space-y-1 text-xs">
                <strong className="text-white block">💡 Dica para o Próximo Mês:</strong>
                <p className="text-slate-400 text-[11px] leading-relaxed">
                  {fuelPercentOfGross > 25
                    ? 'Seu gasto de combustível está acima de 25% do faturamento. Evite rodar vazio em busca de corridas, calibre os pneus semanalmente e priorize regiões com maior densidade de chamadas.'
                    : 'Excelente controle de combustível! Seu custo está em um nível saudável. Mantenha a velocidade de cruzeiro e condução preventiva.'}
                </p>
              </div>
            </div>

            {/* 2. Alimentação & Gastos de Rua */}
            <div className="bg-[#0E1629] border border-white/5 rounded-2xl p-4 sm:p-5 space-y-3 shadow-xl">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold uppercase tracking-wider text-orange-300 flex items-center gap-2">
                  <Utensils className="w-4 h-4 text-orange-400" />
                  2. Alimentação no Trânsito & Pedágios
                </h4>
                <span className="text-xs bg-orange-500/15 text-orange-300 font-bold px-2.5 py-0.5 rounded-full font-mono-num">
                  {formatCurrency(totalOtherOperationalCosts)}
                </span>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                Gastos com lanches, almoço e pequenas compras na rua somaram <strong>{formatCurrency(totalOtherOperationalCosts)}</strong> no período.
              </p>
              <div className="p-3 rounded-xl bg-[#050B1A] border border-white/5 space-y-1 text-xs">
                <strong className="text-white block">💡 Dica de Economia:</strong>
                <p className="text-slate-400 text-[11px] leading-relaxed">
                  {totalOtherOperationalCosts > 250
                    ? `Levando garrafa de água térmica e marmita/lanches de casa 3 vezes por semana, você pode economizar cerca de ${formatCurrency(totalOtherOperationalCosts * 0.5)} no próximo mês, aumentando direto o seu lucro líquido.`
                    : 'Seus custos extras de rua estão controlados. Continue planejando seus lanches e paradas com sabedoria.'}
                </p>
              </div>
            </div>

            {/* 3. Mix de Aplicativos */}
            <div className="bg-[#0E1629] border border-white/5 rounded-2xl p-4 sm:p-5 space-y-3 shadow-xl">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold uppercase tracking-wider text-cyan-300 flex items-center gap-2">
                  <Car className="w-4 h-4 text-cyan-400" />
                  3. Otimização dos Aplicativos
                </h4>
                <span className="text-xs bg-cyan-500/15 text-cyan-300 font-bold px-2.5 py-0.5 rounded-full">
                  Top: {topApp?.name || 'Uber'}
                </span>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                O aplicativo <strong>{topApp?.name}</strong> foi o responsável por <strong>{topApp ? Math.round((topApp.amount / (totalGross || 1)) * 100) : 0}%</strong> da sua receita total ({topApp ? formatCurrency(topApp.amount) : 'R$ 0'}).
              </p>
              <div className="p-3 rounded-xl bg-[#050B1A] border border-white/5 space-y-1 text-xs">
                <strong className="text-white block">💡 Estratégia Recomendada:</strong>
                <p className="text-slate-400 text-[11px] leading-relaxed">
                  Não fique dependente de um único app. Em horários de baixa tarifa dinâmica, mantenha 2 apps ligados e aceite apenas corridas que paguem acima de R$ 2,00/km ou R$ 40/hora.
                </p>
              </div>
            </div>

            {/* 4. Projeção de Metas para o Próximo Mês */}
            <div className="bg-[#0E1629] border border-white/5 rounded-2xl p-4 sm:p-5 space-y-3 shadow-xl">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold uppercase tracking-wider text-[#00D1B2] flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-[#00D1B2]" />
                  4. Meta Ideal de Faturamento
                </h4>
                <span className="text-xs bg-[#00D1B2]/15 text-[#00D1B2] font-bold px-2.5 py-0.5 rounded-full font-mono-num">
                  {profile.workDaysPerMonth || 25} dias planejados
                </span>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                Com base nos seus custos totais ({formatCurrency(grandTotalCosts)}), para ter um salário líquido de <strong>{formatCurrency(profile.monthlyIncomeGoal || 3000)}</strong> no próximo mês:
              </p>
              <div className="p-3 rounded-xl bg-[#050B1A] border border-[#00D1B2]/20 space-y-1 text-xs font-mono-num">
                <div className="flex items-center justify-between text-slate-300">
                  <span>Meta Bruta Mensal:</span>
                  <strong className="text-white">{formatCurrency((profile.monthlyIncomeGoal || 3000) + grandTotalCosts)}</strong>
                </div>
                <div className="flex items-center justify-between text-slate-300 pt-1 border-t border-white/5">
                  <span>Meta Diária Recomendada:</span>
                  <strong className="text-[#00D1B2] text-sm">
                    {formatCurrency(((profile.monthlyIncomeGoal || 3000) + grandTotalCosts) / (profile.workDaysPerMonth || 25))}/dia
                  </strong>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 4: LANÇAMENTOS DIÁRIOS (TABELA DETALHADA)                            */}
      {/* ========================================================================= */}
      {activeHistoryTab === 'daily' && (
        <div className="bg-[#0E1629] border border-white/5 rounded-2xl p-4 sm:p-5 space-y-4 shadow-xl">
          <div className="flex items-center justify-between border-b border-white/5 pb-3">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-[#00D1B2]" />
              Lançamentos Diários — {getMonthDisplayName(selectedMonth)}
            </h3>
            <span className="text-xs text-slate-400 font-mono-num">
              {filteredEarnings.length} registro(s) no período
            </span>
          </div>

          {filteredEarnings.length === 0 ? (
            <div className="py-12 text-center bg-[#050B1A] rounded-xl border border-white/5 text-xs text-slate-400 space-y-2">
              <Calendar className="w-8 h-8 text-slate-600 mx-auto" />
              <p>Nenhum lançamento registrado para {getMonthDisplayName(selectedMonth)}.</p>
              <button
                onClick={() => setIsAddEarningModalOpen(true)}
                className="px-4 py-2 rounded-xl bg-[#00D1B2] text-slate-950 font-bold text-xs inline-flex items-center gap-1.5 cursor-pointer mt-2"
              >
                <Plus className="w-4 h-4 stroke-[3]" />
                Lançar Turno Agora
              </button>
            </div>
          ) : (
            <div className="border border-white/5 rounded-xl overflow-hidden bg-[#050B1A]">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="bg-[#090E1B] border-b border-white/5 text-slate-400 font-semibold uppercase text-[10px] tracking-wider">
                      <th className="py-3 px-3.5">Data</th>
                      <th className="py-3 px-3">Uber</th>
                      <th className="py-3 px-3">99 App</th>
                      <th className="py-3 px-3">iFood/Outros</th>
                      <th className="py-3 px-3 text-right">Bruto</th>
                      <th className="py-3 px-3 text-right">Custos Rua</th>
                      <th className="py-3 px-3 text-right">Líquido</th>
                      <th className="py-3 px-3 text-center">Horas/KM</th>
                      <th className="py-3 px-3 text-center">Ações</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5 font-mono-num">
                    {filteredEarnings.map((earn) => (
                      <tr key={earn.id} className="hover:bg-slate-800/40 transition-colors">
                        <td className="py-3 px-3.5 whitespace-nowrap font-bold text-slate-200 font-sans">
                          {formatShortDateBR(earn.date)}
                        </td>
                        <td className="py-3 px-3 text-slate-300">
                          {earn.uber > 0 ? formatCurrency(earn.uber) : '-'}
                        </td>
                        <td className="py-3 px-3 text-amber-300">
                          {earn.novenove > 0 ? formatCurrency(earn.novenove) : '-'}
                        </td>
                        <td className="py-3 px-3 text-rose-300">
                          {earn.ifood + earn.indrive + earn.outros > 0
                            ? formatCurrency(earn.ifood + earn.indrive + earn.outros)
                            : '-'}
                        </td>
                        <td className="py-3 px-3 text-right font-bold text-white">
                          {formatCurrency(earn.totalGross)}
                        </td>
                        <td className="py-3 px-3 text-right text-[#FF3860]" title={`Comb: ${formatCurrency(earn.fuelCost || 0)} | Taxas: ${formatCurrency(earn.appFeeCost || 0)} | Outros: ${formatCurrency(earn.otherCosts || 0)}`}>
                          -{formatCurrency(earn.totalCosts)}
                        </td>
                        <td className="py-3 px-3 text-right font-extrabold text-[#00D1B2]">
                          {formatCurrency(earn.netProfit)}
                        </td>
                        <td className="py-3 px-3 text-center text-[11px] text-slate-400 whitespace-nowrap font-sans">
                          {earn.hoursWorked ? `${earn.hoursWorked}h` : '-'} {earn.kmDriven ? `• ${earn.kmDriven}km` : ''}
                        </td>
                        <td className="py-3 px-3 text-center">
                          <div className="flex items-center justify-center gap-1">
                            <button
                              onClick={() => {
                                setSimulatedDate(earn.date);
                                setIsAddEarningModalOpen(true);
                              }}
                              className="p-1 text-slate-400 hover:text-white rounded hover:bg-slate-800 transition-colors cursor-pointer"
                              title="Editar"
                            >
                              <Edit className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => {
                                if (confirm(`Deseja excluir o registro do dia ${earn.date}?`)) {
                                  deleteDailyEarning(earn.id);
                                }
                              }}
                              className="p-1 text-slate-500 hover:text-[#FF3860] rounded hover:bg-[#FF3860]/10 transition-colors cursor-pointer"
                              title="Excluir"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Backup & System Tools */}
      <div className="bg-[#0E1629] border border-white/5 rounded-2xl p-4 sm:p-5 space-y-4 shadow-xl">
        <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-cyan-400" />
          Gerenciamento & Backup de Dados
        </h3>

        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={handleExport}
            className="px-4 py-2 rounded-xl bg-[#050B1A] hover:bg-slate-800 text-slate-200 border border-white/5 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <Download className="w-4 h-4 text-[#00D1B2]" />
            <span>Exportar Backup JSON</span>
          </button>

          <button
            onClick={() => setShowImportBox(!showImportBox)}
            className="px-4 py-2 rounded-xl bg-[#050B1A] hover:bg-slate-800 text-slate-200 border border-white/5 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <Upload className="w-4 h-4 text-cyan-400" />
            <span>Restaurar / Importar</span>
          </button>

          <button
            onClick={() => {
              if (confirm('Deseja resetar para os dados demonstrativos do CPMA?')) {
                resetToDefaultData();
              }
            }}
            className="px-4 py-2 rounded-xl bg-[#FF3860]/10 hover:bg-[#FF3860]/20 text-[#FF3860] border border-[#FF3860]/30 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer ml-auto"
          >
            <RotateCcw className="w-4 h-4 text-[#FF3860]" />
            <span>Restaurar Dados Padrão</span>
          </button>
        </div>

        {showImportBox && (
          <div className="p-4 rounded-xl bg-[#050B1A] border border-white/5 space-y-3 animate-in fade-in">
            <label className="block text-xs font-semibold text-slate-300">
              Cole o conteúdo JSON do seu backup abaixo:
            </label>
            <textarea
              rows={4}
              value={importText}
              onChange={(e) => setImportText(e.target.value)}
              placeholder='{"profile": {...}, "expenses": [...], "creditCards": [...]}'
              className="w-full bg-[#090E1B] border border-white/5 rounded-lg p-2.5 text-xs text-white font-mono focus:outline-none focus:border-cyan-500"
            />
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setShowImportBox(false)}
                className="px-3 py-1.5 rounded-lg text-xs text-slate-400 hover:text-white"
              >
                Cancelar
              </button>
              <button
                onClick={handleImport}
                className="px-4 py-1.5 rounded-lg bg-[#00D1B2] hover:bg-[#00c4a7] text-slate-950 font-bold text-xs"
              >
                Confirmar Importação
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
