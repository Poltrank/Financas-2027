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
  Clock, 
  Check, 
  CalendarPlus, 
  Edit3,
  Trash2,
  AlertCircle
} from 'lucide-react';
import { formatCurrency, formatShortDateBR, getDaysInMonth, getTodayString, getObligationCycleStatus } from '../utils/dateUtils';
import { Expense, CreditCard } from '../types';

export const CalendarView: React.FC = () => {
  const {
    expenses,
    creditCards,
    dailyEarnings,
    simulatedDate,
    setSimulatedDate,
    setIsAddEarningModalOpen,
    openAddExpenseModalWithDate,
    openEditExpenseModal,
    openEditCardModal,
    setPartialPaymentTarget,
    deleteExpense,
    deleteCreditCard,
  } = useFinancial();

  // Current viewed month and year
  const [currY, currM] = simulatedDate.split('-').map(Number);
  const [selectedYear, setSelectedYear] = useState<number>(currY || new Date().getFullYear());
  const [selectedMonth, setSelectedMonth] = useState<number>(currM || (new Date().getMonth() + 1)); // 1-12
  const [selectedDay, setSelectedDay] = useState<number>(parseInt(simulatedDate.split('-')[2], 10) || 18);
  const [obligationToDelete, setObligationToDelete] = useState<{
    id: string;
    type: 'card' | 'expense';
    name: string;
    rawItem: Expense | CreditCard;
  } | null>(null);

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
    originalId: string;
    name: string;
    type: 'card' | 'expense';
    amount: number;
    paidAmount: number;
    isPaid: boolean;
    lastPaidDate?: string;
    rawItem: Expense | CreditCard;
  }

  const obligationsByDay = new Map<number, DayObligation[]>();
  const selectedYearMonth = `${selectedYear}-${String(selectedMonth).padStart(2, '0')}`;

  // Map credit cards
  for (const card of creditCards) {
    const cardDueDay = Number(card.dueDay) || 1;
    const d = Math.min(cardDueDay, totalDays);
    const list = obligationsByDay.get(d) || [];
    const cycleStatus = getObligationCycleStatus(card, selectedYearMonth, card.currentInvoice);
    list.push({
      id: `card_${card.id}`,
      originalId: card.id,
      name: `Cartão ${card.name}`,
      type: 'card',
      amount: card.currentInvoice,
      paidAmount: cycleStatus.paidAmount,
      isPaid: cycleStatus.isPaid,
      lastPaidDate: cycleStatus.lastPaidDate,
      rawItem: card,
    });
    obligationsByDay.set(d, list);
  }

  // Map expenses
  for (const exp of expenses) {
    let matchesMonth = false;
    const expDueMonth = Number(exp.dueMonth) || 1;
    const expDueYear = Number(exp.dueYear) || selectedYear;
    const expDueDay = Number(exp.dueDay) || 1;

    if (exp.frequency === 'mensal') {
      matchesMonth = true;
    } else if (exp.frequency === 'anual') {
      matchesMonth = expDueMonth === selectedMonth;
    } else if (exp.frequency === 'unica') {
      matchesMonth = expDueMonth === selectedMonth && expDueYear === selectedYear;
    }

    if (matchesMonth) {
      const d = Math.min(expDueDay, totalDays);
      const list = obligationsByDay.get(d) || [];
      const cycleStatus = getObligationCycleStatus(exp, selectedYearMonth, exp.amount);
      list.push({
        id: `exp_${exp.id}`,
        originalId: exp.id,
        name: exp.name,
        type: 'expense',
        amount: exp.amount,
        paidAmount: cycleStatus.paidAmount,
        isPaid: cycleStatus.isPaid,
        lastPaidDate: cycleStatus.lastPaidDate,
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
  const selectedTotalPaid = selectedObligations.reduce((acc, curr) => acc + (curr.isPaid ? curr.amount : curr.paidAmount), 0);
  const selectedTotalRemaining = selectedObligations.reduce((acc, curr) => acc + (curr.isPaid ? 0 : Math.max(0, curr.amount - curr.paidAmount)), 0);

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
              Clique em qualquer dia para ver ou inserir contas, faturas e faturamentos.
            </p>
          </div>
        </div>

        {/* Month Navigator */}
        <div className="flex items-center gap-2 bg-[#050B1A] border border-white/5 rounded-xl p-1">
          <button
            onClick={handlePrevMonth}
            className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-300 transition-colors cursor-pointer"
            title="Mês Anterior"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <span className="text-xs font-bold text-white px-3 font-mono-num">
            {monthsNames[selectedMonth - 1]} {selectedYear}
          </span>

          <button
            onClick={handleNextMonth}
            className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-300 transition-colors cursor-pointer"
            title="Próximo Mês"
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
              const paidCount = obs.filter((o) => o.isPaid).length;
              const unpaidCount = obs.filter((o) => !o.isPaid).length;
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
                    {unpaidCount > 0 && (
                      <div
                        className="text-[9px] sm:text-[10px] font-bold px-1 rounded truncate bg-[#FF3860]/20 text-[#FF3860] border border-[#FF3860]/30"
                        title={`${unpaidCount} conta(s) a pagar`}
                      >
                        {unpaidCount} a pagar
                      </div>
                    )}

                    {paidCount > 0 && (
                      <div
                        className="text-[9px] sm:text-[10px] font-bold px-1 rounded truncate bg-[#00D1B2]/20 text-[#00D1B2] border border-[#00D1B2]/30"
                        title={`${paidCount} conta(s) paga(s) / à vista`}
                      >
                        ✓ {paidCount} paga{paidCount > 1 ? 's' : ''}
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
                Detalhes do Dia Selecionado
              </span>
              <h3 className="text-base font-extrabold text-white font-mono-num">
                {selectedDay} de {monthsNames[selectedMonth - 1]} ({selectedYear})
              </h3>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                onClick={() => openAddExpenseModalWithDate(selectedDateStr)}
                className="px-2.5 py-1 rounded-lg bg-[#FF3860]/20 hover:bg-[#FF3860]/30 text-[#FF3860] border border-[#FF3860]/40 text-xs font-bold transition-colors cursor-pointer flex items-center gap-1"
                title="Inserir conta ou despesa neste dia"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Conta</span>
              </button>

              <button
                onClick={() => {
                  setSimulatedDate(selectedDateStr);
                  setIsAddEarningModalOpen(true);
                }}
                className="px-2.5 py-1 rounded-lg bg-[#00D1B2]/20 hover:bg-[#00D1B2]/30 text-[#00D1B2] border border-[#00D1B2]/40 text-xs font-bold transition-colors cursor-pointer flex items-center gap-1"
                title="Registrar faturamento neste dia"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{selectedEarning ? 'Editar Ganho' : 'Ganho'}</span>
              </button>
            </div>
          </div>

          {/* Quick Action Banner to Add Expense to this specific day */}
          <button
            onClick={() => openAddExpenseModalWithDate(selectedDateStr)}
            className="w-full p-2.5 rounded-xl bg-gradient-to-r from-cyan-950/40 to-slate-900 border border-cyan-500/30 hover:border-cyan-400 text-cyan-300 text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-2"
          >
            <CalendarPlus className="w-4 h-4" />
            <span>+ Inserir Conta / Pagamento para o dia {selectedDay}/{String(selectedMonth).padStart(2, '0')}</span>
          </button>

          {/* Earnings on this day */}
          <div className="bg-[#050B1A] rounded-xl p-3 border border-white/5 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[#00D1B2] uppercase tracking-wider flex items-center gap-1.5">
                <TrendingUp className="w-3.5 h-3.5" />
                Faturamento no Dia
              </span>
              {selectedEarning && (
                <span className="text-[11px] text-slate-400 font-mono-num">
                  {selectedEarning.hoursWorked || 0}h rodadas
                </span>
              )}
            </div>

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

                <button
                  type="button"
                  onClick={() => {
                    setSimulatedDate(selectedDateStr);
                    setIsAddEarningModalOpen(true);
                  }}
                  className="w-full mt-2 py-1.5 px-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-[#00D1B2] text-xs font-bold transition-colors cursor-pointer flex items-center justify-center gap-1.5 border border-white/5"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>Editar Faturamento & Custos deste Dia</span>
                </button>
              </div>
            ) : (
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span>Nenhum ganho registrado.</span>
                <button
                  onClick={() => {
                    setSimulatedDate(selectedDateStr);
                    setIsAddEarningModalOpen(true);
                  }}
                  className="text-xs text-[#00D1B2] font-semibold hover:underline cursor-pointer"
                >
                  Registrar Ganho
                </button>
              </div>
            )}
          </div>

          {/* Obligations on this day */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-cyan-400" />
                Contas & Vencimentos ({selectedObligations.length})
              </span>
              {selectedTotalRemaining > 0 ? (
                <span className="text-xs font-bold text-amber-300 font-mono-num">
                  Falta: {formatCurrency(selectedTotalRemaining)}
                </span>
              ) : selectedTotalPaid > 0 ? (
                <span className="text-xs font-bold text-[#00D1B2] font-mono-num">
                  Total Quitado: {formatCurrency(selectedTotalPaid)}
                </span>
              ) : null}
            </div>

            {selectedObligations.length === 0 ? (
              <div className="p-4 rounded-xl bg-[#050B1A] border border-white/5 text-center text-xs text-slate-400 space-y-2">
                <p>Nenhuma conta registrada para este dia.</p>
                <button
                  onClick={() => openAddExpenseModalWithDate(selectedDateStr)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#00D1B2]/10 hover:bg-[#00D1B2]/20 text-[#00D1B2] border border-[#00D1B2]/30 text-xs font-bold transition-all cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Adicionar Conta neste dia</span>
                </button>
              </div>
            ) : (
              <div className="space-y-2">
                {selectedObligations.map((ob) => (
                  <div
                    key={ob.id}
                    className={`p-3 rounded-xl border flex items-center justify-between gap-2 ${
                      ob.isPaid 
                        ? 'bg-[#050B1A] border-[#00D1B2]/30' 
                        : 'bg-[#050B1A] border-white/5'
                    }`}
                  >
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs font-bold text-white line-clamp-1">{ob.name}</span>
                        {ob.isPaid ? (
                          <span className="text-[10px] bg-[#00D1B2]/15 text-[#00D1B2] border border-[#00D1B2]/30 font-bold px-1.5 py-0.2 rounded-full flex items-center gap-0.5">
                            <Check className="w-2.5 h-2.5 stroke-[3]" />
                            Pago
                          </span>
                        ) : (
                          <span className="text-[10px] bg-amber-500/15 text-amber-300 border border-amber-500/30 font-bold px-1.5 py-0.2 rounded-full">
                            Pendente
                          </span>
                        )}
                      </div>
                      <span className="text-[10px] text-slate-400 block font-mono-num">
                        {ob.isPaid ? (
                          <span className="text-[#00D1B2]">Valor Quitado: {formatCurrency(ob.amount)}</span>
                        ) : (
                          <span>Valor: {formatCurrency(ob.amount)}</span>
                        )}
                      </span>
                    </div>

                    <div className="flex items-center gap-1">
                      {!ob.isPaid && (
                        <button
                          onClick={() => setPartialPaymentTarget({ 
                            type: ob.type, 
                            item: ob.rawItem, 
                            targetCycle: selectedYearMonth, 
                            targetDate: selectedDateStr 
                          })}
                          className="px-2.5 py-1 rounded-lg bg-[#00D1B2]/20 hover:bg-[#00D1B2]/30 text-[#00D1B2] border border-[#00D1B2]/40 text-xs font-semibold shrink-0 cursor-pointer"
                        >
                          Pagar
                        </button>
                      )}

                      <button
                        onClick={() => {
                          if (ob.type === 'card') {
                            openEditCardModal(ob.rawItem as CreditCard);
                          } else {
                            openEditExpenseModal(ob.rawItem as Expense);
                          }
                        }}
                        className="px-2 py-1 rounded-lg bg-[#0E1629] hover:bg-slate-800 text-slate-300 border border-white/5 text-xs font-semibold shrink-0 cursor-pointer flex items-center gap-1"
                        title="Editar"
                      >
                        <Edit3 className="w-3 h-3" />
                        <span>{ob.isPaid ? 'Ver / Editar' : 'Editar'}</span>
                      </button>

                      <button
                        onClick={() => {
                          setObligationToDelete({
                            id: ob.id,
                            type: ob.type,
                            name: ob.name,
                            rawItem: ob.rawItem,
                          });
                        }}
                        className="p-1.5 rounded-lg bg-[#0E1629] hover:bg-[#FF3860]/15 text-slate-500 hover:text-[#FF3860] border border-white/5 hover:border-[#FF3860]/30 transition-all cursor-pointer shrink-0"
                        title="Excluir"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* In-App Delete Confirmation Modal */}
      {obligationToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-[#0E1629] border border-[#FF3860]/30 rounded-2xl p-5 w-full max-w-md shadow-2xl space-y-4">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-[#FF3860]/15 text-[#FF3860] border border-[#FF3860]/30 shrink-0">
                <Trash2 className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-base font-bold text-white">
                  Excluir {obligationToDelete.type === 'card' ? 'Cartão' : 'Despesa'}?
                </h4>
                <p className="text-xs text-slate-400">
                  Esta ação removerá o item permanentemente
                </p>
              </div>
            </div>

            <p className="text-sm text-slate-200 bg-[#050B1A] p-3 rounded-xl border border-white/5">
              Tem certeza que deseja excluir permanentemente <strong className="text-white">"{obligationToDelete.name}"</strong>?
            </p>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setObligationToDelete(null)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={() => {
                  if (obligationToDelete.type === 'card') {
                    deleteCreditCard(obligationToDelete.rawItem.id);
                  } else {
                    deleteExpense(obligationToDelete.rawItem.id);
                  }
                  setObligationToDelete(null);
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
