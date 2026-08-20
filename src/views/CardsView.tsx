import React from 'react';
import { useFinancial } from '../context/FinancialContext';
import { 
  CreditCard as CardIcon, 
  Plus, 
  CheckCircle2, 
  Edit, 
  Calendar, 
  Sparkles, 
  AlertCircle, 
  DollarSign,
  Layers,
  ArrowRight
} from 'lucide-react';
import { formatCurrency, formatRelativeDays, getNextDueDate, getObligationCycleStatus } from '../utils/dateUtils';
import { CreditCard } from '../types';

export const CardsView: React.FC = () => {
  const {
    creditCards,
    simulatedDate,
    setIsAddCardModalOpen,
    setEditingCard,
    openEditCardModal,
    setPartialPaymentTarget,
  } = useFinancial();

  // Calculate stats for all cards
  let totalInvoiceSum = 0;
  let totalPaidSum = 0;
  let totalRemainingSum = 0;

  const cardCardsWithCalculations = creditCards.map((card) => {
    const nextDue = getNextDueDate(card.dueDay, 'mensal', undefined, undefined, simulatedDate);
    const cycleStatus = getObligationCycleStatus(card, nextDue.dateStr.slice(0, 7), card.currentInvoice);
    const paid = cycleStatus.paidAmount;
    const remaining = cycleStatus.remainingAmount;
    const daysRemaining = Math.max(1, nextDue.daysRemaining);
    const dailyPace = remaining > 0 ? remaining / daysRemaining : 0;

    totalInvoiceSum += card.currentInvoice;
    totalPaidSum += paid;
    totalRemainingSum += remaining;

    return {
      card,
      paid,
      remaining,
      nextDueDate: nextDue.dateStr,
      daysRemaining: nextDue.daysRemaining,
      dailyPace,
      isPaid: cycleStatus.isPaid,
    };
  });

  return (
    <div className="space-y-6 pb-20">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[#0E1629] border border-purple-500/30 rounded-2xl p-4 sm:p-5 shadow-xl">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-xl bg-purple-500/15 text-purple-400 border border-purple-500/30">
            <CardIcon className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-lg sm:text-xl font-bold text-white tracking-tight">
              Meus Cartões de Crédito
            </h2>
            <p className="text-xs text-slate-400">
              Cadastre quantos cartões quiser. O CPMA calcula o ritmo diário exato de cada fatura.
            </p>
          </div>
        </div>

        <button
          onClick={() => {
            setEditingCard(null);
            setIsAddCardModalOpen(true);
          }}
          className="px-4 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs sm:text-sm transition-all shadow-md shadow-purple-600/20 flex items-center justify-center gap-2 cursor-pointer"
        >
          <Plus className="w-4 h-4 stroke-[3]" />
          <span>Adicionar Cartão</span>
        </button>
      </div>

      {/* Summary KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="bg-[#0E1629] border border-white/5 rounded-xl p-3.5 space-y-1 shadow-lg">
          <span className="text-[11px] font-semibold uppercase text-slate-400 block">Total em Faturas</span>
          <span className="text-lg sm:text-xl font-extrabold text-white font-mono-num block">
            {formatCurrency(totalInvoiceSum)}
          </span>
          <span className="text-[10px] text-slate-500 block">Soma de todos os cartões</span>
        </div>

        <div className="bg-[#0E1629] border border-white/5 rounded-xl p-3.5 space-y-1 shadow-lg">
          <span className="text-[11px] font-semibold uppercase text-slate-400 block">Já Pago / Amortizado</span>
          <span className="text-lg sm:text-xl font-extrabold text-[#00D1B2] font-mono-num block">
            {formatCurrency(totalPaidSum)}
          </span>
          <span className="text-[10px] text-slate-500 block">Baixas efetuadas</span>
        </div>

        <div className="bg-[#0E1629] border border-white/5 rounded-xl p-3.5 space-y-1 shadow-lg">
          <span className="text-[11px] font-semibold uppercase text-slate-400 block">Saldo Restante a Pagar</span>
          <span className="text-lg sm:text-xl font-extrabold text-amber-300 font-mono-num block">
            {formatCurrency(totalRemainingSum)}
          </span>
          <span className="text-[10px] text-slate-500 block">Obrigações ativas</span>
        </div>
      </div>

      {/* Cards List Grid */}
      {creditCards.length === 0 ? (
        <div className="py-12 text-center bg-[#0E1629] rounded-2xl border border-white/5 p-6 space-y-3 shadow-xl">
          <div className="w-12 h-12 mx-auto rounded-full bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400">
            <CardIcon className="w-6 h-6" />
          </div>
          <h3 className="text-base font-bold text-white">Nenhum cartão cadastrado</h3>
          <p className="text-xs text-slate-400 max-w-sm mx-auto">
            Adicione seus cartões (Nubank, Inter, Itaú, C6, etc.) para que o aplicativo acompanhe as faturas automaticamente.
          </p>
          <button
            onClick={() => {
              setEditingCard(null);
              setIsAddCardModalOpen(true);
            }}
            className="px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs transition-colors cursor-pointer"
          >
            + Adicionar Primeiro Cartão
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
          {cardCardsWithCalculations.map(({ card, paid, remaining, nextDueDate, daysRemaining, dailyPace, isPaid }) => {
            const rel = formatRelativeDays(daysRemaining);
            const [y, m, d] = nextDueDate.split('-');
            const formattedDate = `${d}/${m}`;

            return (
              <div
                key={card.id}
                className="rounded-2xl bg-[#0E1629] border border-white/5 hover:border-slate-700 p-4 sm:p-5 flex flex-col justify-between space-y-4 shadow-xl transition-all"
              >
                {/* Top: Card Header & Visual Badge */}
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div
                      className="w-10 h-10 rounded-xl flex items-center justify-center font-bold text-white shadow-md text-sm border"
                      style={{
                        backgroundColor: card.brandColor || '#820ad1',
                        borderColor: `${card.brandColor || '#820ad1'}80`,
                      }}
                    >
                      <CardIcon className="w-5 h-5" />
                    </div>

                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="text-base font-bold text-white">
                          {card.name}
                        </h3>
                        {isPaid && (
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#00D1B2]/20 text-[#00D1B2] border border-[#00D1B2]/40">
                            Paga ✅
                          </span>
                        )}
                      </div>
                      <span className="text-xs text-slate-400">
                        Melhor dia (fechamento): <strong>dia {card.closingDay || 3}</strong>
                      </span>
                    </div>
                  </div>

                  <button
                    onClick={() => openEditCardModal(card)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
                    title="Editar Cartão"
                  >
                    <Edit className="w-4 h-4" />
                  </button>
                </div>

                {/* Card Invoice Details */}
                <div className="bg-[#050B1A] rounded-xl p-3.5 border border-white/5 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-400">Fatura Total:</span>
                    <span className="font-bold text-slate-100 font-mono-num">
                      {formatCurrency(card.currentInvoice)}
                    </span>
                  </div>

                  {paid > 0 && (
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-400">Valor Já Pago:</span>
                      <span className="font-semibold text-[#00D1B2] font-mono-num">
                        {formatCurrency(paid)}
                      </span>
                    </div>
                  )}

                  <div className="flex items-center justify-between text-xs pt-1 border-t border-white/5">
                    <span className="font-semibold text-slate-300">Vencimento:</span>
                    <div className="flex items-center gap-1.5">
                      <span className="font-bold text-white font-mono-num">
                        Dia {card.dueDay} ({formattedDate})
                      </span>
                      <span className={`text-[10px] font-semibold px-1.5 py-0.2 rounded border ${rel.badgeColor}`}>
                        {rel.text}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Smart Recommendation for this Card */}
                {!isPaid ? (
                  <div className="p-3 rounded-xl bg-purple-950/20 border border-purple-500/30 space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold text-purple-300 uppercase tracking-wider flex items-center gap-1">
                        <Sparkles className="w-3.5 h-3.5" />
                        Ritmo Recomendado Para Este Cartão
                      </span>
                      <span className="text-sm font-extrabold text-white font-mono-num">
                        {formatCurrency(dailyPace)}
                        <span className="text-[10px] font-normal text-slate-400">/dia</span>
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-300 leading-relaxed">
                      Você precisa separar aproximadamente <strong>{formatCurrency(dailyPace)} por dia</strong> para pagar sua fatura de {formatCurrency(remaining)} até o dia {card.dueDay}.
                    </p>
                  </div>
                ) : (
                  <div className="p-3 rounded-xl bg-[#00D1B2]/10 border border-[#00D1B2]/30 text-xs text-[#00D1B2] flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#00D1B2] shrink-0" />
                    <span>Fatura 100% quitada! Nenhuma reserva diária necessária até o próximo fechamento.</span>
                  </div>
                )}

                {/* Card Action Buttons */}
                <div className="pt-2 flex items-center justify-between gap-2 border-t border-white/5">
                  <span className="text-xs text-slate-400 font-mono-num">
                    Saldo Restante: <strong className="text-amber-300">{formatCurrency(remaining)}</strong>
                  </span>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setPartialPaymentTarget({ 
                        type: 'card', 
                        item: card, 
                        targetCycle: nextDueDate.slice(0, 7),
                        targetDate: nextDueDate 
                      })}
                      className="px-3.5 py-1.5 rounded-xl bg-[#00D1B2] hover:bg-[#00c4a7] text-slate-950 font-bold text-xs shadow-sm shadow-[#00D1B2]/20 transition-all cursor-pointer flex items-center gap-1"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>{isPaid ? 'Novo Pagamento' : 'Pagar Fatura'}</span>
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
