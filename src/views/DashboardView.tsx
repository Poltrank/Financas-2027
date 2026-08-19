import React from 'react';
import { useFinancial } from '../context/FinancialContext';
import { TodayGoalCard } from '../components/TodayGoalCard';
import { NextExpensesList } from '../components/NextExpensesList';
import { FinancialHealthCard } from '../components/FinancialHealthCard';
import { 
  PlusCircle, 
  CreditCard as CardIcon, 
  Receipt, 
  TrendingUp, 
  Flame, 
  Car, 
  Calendar,
  Sparkles,
  ArrowRight
} from 'lucide-react';
import { formatCurrency, formatShortDateBR } from '../utils/dateUtils';

export const DashboardView: React.FC = () => {
  const { 
    calculation, 
    dailyEarnings, 
    setIsAddEarningModalOpen, 
    setIsAddExpenseModalOpen, 
    setIsAddCardModalOpen,
    setActiveTab,
    simulatedDate
  } = useFinancial();

  // Last 5 earnings logs
  const recentEarnings = dailyEarnings.slice(0, 4);

  return (
    <div className="space-y-6 pb-20">
      {/* 1. Master Goal Card */}
      <TodayGoalCard />

      {/* 2. Quick Action Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        <button
          onClick={() => setIsAddEarningModalOpen(true)}
          className="p-3 rounded-xl bg-[#00D1B2]/10 hover:bg-[#00D1B2]/20 border border-[#00D1B2]/30 text-left transition-all group cursor-pointer shadow-sm"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#00D1B2] uppercase tracking-wider">+ Faturamento</span>
            <PlusCircle className="w-4 h-4 text-[#00D1B2] group-hover:scale-110 transition-transform" />
          </div>
          <p className="text-[11px] text-slate-400 mt-1">Lançar Uber, 99, inDrive</p>
        </button>

        <button
          onClick={() => setIsAddExpenseModalOpen(true)}
          className="p-3 rounded-xl bg-[#FF3860]/10 hover:bg-[#FF3860]/20 border border-[#FF3860]/30 text-left transition-all group cursor-pointer shadow-sm"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#FF3860] uppercase tracking-wider">+ Despesa</span>
            <Receipt className="w-4 h-4 text-[#FF3860] group-hover:scale-110 transition-transform" />
          </div>
          <p className="text-[11px] text-slate-400 mt-1">Contas, IPVA, aluguel</p>
        </button>

        <button
          onClick={() => setIsAddCardModalOpen(true)}
          className="p-3 rounded-xl bg-purple-500/10 hover:bg-purple-500/20 border border-purple-500/30 text-left transition-all group cursor-pointer shadow-sm"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-purple-400 uppercase tracking-wider">+ Cartão</span>
            <CardIcon className="w-4 h-4 text-purple-400 group-hover:scale-110 transition-transform" />
          </div>
          <p className="text-[11px] text-slate-400 mt-1">Nubank, Inter, Itaú...</p>
        </button>

        <button
          onClick={() => setActiveTab('goals')}
          className="p-3 rounded-xl bg-cyan-500/10 hover:bg-cyan-500/20 border border-cyan-500/30 text-left transition-all group cursor-pointer shadow-sm"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-cyan-400 uppercase tracking-wider">Planejamento</span>
            <Sparkles className="w-4 h-4 text-cyan-400 group-hover:scale-110 transition-transform" />
          </div>
          <p className="text-[11px] text-slate-400 mt-1">Simular meta mensal</p>
        </button>
      </div>

      {/* 3. Main Grid: Next Expenses & Financial Health */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 space-y-6">
          <NextExpensesList />
        </div>

        <div className="lg:col-span-5 space-y-6">
          <FinancialHealthCard />

          {/* Mini Recent Performance Card */}
          <div className="rounded-2xl bg-[#0E1629] border border-white/5 p-4 sm:p-5 space-y-3 shadow-xl">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-bold text-white flex items-center gap-1.5">
                <TrendingUp className="w-4 h-4 text-[#00D1B2]" />
                Últimos Turnos Registrados
              </h4>
              <button
                onClick={() => setActiveTab('history')}
                className="text-xs text-[#00D1B2] hover:underline font-semibold flex items-center gap-0.5 cursor-pointer"
              >
                <span>Ver tudo</span>
                <ArrowRight className="w-3 h-3" />
              </button>
            </div>

            {recentEarnings.length === 0 ? (
              <p className="text-xs text-slate-400 text-center py-4">
                Nenhum faturamento registrado ainda.
              </p>
            ) : (
              <div className="space-y-2">
                {recentEarnings.map((earn) => (
                  <div
                    key={earn.id}
                    className="flex items-center justify-between p-2.5 rounded-xl bg-[#050B1A] border border-white/5 text-xs"
                  >
                    <div>
                      <span className="font-bold text-slate-200 block">
                        {formatShortDateBR(earn.date)}
                      </span>
                      <span className="text-[10px] text-slate-400">
                        {earn.ridesCount ? `${earn.ridesCount} corridas • ` : ''}
                        {earn.hoursWorked ? `${earn.hoursWorked}h online` : 'Turno regular'}
                      </span>
                    </div>

                    <div className="text-right font-mono-num">
                      <span className="font-bold text-slate-100 block">
                        {formatCurrency(earn.totalGross)}
                      </span>
                      <span className="text-[10px] text-[#00D1B2] font-semibold">
                        Líq: {formatCurrency(earn.netProfit)}
                      </span>
                    </div>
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
