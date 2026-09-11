import React, { useState } from 'react';
import { useFinancial } from '../context/FinancialContext';
import { 
  CreditCard as CardIcon, 
  Receipt, 
  Calendar, 
  CheckCircle2, 
  Plus, 
  ArrowUpRight,
  Clock,
  Sparkles,
  Check,
  Trash2,
  AlertCircle,
  X
} from 'lucide-react';
import { formatCurrency, formatRelativeDays, getNextDueDate, formatShortDateBR, getObligationCycleStatus } from '../utils/dateUtils';
import { Expense, CreditCard, EXPENSE_CATEGORY_CONFIG } from '../types';

export const NextExpensesList: React.FC = () => {
  const {
    expenses,
    creditCards,
    simulatedDate,
    openAddExpenseModalWithDate,
    openEditExpenseModal,
    openEditCardModal,
    setIsAddCardModalOpen,
    setEditingCard,
    setPartialPaymentTarget,
    deleteExpense,
    deleteCreditCard,
  } = useFinancial();

  const [activeTab, setActiveTab] = useState<'pending' | 'paid'>('pending');
  const [itemToDelete, setItemToDelete] = useState<{
    id: string;
    originalId: string;
    type: 'card' | 'expense';
    name: string;
  } | null>(null);

  // Current view cycle
  const currentViewCycle = simulatedDate ? simulatedDate.slice(0, 7) : new Date().toISOString().slice(0, 7);

  // Consolidate active obligations (unpaid or partially paid)
  interface ConsolidatedItem {
    id: string;
    originalId: string;
    type: 'card' | 'expense';
    name: string;
    categoryLabel: string;
    totalAmount: number;
    paidAmount: number;
    remainingAmount: number;
    dueDateStr: string;
    daysRemaining: number;
    isPaid: boolean;
    lastPaidDate?: string;
    rawItem: Expense | CreditCard;
    brandColor?: string;
  }

  const pendingItems: ConsolidatedItem[] = [];
  const paidItems: ConsolidatedItem[] = [];

  // Credit cards
  for (const card of creditCards) {
    const nextDue = getNextDueDate(card.dueDay, 'mensal', undefined, undefined, simulatedDate);
    const cycleStatus = getObligationCycleStatus(card, nextDue.dateStr.slice(0, 7), card.currentInvoice);
    const isPaid = cycleStatus.isPaid;

    const item: ConsolidatedItem = {
      id: `card_${card.id}`,
      originalId: card.id,
      type: 'card',
      name: `Cartão ${card.name}`,
      categoryLabel: 'Cartão de Crédito',
      totalAmount: card.currentInvoice,
      paidAmount: cycleStatus.paidAmount,
      remainingAmount: cycleStatus.remainingAmount,
      dueDateStr: nextDue.dateStr,
      daysRemaining: nextDue.daysRemaining,
      isPaid,
      lastPaidDate: cycleStatus.lastPaidDate,
      rawItem: card,
      brandColor: card.brandColor,
    };

    if (isPaid) {
      paidItems.push(item);
    } else {
      pendingItems.push(item);
    }
  }

  // Regular expenses
  for (const exp of expenses) {
    const nextDue = getNextDueDate(exp.dueDay, exp.frequency, exp.dueMonth, exp.dueYear, simulatedDate);
    const cycleStatus = getObligationCycleStatus(exp, nextDue.dateStr.slice(0, 7), exp.amount);
    const isPaid = cycleStatus.isPaid;

    const item: ConsolidatedItem = {
      id: `exp_${exp.id}`,
      originalId: exp.id,
      type: 'expense',
      name: exp.name,
      categoryLabel: exp.frequency === 'anual' ? 'Despesa Anual' : exp.frequency === 'unica' ? 'Despesa Única' : (EXPENSE_CATEGORY_CONFIG[exp.category]?.label || exp.category),
      totalAmount: exp.amount,
      paidAmount: cycleStatus.paidAmount,
      remainingAmount: cycleStatus.remainingAmount,
      dueDateStr: nextDue.dateStr,
      daysRemaining: nextDue.daysRemaining,
      isPaid,
      lastPaidDate: cycleStatus.lastPaidDate,
      rawItem: exp,
    };

    if (isPaid) {
      paidItems.push(item);
    } else {
      pendingItems.push(item);
    }
  }

  // Sort pending chronologically
  pendingItems.sort((a, b) => a.daysRemaining - b.daysRemaining);

  const displayList = activeTab === 'pending' ? pendingItems.slice(0, 8) : paidItems.slice(0, 8);

  const handleConfirmDelete = () => {
    if (!itemToDelete) return;
    if (itemToDelete.type === 'card') {
      deleteCreditCard(itemToDelete.originalId);
    } else {
      deleteExpense(itemToDelete.originalId);
    }
    setItemToDelete(null);
  };

  return (
    <div className="rounded-2xl bg-[#0E1629] border border-white/5 p-4 sm:p-5 space-y-4 shadow-xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
            <Clock className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm sm:text-base font-bold text-white tracking-tight">
              Contas & Vencimentos
            </h3>
            <p className="text-xs text-slate-400">
              Controle de contas a pagar e pagamentos à vista realizados
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            onClick={() => openAddExpenseModalWithDate()}
            className="text-xs font-semibold px-2.5 py-1.5 rounded-lg bg-[#050B1A] hover:bg-slate-800 text-slate-200 border border-white/5 transition-colors flex items-center gap-1 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Despesa</span>
          </button>
          <button
            onClick={() => {
              setEditingCard(null);
              setIsAddCardModalOpen(true);
            }}
            className="text-xs font-semibold px-2.5 py-1.5 rounded-lg bg-[#050B1A] hover:bg-slate-800 text-purple-300 border border-purple-500/30 transition-colors flex items-center gap-1 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Cartão</span>
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-white/5 pb-2">
        <button
          onClick={() => setActiveTab('pending')}
          className={`text-xs font-bold px-3 py-1.5 rounded-xl transition-all cursor-pointer flex items-center gap-1.5 ${
            activeTab === 'pending'
              ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <span>A Pagar / Pendentes</span>
          <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-amber-500/30 font-mono-num">
            {pendingItems.length}
          </span>
        </button>

        <button
          onClick={() => setActiveTab('paid')}
          className={`text-xs font-bold px-3 py-1.5 rounded-xl transition-all cursor-pointer flex items-center gap-1.5 ${
            activeTab === 'paid'
              ? 'bg-[#00D1B2]/20 text-[#00D1B2] border border-[#00D1B2]/30'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <CheckCircle2 className="w-3.5 h-3.5" />
          <span>Já Pagas / À Vista</span>
          <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-[#00D1B2]/30 font-mono-num">
            {paidItems.length}
          </span>
        </button>
      </div>

      {/* List */}
      {displayList.length === 0 ? (
        <div className="py-8 text-center bg-[#050B1A]/60 rounded-xl border border-white/5 space-y-2">
          <div className="w-10 h-10 mx-auto rounded-full bg-[#00D1B2]/10 border border-[#00D1B2]/20 flex items-center justify-center text-[#00D1B2]">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <p className="text-sm font-semibold text-slate-200">
            {activeTab === 'pending' ? 'Tudo pago por enquanto!' : 'Nenhum pagamento registrado como quitado'}
          </p>
          <p className="text-xs text-slate-400 max-w-xs mx-auto">
            {activeTab === 'pending'
              ? 'Não há contas ou faturas pendentes nos próximos dias.'
              : 'As contas pagas e pagamentos à vista aparecerão nesta aba.'}
          </p>
        </div>
      ) : (
        <div className="space-y-2.5">
          {displayList.map((item) => {
            const rel = formatRelativeDays(item.daysRemaining);
            const [y, m, d] = item.dueDateStr.split('-');
            const formattedDate = `${d}/${m}`;

            return (
              <div
                key={item.id}
                className="group flex flex-col sm:flex-row sm:items-center justify-between p-3 rounded-xl bg-[#050B1A]/90 hover:bg-[#050B1A] border border-white/5 hover:border-slate-700 transition-all gap-3"
              >
                {/* Left: Info */}
                <div className="flex items-center gap-3">
                  <div
                    className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0 border"
                    style={{
                      backgroundColor: item.isPaid 
                        ? '#00D1B220' 
                        : (item.brandColor ? `${item.brandColor}25` : '#16213E'),
                      borderColor: item.isPaid 
                        ? '#00D1B250' 
                        : (item.brandColor ? `${item.brandColor}60` : '#22335C'),
                      color: item.isPaid ? '#00D1B2' : (item.brandColor || '#94a3b8'),
                    }}
                  >
                    {item.type === 'card' ? <CardIcon className="w-4 h-4" /> : <Receipt className="w-4 h-4" />}
                  </div>

                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold text-slate-100 group-hover:text-white transition-colors">
                        {item.name}
                      </span>
                      {item.isPaid ? (
                        <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full border bg-[#00D1B2]/15 text-[#00D1B2] border-[#00D1B2]/30 flex items-center gap-1">
                          <Check className="w-3 h-3 stroke-[3]" />
                          Pago / À Vista
                        </span>
                      ) : (
                        <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${rel.badgeColor}`}>
                          {rel.text}
                        </span>
                      )}
                    </div>

                    <div className="text-xs text-slate-400 flex items-center gap-2 mt-0.5">
                      <span>Vencimento: <strong className="text-slate-300">{formattedDate}</strong></span>
                      {item.lastPaidDate && (
                        <span className="text-slate-500 font-mono-num">
                          • Quitado em {formatShortDateBR(item.lastPaidDate)}
                        </span>
                      )}
                      {!item.isPaid && item.paidAmount > 0 && (
                        <span className="text-[#00D1B2] font-medium">
                          (R$ {item.paidAmount.toFixed(2)} já pago)
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Right: Amount & Action */}
                <div className="flex items-center justify-between sm:justify-end gap-3 pl-12 sm:pl-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-white/5">
                  <div className="text-left sm:text-right">
                    <span className="text-xs text-slate-400 block sm:hidden uppercase font-semibold">
                      {item.isPaid ? 'Valor Quitado' : 'Valor Restante'}
                    </span>
                    <span className={`text-sm sm:text-base font-bold font-mono-num ${item.isPaid ? 'text-[#00D1B2]' : 'text-slate-100'}`}>
                      {formatCurrency(item.isPaid ? item.totalAmount : item.remainingAmount)}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    {!item.isPaid && (
                      <button
                        onClick={() => setPartialPaymentTarget({ type: item.type, item: item.rawItem })}
                        className="px-3 py-1.5 rounded-lg bg-[#00D1B2]/20 hover:bg-[#00D1B2]/30 text-[#00D1B2] border border-[#00D1B2]/40 text-xs font-bold transition-all cursor-pointer flex items-center gap-1"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Pagar</span>
                      </button>
                    )}

                    <button
                      onClick={() => {
                        if (item.type === 'card') {
                          openEditCardModal(item.rawItem as CreditCard);
                        } else {
                          openEditExpenseModal(item.rawItem as Expense);
                        }
                      }}
                      className="px-2.5 py-1.5 rounded-lg bg-[#0E1629] hover:bg-slate-800 text-slate-300 text-xs border border-white/5 transition-colors cursor-pointer flex items-center gap-1"
                      title="Editar dados desta conta ou alterar valor/vencimento"
                    >
                      <span>{item.isPaid ? 'Ver / Editar' : 'Editar'}</span>
                    </button>

                    <button
                      onClick={() => {
                        setItemToDelete({
                          id: item.id,
                          originalId: item.originalId,
                          type: item.type,
                          name: item.name,
                        });
                      }}
                      className="p-1.5 rounded-lg bg-[#0E1629] hover:bg-[#FF3860]/15 text-slate-500 hover:text-[#FF3860] border border-white/5 hover:border-[#FF3860]/30 transition-all cursor-pointer"
                      title="Excluir despesa"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* In-App Delete Confirmation Modal */}
      {itemToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-[#0E1629] border border-[#FF3860]/30 rounded-2xl p-5 w-full max-w-md shadow-2xl space-y-4">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-[#FF3860]/15 text-[#FF3860] border border-[#FF3860]/30 shrink-0">
                <Trash2 className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-base font-bold text-white">
                  Excluir {itemToDelete.type === 'card' ? 'Cartão' : 'Despesa'}?
                </h4>
                <p className="text-xs text-slate-400">
                  Esta ação é irreversível
                </p>
              </div>
            </div>

            <p className="text-sm text-slate-200 bg-[#050B1A] p-3 rounded-xl border border-white/5">
              Tem certeza que deseja excluir permanentemente <strong className="text-white">"{itemToDelete.name}"</strong>?
              O cálculo de metas diárias e gargalos será reajustado automaticamente.
            </p>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setItemToDelete(null)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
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
