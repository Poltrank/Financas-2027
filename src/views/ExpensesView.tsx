import React, { useState } from 'react';
import { useFinancial } from '../context/FinancialContext';
import { 
  Receipt, 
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
  Tag
} from 'lucide-react';
import { formatCurrency, formatRelativeDays, getNextDueDate, getObligationCycleStatus } from '../utils/dateUtils';
import { Expense, EXPENSE_CATEGORY_CONFIG } from '../types';

export const ExpensesView: React.FC = () => {
  const {
    expenses,
    simulatedDate,
    openAddExpenseModalWithDate,
    openEditExpenseModal,
    setPartialPaymentTarget,
    deleteExpense,
  } = useFinancial();

  const currentCycle = simulatedDate ? simulatedDate.slice(0, 7) : new Date().toISOString().slice(0, 7);

  const [activeFilter, setActiveFilter] = useState<'all' | 'pending' | 'paid' | 'monthly' | 'annual' | 'unica' | 'vehicle'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [expenseToDelete, setExpenseToDelete] = useState<Expense | null>(null);

  const vehicleCategories = ['financiamento', 'aluguel', 'seguro', 'ipva', 'licenciamento', 'manutencao', 'oleo', 'pneus', 'combustivel'];

  // Filter expenses
  const filteredExpenses = expenses.filter((exp) => {
    const cycleStatus = getObligationCycleStatus(exp, currentCycle, exp.amount);
    const isPaid = cycleStatus.isPaid;
    const matchesSearch = exp.name.toLowerCase().includes(searchQuery.toLowerCase()) || exp.category.toLowerCase().includes(searchQuery.toLowerCase());

    if (!matchesSearch) return false;

    switch (activeFilter) {
      case 'pending':
        return !isPaid;
      case 'paid':
        return isPaid;
      case 'monthly':
        return exp.frequency === 'mensal';
      case 'annual':
        return exp.frequency === 'anual';
      case 'unica':
        return exp.frequency === 'unica';
      case 'vehicle':
        return vehicleCategories.includes(exp.category);
      case 'all':
      default:
        return true;
    }
  });

  // Calculate totals
  let totalPending = 0;
  let totalPaid = 0;
  let totalAnnualProvisions = 0;

  for (const exp of expenses) {
    const cycleStatus = getObligationCycleStatus(exp, currentCycle, exp.amount);
    if (cycleStatus.isPaid) {
      totalPaid += exp.amount;
    } else {
      totalPending += cycleStatus.remainingAmount;
    }
    if (exp.frequency === 'anual') {
      totalAnnualProvisions += exp.amount / 12;
    }
  }

  return (
    <div className="space-y-6 pb-20">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[#0E1629] border border-[#FF3860]/30 rounded-2xl p-4 sm:p-5 shadow-xl">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-xl bg-[#FF3860]/15 text-[#FF3860] border border-[#FF3860]/30">
            <Receipt className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-lg sm:text-xl font-bold text-white tracking-tight">
              Minhas Despesas & Contas
            </h2>
            <p className="text-xs text-slate-400">
              Gerencie financiamentos, IPVA, manutenção, moradia e despesas fixas ou sazonais.
            </p>
          </div>
        </div>

        <button
          onClick={() => openAddExpenseModalWithDate()}
          className="px-4 py-2.5 rounded-xl bg-[#FF3860] hover:bg-[#e03153] text-white font-bold text-xs sm:text-sm transition-all shadow-md shadow-[#FF3860]/20 flex items-center justify-center gap-2 cursor-pointer"
        >
          <Plus className="w-4 h-4 stroke-[3]" />
          <span>Nova Despesa</span>
        </button>
      </div>

      {/* Summary KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="bg-[#0E1629] border border-white/5 rounded-xl p-3.5 space-y-1 shadow-lg">
          <span className="text-[11px] font-semibold uppercase text-slate-400 block">Total a Pagar (Pendentes)</span>
          <span className="text-lg sm:text-xl font-extrabold text-amber-300 font-mono-num block">
            {formatCurrency(totalPending)}
          </span>
          <span className="text-[10px] text-slate-500 block">Contas ativas deste período</span>
        </div>

        <div className="bg-[#0E1629] border border-white/5 rounded-xl p-3.5 space-y-1 shadow-lg">
          <span className="text-[11px] font-semibold uppercase text-slate-400 block">Já Quitadas Neste Mês</span>
          <span className="text-lg sm:text-xl font-extrabold text-[#00D1B2] font-mono-num block">
            {formatCurrency(totalPaid)}
          </span>
          <span className="text-[10px] text-slate-500 block">Despesas com baixa</span>
        </div>

        <div className="bg-[#0E1629] border border-white/5 rounded-xl p-3.5 space-y-1 shadow-lg">
          <span className="text-[11px] font-semibold uppercase text-slate-400 block">Provisão Anual Mensal</span>
          <span className="text-lg sm:text-xl font-extrabold text-cyan-300 font-mono-num block">
            {formatCurrency(totalAnnualProvisions)}
            <span className="text-xs font-normal text-slate-400">/mês</span>
          </span>
          <span className="text-[10px] text-slate-500 block">Para IPVA, Licenc. e Seguro</span>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-[#0E1629] border border-white/5 p-3 rounded-xl shadow-md">
        {/* Filter Chips */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar w-full sm:w-auto">
          {[
            { id: 'all', label: 'Todas' },
            { id: 'pending', label: 'Pendentes' },
            { id: 'monthly', label: 'Mensais' },
            { id: 'annual', label: 'Anuais' },
            { id: 'unica', label: 'Eventuais / Únicas ⚡' },
            { id: 'vehicle', label: 'Veículo 🚗' },
            { id: 'paid', label: 'Pagas' },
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
            placeholder="Buscar despesa..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-[#050B1A] border border-white/5 rounded-lg px-3 py-1.5 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-[#FF3860]"
          />
        </div>
      </div>

      {/* Expenses List Grid */}
      {filteredExpenses.length === 0 ? (
        <div className="py-12 text-center bg-[#0E1629] rounded-2xl border border-white/5 p-6 space-y-3 shadow-xl">
          <Receipt className="w-10 h-10 mx-auto text-slate-600" />
          <h3 className="text-sm font-bold text-slate-300">Nenhuma despesa encontrada</h3>
          <p className="text-xs text-slate-500">Tente ajustar seus filtros ou adicione uma nova despesa.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredExpenses.map((exp) => {
            const nextDue = getNextDueDate(exp.dueDay, exp.frequency, exp.dueMonth, exp.dueYear, simulatedDate);
            const rel = formatRelativeDays(nextDue.daysRemaining);
            const cycleStatus = getObligationCycleStatus(exp, nextDue.dateStr.slice(0, 7), exp.amount);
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
                          Paga ✅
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
                      <span className="text-slate-400">Valor Pago:</span>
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

                {/* Annual Provision Tip */}
                {exp.frequency === 'anual' && (
                  <div className="text-[11px] text-cyan-300 bg-cyan-950/25 p-2 rounded-lg border border-cyan-500/20 flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 shrink-0" />
                    <span>
                      Guarde <strong>{formatCurrency(exp.amount / 12)}/mês</strong> para não sentir o impacto do vencimento.
                    </span>
                  </div>
                )}

                {/* Footer Action */}
                <div className="pt-2 flex items-center justify-between gap-2 border-t border-white/5">
                  <span className="text-xs text-slate-400 font-mono-num">
                    Restante: <strong className="text-amber-300">{formatCurrency(remaining)}</strong>
                  </span>

                  <button
                    onClick={() => setPartialPaymentTarget({ 
                      type: 'expense', 
                      item: exp, 
                      targetCycle: nextDue.dateStr.slice(0, 7),
                      targetDate: nextDue.dateStr 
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
              As metas de faturamento e gargalos diários serão recalculados.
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
