import React, { useState } from 'react';
import { useFinancial } from '../context/FinancialContext';
import { 
  Calendar as CalendarIcon, 
  ChevronLeft, 
  ChevronRight, 
  Receipt, 
  CreditCard as CardIcon, 
  CheckCircle2, 
  TrendingUp, 
  Plus,
  Clock
} from 'lucide-react';
import { formatCurrency, formatShortDateBR, getDaysInMonth, getTodayString } from '../utils/dateUtils';
import { Expense, CreditCard } from '../types';

export const CalendarView: React.FC = () => {
  const {
    expenses,
    creditCards,
    dailyEarnings,
    simulatedDate,
    setSimulatedDate,
    setIsAddEarningModalOpen,
    setIsAddExpenseModalOpen,
    setPartialPaymentTarget,
  } = useFinancial();

  // Current viewed month and year
  const [currY, currM] = simulatedDate.split('-').map(Number);
  const [selectedYear, setSelectedYear] = useState<number>(currY);
  const [selectedMonth, setSelectedMonth] = useState<number>(currM); // 1-12
  const [selectedDay, setSelectedDay] = useState<number>(parseInt(simulatedDate.split('-')[2], 10) || 1);

  const monthsNames = [
    'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
    'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
  ];

  const totalDays = getDaysInMonth(selectedYear, selectedMonth - 1);
  const firstDayWeekday = new Date(selectedYear, selectedMonth - 1, 1).getDay(); // 0 = Domingo

  // Helper to change month
  const handlePrevMonth = () => {
    if (selectedMonth === 1) {
      setSelectedMonth(12);
      setSelectedYear((y) => y - 1);
    } else {
      setSelectedMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (selectedMonth === 12) {
      setSelectedMonth(1);
      setSelectedYear((y) => y + 1);
    } else {
      setSelectedMonth((m) => m + 1);
    }
  };

  // Build mapping of day => obligations and day => earnings
  interface DayObligation {
    id: string;
    name: string;
    type: 'card' | 'expense';
    amount: number;
    paidAmount: number;
    isPaid: boolean;
    rawItem: Expense | CreditCard;
  }

  const obligationsByDay = new Map<number, DayObligation[]>();

  // Map credit cards
  for (const card of creditCards) {
    const d = Math.min(card.dueDay, totalDays);
    const list = obligationsByDay.get(d) || [];
    list.push({
      id: `card_${card.id}`,
      name: `Cartão ${card.name}`,
      type: 'card',
      amount: card.currentInvoice,
      paidAmount: card.paidAmount || 0,
      isPaid: (card.paidAmount || 0) >= card.currentInvoice || card.status === 'paga',
      rawItem: card,
    });
    obligationsByDay.set(d, list);
  }

  // Map expenses
  for (const exp of expenses) {
    let matchesMonth = false;
    if (exp.frequency === 'mensal') {
      matchesMonth = true;
    } else if (exp.frequency === 'anual') {
      matchesMonth = (exp.dueMonth || 1) === selectedMonth;
    } else if (exp.frequency === 'unica') {
      matchesMonth = (exp.dueMonth || 1) === selectedMonth && (exp.dueYear || selectedYear) === selectedYear;
    }

    if (matchesMonth) {
      const d = Math.min(exp.dueDay, totalDays);
      const list = obligationsByDay.get(d) || [];
      list.push({
        id: `exp_${exp.id}`,
        name: exp.name,
        type: 'expense',
        amount: exp.amount,
        paidAmount: exp.paidAmount || 0,
        isPaid: (exp.paidAmount || 0) >= exp.amount || exp.status === 'paga',
        rawItem: exp,
      });
      obligationsByDay.set(d, list);
    }
  }

  // Map earnings
  const earningsByDay = new Map<number, typeof dailyEarnings[0]>();
  for (const earn of dailyEarnings) {
    const [y, m, d] = earn.date.split('-').map(Number);
    if (y === selectedYear && m === selectedMonth) {
      earningsByDay.set(d, earn);
    }
  }

  // Selected Day Details
  const selectedDateStr = `${selectedYear}-${String(selectedMonth).padStart(2, '0')}-${String(selectedDay).padStart(2, '0')}`;
  const selectedObligations = obligationsByDay.get(selectedDay) || [];
  const selectedEarning = earningsByDay.get(selectedDay);
  const selectedTotalDue = selectedObligations.reduce((acc, curr) => acc + curr.amount, 0);
  const selectedTotalRemaining = selectedObligations.reduce((acc, curr) => acc + Math.max(0, curr.amount - curr.paidAmount), 0);

  return (
    <div className="space-y-6 pb-20">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[#0E1629] border border-cyan-500/30 rounded-2xl p-4 sm:p-5 shadow-xl">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-xl bg-cyan-500/15 text-cyan-400 border border-cyan-500/30">
            <CalendarIcon className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-lg sm:text-xl font-bold text-white tracking-tight">
              Calendário Financeiro
            </h2>
            <p className="text-xs text-slate-400">
              Visualize faturas, vencimentos e faturamentos dia a dia no calendário.
            </p>
          </div>
        </div>

        {/* Month Navigator */}
        <div className="flex items-center gap-2 bg-[#050B1A] border border-white/5 rounded-xl p-1">
          <button
            onClick={handlePrevMonth}
            className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-300 transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <span className="text-xs font-bold text-white px-3 font-mono-num">
            {monthsNames[selectedMonth - 1]} {selectedYear}
          </span>

          <button
            onClick={handleNextMonth}
            className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-300 transition-colors cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Main Grid: Calendar on Left, Inspector on Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Calendar Grid */}
        <div className="lg:col-span-8 bg-[#0E1629] border border-white/5 rounded-2xl p-4 sm:p-5 space-y-3 shadow-xl">
          {/* Weekday headers */}
          <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-bold text-slate-400 uppercase tracking-wider py-1 border-b border-white/5">
            <span>Dom</span>
            <span>Seg</span>
            <span>Ter</span>
            <span>Qua</span>
            <span>Qui</span>
            <span>Sex</span>
            <span>Sáb</span>
          </div>

          {/* Days Grid */}
          <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
            {/* Empty slots for start of month */}
            {Array.from({ length: firstDayWeekday }).map((_, idx) => (
              <div key={`empty_${idx}`} className="h-16 sm:h-20 rounded-xl bg-[#050B1A]/40 border border-transparent opacity-30" />
            ))}

            {/* Days */}
            {Array.from({ length: totalDays }).map((_, idx) => {
              const dayNum = idx + 1;
              const obs = obligationsByDay.get(dayNum) || [];
              const earn = earningsByDay.get(dayNum);
              const isSelected = selectedDay === dayNum;
              const hasUnpaid = obs.some((o) => !o.isPaid);
              const isToday = simulatedDate === `${selectedYear}-${String(selectedMonth).padStart(2, '0')}-${String(dayNum).padStart(2, '0')}`;

              return (
                <button
                  key={`day_${dayNum}`}
                  onClick={() => {
                    setSelectedDay(dayNum);
                    setSimulatedDate(`${selectedYear}-${String(selectedMonth).padStart(2, '0')}-${String(dayNum).padStart(2, '0')}`);
                  }}
                  className={`h-16 sm:h-20 rounded-xl p-1.5 text-left flex flex-col justify-between transition-all cursor-pointer border ${
                    isSelected
                      ? 'bg-cyan-950/40 border-cyan-400 ring-2 ring-cyan-500/20'
                      : isToday
                      ? 'bg-[#050B1A] border-[#00D1B2]/50'
                      : 'bg-[#050B1A] hover:bg-slate-800/60 border-white/5'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span
                      className={`text-xs font-mono-num font-bold ${
                        isSelected
                          ? 'text-cyan-300'
                          : isToday
                          ? 'text-[#00D1B2]'
                          : 'text-slate-300'
                      }`}
                    >
                      {dayNum}
                    </span>

                    {isToday && (
                      <span className="w-1.5 h-1.5 rounded-full bg-[#00D1B2] animate-ping" />
                    )}
                  </div>

                  {/* Day Pills & Indicators */}
                  <div className="space-y-0.5">
                    {obs.length > 0 && (
                      <div
                        className={`text-[9px] sm:text-[10px] font-bold px-1 rounded truncate ${
                          hasUnpaid
                            ? 'bg-[#FF3860]/20 text-[#FF3860] border border-[#FF3860]/30'
                            : 'bg-[#00D1B2]/20 text-[#00D1B2]'
                        }`}
                        title={`${obs.length} conta(s)`}
                      >
                        {obs.length} conta{obs.length > 1 ? 's' : ''}
                      </div>
                    )}

                    {earn && (
                      <div className="text-[9px] sm:text-[10px] font-bold font-mono-num text-[#00D1B2] truncate">
                        +{formatCurrency(earn.totalGross)}
                      </div>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right Inspector: Details of Selected Day */}
        <div className="lg:col-span-4 bg-[#0E1629] border border-white/5 rounded-2xl p-4 sm:p-5 space-y-4 shadow-xl">
          <div className="flex items-center justify-between pb-3 border-b border-white/5">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                Detalhes do Dia
              </span>
              <h3 className="text-base font-extrabold text-white font-mono-num">
                {selectedDay} de {monthsNames[selectedMonth - 1]}
              </h3>
            </div>

            <button
              onClick={() => setIsAddEarningModalOpen(true)}
              className="px-2.5 py-1 rounded-lg bg-[#00D1B2]/20 hover:bg-[#00D1B2]/30 text-[#00D1B2] border border-[#00D1B2]/40 text-xs font-bold transition-colors cursor-pointer flex items-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Ganho</span>
            </button>
          </div>

          {/* Earnings on this day */}
          <div className="bg-[#050B1A] rounded-xl p-3 border border-white/5 space-y-2">
            <span className="text-xs font-bold text-[#00D1B2] uppercase tracking-wider flex items-center gap-1.5">
              <TrendingUp className="w-3.5 h-3.5" />
              Faturamento no Dia
            </span>

            {selectedEarning ? (
              <div className="space-y-1.5 text-xs">
                <div className="flex justify-between">
                  <span className="text-slate-400">Total Bruto:</span>
                  <span className="font-bold text-white font-mono-num">
                    {formatCurrency(selectedEarning.totalGross)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Custos (Combustível):</span>
                  <span className="font-semibold text-[#FF3860] font-mono-num">
                    -{formatCurrency(selectedEarning.totalCosts)}
                  </span>
                </div>
                <div className="flex justify-between pt-1 border-t border-white/5">
                  <span className="font-bold text-slate-300">Lucro Líquido:</span>
                  <span className="font-extrabold text-[#00D1B2] font-mono-num">
                    {formatCurrency(selectedEarning.netProfit)}
                  </span>
                </div>
              </div>
            ) : (
              <p className="text-xs text-slate-400">
                Nenhum ganho registrado neste dia.
              </p>
            )}
          </div>

          {/* Obligations on this day */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-cyan-400" />
                Vencimentos ({selectedObligations.length})
              </span>
              {selectedTotalRemaining > 0 && (
                <span className="text-xs font-bold text-amber-300 font-mono-num">
                  Falta: {formatCurrency(selectedTotalRemaining)}
                </span>
              )}
            </div>

            {selectedObligations.length === 0 ? (
              <div className="p-4 rounded-xl bg-[#050B1A] border border-white/5 text-center text-xs text-slate-400">
                Nenhuma conta ou fatura vencendo neste dia.
              </div>
            ) : (
              <div className="space-y-2">
                {selectedObligations.map((ob) => (
                  <div
                    key={ob.id}
                    className="p-3 rounded-xl bg-[#050B1A] border border-white/5 flex items-center justify-between gap-2"
                  >
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs font-bold text-white line-clamp-1">{ob.name}</span>
                        {ob.isPaid && (
                          <span className="text-[10px] text-[#00D1B2] font-bold">✅</span>
                        )}
                      </div>
                      <span className="text-[10px] text-slate-400 block font-mono-num">
                        Total: {formatCurrency(ob.amount)}
                      </span>
                    </div>

                    <button
                      onClick={() => setPartialPaymentTarget({ type: ob.type, item: ob.rawItem })}
                      className="px-2.5 py-1 rounded-lg bg-[#00D1B2]/20 hover:bg-[#00D1B2]/30 text-[#00D1B2] border border-[#00D1B2]/40 text-xs font-semibold shrink-0 cursor-pointer"
                    >
                      {ob.isPaid ? 'Ver' : 'Pagar'}
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
