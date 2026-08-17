import React from 'react';
import { useFinancial } from '../context/FinancialContext';
import { 
  CreditCard as CardIcon, 
  Receipt, 
  Calendar, 
  CheckCircle2, 
  Plus, 
  ArrowUpRight,
  Clock,
  Sparkles
} from 'lucide-react';
import { formatCurrency, formatRelativeDays, getNextDueDate } from '../utils/dateUtils';
import { Expense, CreditCard } from '../types';

export const NextExpensesList: React.FC = () => {
  const {
    expenses,
    creditCards,
    simulatedDate,
    setIsAddExpenseModalOpen,
    setIsAddCardModalOpen,
    setEditingExpense,
    setEditingCard,
    setPartialPaymentTarget,
  } = useFinancial();

  // Consolidate all active obligations (unpaid or partially paid)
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
    rawItem: Expense | CreditCard;
    brandColor?: string;
  }

  const items: ConsolidatedItem[] = [];

  // Credit cards
  for (const card of creditCards) {
    const paid = card.paidAmount || 0;
    const remaining = Math.max(0, card.currentInvoice - paid);
    if (remaining > 0 && card.status !== 'paga') {
      const nextDue = getNextDueDate(card.dueDay, 'mensal', undefined, undefined, simulatedDate);
      items.push({
        id: `card_${card.id}`,
        originalId: card.id,
        type: 'card',
        name: `Cartão ${card.name}`,
        categoryLabel: 'Cartão de Crédito',
        totalAmount: card.currentInvoice,
        paidAmount: paid,
        remainingAmount: remaining,
        dueDateStr: nextDue.dateStr,
        daysRemaining: nextDue.daysRemaining,
        rawItem: card,
        brandColor: card.brandColor,
      });
    }
  }

  // Regular expenses
  for (const exp of expenses) {
    const paid = exp.paidAmount || 0;
    const remaining = Math.max(0, exp.amount - paid);
    if (remaining > 0 && exp.status !== 'paga') {
      const nextDue = getNextDueDate(exp.dueDay, exp.frequency, exp.dueMonth, exp.dueYear, simulatedDate);
      items.push({
        id: `exp_${exp.id}`,
        originalId: exp.id,
        type: 'expense',
        name: exp.name,
        categoryLabel: exp.frequency === 'anual' ? 'Despesa Anual' : exp.category,
        totalAmount: exp.amount,
        paidAmount: paid,
        remainingAmount: remaining,
        dueDateStr: nextDue.dateStr,
        daysRemaining: nextDue.daysRemaining,
        rawItem: exp,
      });
    }
  }

  // Sort chronologically
  items.sort((a, b) => a.daysRemaining - b.daysRemaining);

  const displayItems = items.slice(0, 6);

  return (
    <div className="rounded-2xl bg-[#0E1629] border border-white/5 p-4 sm:p-5 space-y-4 shadow-xl">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
            <Clock className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm sm:text-base font-bold text-white tracking-tight">
              Próximos Vencimentos
            </h3>
            <p className="text-xs text-slate-400">
              Fila cronológica de obrigações prioritárias
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            onClick={() => setIsAddExpenseModalOpen(true)}
            className="text-xs font-semibold px-2.5 py-1.5 rounded-lg bg-[#050B1A] hover:bg-slate-800 text-slate-200 border border-white/5 transition-colors flex items-center gap-1 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Despesa</span>
          </button>
          <button
            onClick={() => setIsAddCardModalOpen(true)}
            className="text-xs font-semibold px-2.5 py-1.5 rounded-lg bg-[#050B1A] hover:bg-slate-800 text-purple-300 border border-purple-500/30 transition-colors flex items-center gap-1 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Cartão</span>
          </button>
        </div>
      </div>

      {/* List */}
      {displayItems.length === 0 ? (
        <div className="py-8 text-center bg-[#050B1A]/60 rounded-xl border border-white/5 space-y-2">
          <div className="w-10 h-10 mx-auto rounded-full bg-[#00D1B2]/10 border border-[#00D1B2]/20 flex items-center justify-center text-[#00D1B2]">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <p className="text-sm font-semibold text-slate-200">
            Tudo pago por enquanto!
          </p>
          <p className="text-xs text-slate-400 max-w-xs mx-auto">
            Não há contas ou faturas pendentes nos próximos dias.
          </p>
        </div>
      ) : (
        <div className="space-y-2.5">
          {displayItems.map((item) => {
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
                      backgroundColor: item.brandColor ? `${item.brandColor}25` : '#16213E',
                      borderColor: item.brandColor ? `${item.brandColor}60` : '#22335C',
                      color: item.brandColor || '#94a3b8',
                    }}
                  >
                    {item.type === 'card' ? <CardIcon className="w-4 h-4" /> : <Receipt className="w-4 h-4" />}
                  </div>

                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold text-slate-100 group-hover:text-white transition-colors">
                        {item.name}
                      </span>
                      <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${rel.badgeColor}`}>
                        {rel.text}
                      </span>
                    </div>

                    <div className="text-xs text-slate-400 flex items-center gap-2 mt-0.5">
                      <span>Vence dia <strong className="text-slate-300">{formattedDate}</strong></span>
                      {item.paidAmount > 0 && (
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
                    <span className="text-xs text-slate-400 block sm:hidden uppercase font-semibold">Valor Restante</span>
                    <span className="text-sm sm:text-base font-bold font-mono-num text-slate-100">
                      {formatCurrency(item.remainingAmount)}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => setPartialPaymentTarget({ type: item.type, item: item.rawItem })}
                      className="px-3 py-1.5 rounded-lg bg-[#00D1B2]/20 hover:bg-[#00D1B2]/30 text-[#00D1B2] border border-[#00D1B2]/40 text-xs font-bold transition-all cursor-pointer flex items-center gap-1"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Pagar</span>
                    </button>

                    <button
                      onClick={() => {
                        if (item.type === 'card') {
                          setEditingCard(item.rawItem as CreditCard);
                          setIsAddCardModalOpen(true);
                        } else {
                          setEditingExpense(item.rawItem as Expense);
                          setIsAddExpenseModalOpen(true);
                        }
                      }}
                      className="px-2 py-1.5 rounded-lg bg-[#0E1629] hover:bg-slate-800 text-slate-300 text-xs border border-white/5 transition-colors cursor-pointer"
                      title="Editar"
                    >
                      Editar
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
