import React from 'react';
import { useFinancial } from '../context/FinancialContext';
import { 
  ShieldCheck, 
  AlertTriangle, 
  AlertOctagon, 
  CheckCircle2, 
  Info,
  Calendar,
  PiggyBank,
  Wrench
} from 'lucide-react';
import { formatCurrency } from '../utils/dateUtils';

export const FinancialHealthCard: React.FC = () => {
  const { calculation, profile, updateProfile } = useFinancial();

  const getStatusDetails = () => {
    switch (calculation.healthStatus) {
      case 'tranquilo':
        return {
          icon: <CheckCircle2 className="w-5 h-5 text-[#00D1B2]" />,
          title: 'Saúde Financeira: Tranquila',
          color: 'text-[#00D1B2]',
          border: 'border-[#00D1B2]/30',
          bg: 'bg-[#00D1B2]/10',
          badge: 'bg-[#00D1B2]/20 text-[#00D1B2] border-[#00D1B2]/40',
        };
      case 'atencao':
        return {
          icon: <AlertTriangle className="w-5 h-5 text-amber-400" />,
          title: 'Saúde Financeira: Atenção',
          color: 'text-amber-400',
          border: 'border-amber-500/30',
          bg: 'bg-amber-500/10',
          badge: 'bg-amber-500/20 text-amber-300 border-amber-500/40',
        };
      case 'risco':
        return {
          icon: <AlertTriangle className="w-5 h-5 text-orange-400" />,
          title: 'Saúde Financeira: Em Risco',
          color: 'text-orange-400',
          border: 'border-orange-500/30',
          bg: 'bg-orange-500/10',
          badge: 'bg-orange-500/20 text-orange-300 border-orange-500/40',
        };
      case 'critico':
        return {
          icon: <AlertOctagon className="w-5 h-5 text-[#FF3860]" />,
          title: 'Saúde Financeira: Crítica',
          color: 'text-[#FF3860]',
          border: 'border-[#FF3860]/30',
          bg: 'bg-[#FF3860]/10',
          badge: 'bg-[#FF3860]/20 text-[#FF3860] border-[#FF3860]/40',
        };
    }
  };

  const status = getStatusDetails();

  return (
    <div className={`rounded-2xl bg-[#0E1629] border ${status.border} p-4 sm:p-5 space-y-4 shadow-xl`}>
      {/* Header with Score */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className={`p-2.5 rounded-xl ${status.bg} border ${status.border} shrink-0`}>
            {status.icon}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm sm:text-base font-bold text-white tracking-tight">
                {calculation.healthTitle}
              </h3>
              <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border ${status.badge}`}>
                Score {calculation.healthScore}/100
              </span>
            </div>
            <p className="text-xs text-slate-300 mt-0.5 leading-relaxed">
              {calculation.healthMessage}
            </p>
          </div>
        </div>
      </div>

      {/* 4 Financial Horizon Metrics */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-1">
        {/* Next 7 Days */}
        <div className="bg-[#050B1A] border border-white/5 rounded-xl p-3 space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-[10px] uppercase font-bold text-slate-400">Próx. 7 Dias</span>
            <Calendar className="w-3 h-3 text-cyan-400" />
          </div>
          <div className="text-sm sm:text-base font-bold text-slate-100 font-mono-num">
            {formatCurrency(calculation.expensesNext7Days)}
          </div>
          <span className="text-[10px] text-slate-400 block">Vencimentos imediatos</span>
        </div>

        {/* Next 30 Days */}
        <div className="bg-[#050B1A] border border-white/5 rounded-xl p-3 space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-[10px] uppercase font-bold text-slate-400">Próx. 30 Dias</span>
            <Calendar className="w-3 h-3 text-purple-400" />
          </div>
          <div className="text-sm sm:text-base font-bold text-slate-100 font-mono-num">
            {formatCurrency(calculation.expensesNext30Days)}
          </div>
          <span className="text-[10px] text-slate-400 block">Compromisso total do mês</span>
        </div>

        {/* Reserve Balance */}
        <div className="bg-[#050B1A] border border-white/5 rounded-xl p-3 space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-[10px] uppercase font-bold text-slate-400">Reserva Caixa</span>
            <PiggyBank className="w-3 h-3 text-[#00D1B2]" />
          </div>
          <div className="text-sm sm:text-base font-bold text-[#00D1B2] font-mono-num">
            {formatCurrency(calculation.totalReserveAvailable)}
          </div>
          <span className="text-[10px] text-slate-400 block">Saldo livre guardado</span>
        </div>

        {/* Annual Provisions (IPVA / licensing / maintenance) */}
        <div className="bg-[#050B1A] border border-white/5 rounded-xl p-3 space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-[10px] uppercase font-bold text-slate-400">Provisão Anual</span>
            <Wrench className="w-3 h-3 text-amber-400" />
          </div>
          <div className="text-sm sm:text-base font-bold text-amber-300 font-mono-num">
            {formatCurrency(calculation.totalAnnualProvisionsMonthly)}
            <span className="text-[10px] font-normal text-slate-400">/mês</span>
          </div>
          <span className="text-[10px] text-slate-400 block">IPVA + seguro + revisão</span>
        </div>
      </div>
    </div>
  );
};
