import React, { useState, useEffect } from 'react';
import { useFinancial } from '../context/FinancialContext';
import { Expense, CreditCard } from '../types';
import { X, CheckCircle2, DollarSign, ArrowRight } from 'lucide-react';
import { formatCurrency, getObligationCycleStatus, getTodayString } from '../utils/dateUtils';

export const PartialPaymentModal: React.FC = () => {
  const {
    partialPaymentTarget,
    setPartialPaymentTarget,
    recordExpensePayment,
    recordCardPayment,
    simulatedDate,
  } = useFinancial();

  const [paymentType, setPaymentType] = useState<'full' | 'partial'>('full');
  const [partialAmount, setPartialAmount] = useState('');

  if (!partialPaymentTarget) return null;

  const { type, item, targetCycle, targetDate } = partialPaymentTarget;
  const activeCycle = targetCycle || (targetDate ? targetDate.slice(0, 7) : (simulatedDate || getTodayString()).slice(0, 7));
  const isCard = type === 'card';
  const totalAmount = isCard ? (item as CreditCard).currentInvoice : (item as Expense).amount;

  const cycleStatus = getObligationCycleStatus(item, activeCycle, totalAmount);
  const paidAlready = cycleStatus.paidAmount || 0;
  const remaining = cycleStatus.remainingAmount;

  const numPartial = parseFloat(partialAmount) || 0;
  const newRemainingAfterPayment = paymentType === 'full' ? 0 : Math.max(0, remaining - numPartial);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const paymentDateToUse = targetDate || simulatedDate || getTodayString();
    if (paymentType === 'full') {
      if (isCard) {
        recordCardPayment(item.id, remaining, true, activeCycle, paymentDateToUse);
      } else {
        recordExpensePayment(item.id, remaining, true, activeCycle, paymentDateToUse);
      }
    } else {
      if (numPartial <= 0) return;
      if (isCard) {
        recordCardPayment(item.id, numPartial, numPartial >= remaining, activeCycle, paymentDateToUse);
      } else {
        recordExpensePayment(item.id, numPartial, numPartial >= remaining, activeCycle, paymentDateToUse);
      }
    }
    setPartialPaymentTarget(null);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="bg-[#0E1629] border border-white/10 rounded-2xl w-full max-w-md max-h-[92vh] flex flex-col shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-white/5 bg-[#0E1629]">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-[#00D1B2]/10 text-[#00D1B2] border border-[#00D1B2]/20">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white tracking-tight">
                Registrar Pagamento / Baixa
              </h3>
              <p className="text-xs text-slate-400 truncate max-w-[240px]">
                {item.name}
              </p>
            </div>
          </div>

          <button
            onClick={() => setPartialPaymentTarget(null)}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-4 sm:p-5 space-y-4 text-slate-200">
          {/* Summary Card */}
          <div className="bg-[#050B1A] border border-white/5 rounded-xl p-3.5 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-400">Valor Total:</span>
              <span className="font-bold text-white font-mono-num">{formatCurrency(totalAmount)}</span>
            </div>
            {paidAlready > 0 && (
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-400">Já Pago Anteriormente:</span>
                <span className="font-semibold text-[#00D1B2] font-mono-num">{formatCurrency(paidAlready)}</span>
              </div>
            )}
            <div className="flex items-center justify-between text-xs pt-1 border-t border-white/5">
              <span className="font-semibold text-slate-300">Saldo Restante Atual:</span>
              <span className="font-extrabold text-amber-300 font-mono-num text-sm">{formatCurrency(remaining)}</span>
            </div>
          </div>

          {/* Payment Type Selection */}
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setPaymentType('full')}
              className={`py-2.5 px-3 rounded-xl text-xs font-bold transition-all cursor-pointer border ${
                paymentType === 'full'
                  ? 'bg-[#00D1B2]/20 border-[#00D1B2]/40 text-[#00D1B2] shadow-sm shadow-[#00D1B2]/20'
                  : 'bg-[#050B1A] border-white/5 text-slate-400 hover:text-slate-200'
              }`}
            >
              ✅ Quitar Total ({formatCurrency(remaining)})
            </button>
            <button
              type="button"
              onClick={() => setPaymentType('partial')}
              className={`py-2.5 px-3 rounded-xl text-xs font-bold transition-all cursor-pointer border ${
                paymentType === 'partial'
                  ? 'bg-cyan-500/20 border-cyan-500/40 text-cyan-300 shadow-sm shadow-cyan-500/20'
                  : 'bg-[#050B1A] border-white/5 text-slate-400 hover:text-slate-200'
              }`}
            >
              💵 Pagamento Parcial
            </button>
          </div>

          {/* Partial Input */}
          {paymentType === 'partial' && (
            <div className="p-3 bg-[#050B1A] border border-white/5 rounded-xl space-y-2">
              <label className="block text-xs font-semibold text-slate-300">
                Quanto você está pagando agora?
              </label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs text-slate-500 font-bold">R$</span>
                <input
                  type="number"
                  step="0.01"
                  min="0.01"
                  max={remaining}
                  required
                  placeholder="0,00"
                  value={partialAmount}
                  onChange={(e) => setPartialAmount(e.target.value)}
                  className="w-full bg-[#0E1629] border border-white/10 rounded-lg pl-8 pr-3 py-2 text-sm text-white font-mono-num font-bold focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div className="flex items-center justify-between text-xs text-slate-400 pt-1">
                <span>Restante após este pagamento:</span>
                <span className="font-bold text-amber-300 font-mono-num">
                  {formatCurrency(newRemainingAfterPayment)}
                </span>
              </div>
            </div>
          )}

          {/* Actions */}
          <div className="pt-2 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => setPartialPaymentTarget(null)}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-[#00D1B2] hover:bg-[#00c4a7] text-slate-950 font-bold text-xs sm:text-sm shadow-md shadow-[#00D1B2]/20 transition-all cursor-pointer"
            >
              Confirmar Pagamento
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
