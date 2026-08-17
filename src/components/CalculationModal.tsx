import React from 'react';
import { useFinancial } from '../context/FinancialContext';
import { 
  X, 
  Sparkles, 
  HelpCircle, 
  CheckCircle2, 
  AlertCircle, 
  ArrowRight, 
  ShieldCheck, 
  Flame,
  Info,
  Calendar,
  Layers
} from 'lucide-react';
import { formatCurrency, formatRelativeDays } from '../utils/dateUtils';

export const CalculationModal: React.FC = () => {
  const { isCalculationModalOpen, setIsCalculationModalOpen, calculation, profile } = useFinancial();

  if (!isCalculationModalOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="bg-[#0E1629] border border-white/5 rounded-2xl w-full max-w-3xl max-h-[90vh] flex flex-col shadow-2xl shadow-slate-950 overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-4 sm:p-5 border-b border-white/5 bg-[#050B1A]">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-[#00D1B2]/10 text-[#00D1B2] border border-[#00D1B2]/20">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-bold text-white tracking-tight">
                Transparência do Motor Financeiro
              </h3>
              <p className="text-xs text-slate-400">
                Entenda o cálculo de fluxo acumulado por data do CPMA
              </p>
            </div>
          </div>

          <button
            onClick={() => setIsCalculationModalOpen(false)}
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Scrollable Body */}
        <div className="p-4 sm:p-6 overflow-y-auto space-y-6 text-slate-200">
          {/* Executive Summary Card */}
          <div className="rounded-xl bg-gradient-to-r from-[#00D1B2]/15 via-cyan-950/30 to-[#050B1A] border border-[#00D1B2]/30 p-4 sm:p-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <span className="text-xs font-semibold uppercase tracking-wider text-[#00D1B2]">
                  Meta Diária Recomendada de Hoje
                </span>
                <div className="text-3xl sm:text-4xl font-extrabold text-white font-mono-num mt-1">
                  {formatCurrency(calculation.todayRecommended)}
                </div>
                <p className="text-xs text-slate-300 mt-1 max-w-lg leading-relaxed">
                  {calculation.bottleneckExplanation}
                </p>
              </div>

              <div className="bg-[#050B1A] border border-white/5 rounded-xl p-3 text-center sm:text-right shrink-0">
                <span className="text-[11px] text-slate-400 uppercase block font-semibold">Reserva Aplicada</span>
                <span className="text-sm font-bold text-cyan-300 font-mono-num">
                  {formatCurrency(calculation.totalReserveAvailable)}
                </span>
                <span className="text-[10px] text-slate-500 block mt-0.5">Saldo em caixa deduzido</span>
              </div>
            </div>
          </div>

          {/* Educational Concept: Fluxo Acumulado vs Divisão Simples */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-[#FF3860]/10 border border-[#FF3860]/30 rounded-xl p-4 space-y-2">
              <div className="flex items-center gap-2 text-[#FF3860] font-bold text-xs uppercase tracking-wide">
                <AlertCircle className="w-4 h-4" />
                O Erro Comum (Planilhas Antigas)
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                Dividir tudo por 30 dias ou somar metas isoladas de cada despesa faz você guardar dinheiro duas vezes ou ser surpreendido por um vencimento nos primeiros dias do mês.
              </p>
            </div>

            <div className="bg-[#00D1B2]/10 border border-[#00D1B2]/30 rounded-xl p-4 space-y-2">
              <div className="flex items-center gap-2 text-[#00D1B2] font-bold text-xs uppercase tracking-wide">
                <CheckCircle2 className="w-4 h-4" />
                A Inteligência do CPMA
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                Analisamos a fila cronológica de vencimentos. O sistema descobre qual prazo é o maior gargalo e calcula o ritmo exato para você chegar a cada data com o dinheiro na mão.
              </p>
            </div>
          </div>

          {/* Timeline of Milestones Table */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-bold text-white flex items-center gap-2">
                <Layers className="w-4 h-4 text-cyan-400" />
                Marcos Financeiros Analisados (Fila de Vencimentos)
              </h4>
              <span className="text-xs text-slate-400">
                {calculation.milestones.length} marco(s) identificado(s)
              </span>
            </div>

            {calculation.milestones.length === 0 ? (
              <div className="p-8 text-center bg-[#050B1A] rounded-xl border border-white/5 text-slate-400 text-xs">
                Nenhuma obrigação pendente no momento!
              </div>
            ) : (
              <div className="border border-white/5 rounded-xl overflow-hidden bg-[#050B1A]">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="bg-[#050B1A] border-b border-white/5 text-slate-400 font-semibold uppercase text-[10px] tracking-wider">
                        <th className="py-3 px-3.5">Vencimento</th>
                        <th className="py-3 px-3">Despesa(s)</th>
                        <th className="py-3 px-3 text-right">Valor no Marco</th>
                        <th className="py-3 px-3 text-right">Total Acumulado</th>
                        <th className="py-3 px-3 text-right">Ritmo Necessário</th>
                        <th className="py-3 px-3 text-center">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                      {calculation.milestones.map((ms, idx) => {
                        const relative = formatRelativeDays(ms.daysRemaining);
                        return (
                          <tr
                            key={ms.id}
                            className={`transition-colors ${
                              ms.isCriticalBottleneck
                                ? 'bg-[#00D1B2]/10 hover:bg-[#00D1B2]/15 font-medium'
                                : 'hover:bg-slate-800/40'
                            }`}
                          >
                            <td className="py-3 px-3.5 whitespace-nowrap">
                              <div className="font-bold text-slate-200">{ms.formattedDate}</div>
                              <span className="text-[10px] text-slate-400">{relative.text}</span>
                            </td>

                            <td className="py-3 px-3">
                              <span className="text-slate-200 line-clamp-1 max-w-[180px]">
                                {ms.name}
                              </span>
                            </td>

                            <td className="py-3 px-3 text-right font-mono-num text-slate-300">
                              {formatCurrency(ms.unpaidAmount)}
                            </td>

                            <td className="py-3 px-3 text-right font-mono-num font-semibold text-cyan-300">
                              {formatCurrency(ms.cumulativeDue)}
                            </td>

                            <td className="py-3 px-3 text-right font-mono-num font-bold text-white">
                              {formatCurrency(ms.dailyPaceNeeded)}
                              <span className="text-[10px] font-normal text-slate-400">/dia</span>
                            </td>

                            <td className="py-3 px-3 text-center">
                              {ms.isCriticalBottleneck ? (
                                <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#00D1B2]/20 text-[#00D1B2] border border-[#00D1B2]/40">
                                  <Flame className="w-3 h-3 text-[#00D1B2]" />
                                  Gargalo Crítico
                                </span>
                              ) : (
                                <span className="text-[10px] text-slate-400">
                                  Coberto pelo ritmo
                                </span>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>

          {/* Composition of the 3 Tiers */}
          <div className="border border-white/5 rounded-xl p-4 bg-[#050B1A] space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-2">
              <Info className="w-4 h-4 text-cyan-400" />
              Composição das Faixas de Meta
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div className="bg-[#0E1629] p-3 rounded-lg border border-white/5">
                <span className="font-bold text-amber-300 block">1. Meta Mínima ({formatCurrency(calculation.todayMinimum)})</span>
                <p className="text-slate-400 text-[11px] mt-1 leading-relaxed">
                  Cobre estritamente as contas mais urgentes no prazo exato.
                </p>
              </div>

              <div className="bg-[#0E1629] p-3 rounded-lg border border-[#00D1B2]/30">
                <span className="font-bold text-[#00D1B2] block">2. Meta Recomendada ({formatCurrency(calculation.todayRecommended)})</span>
                <p className="text-slate-400 text-[11px] mt-1 leading-relaxed">
                  Meta mínima + provisão mensal do IPVA/revisão ({formatCurrency(calculation.totalAnnualProvisionsMonthly / 26)}/dia) + parte da sua renda.
                </p>
              </div>

              <div className="bg-[#0E1629] p-3 rounded-lg border border-white/5">
                <span className="font-bold text-cyan-300 block">3. Meta Ideal ({formatCurrency(calculation.todayIdeal)})</span>
                <p className="text-slate-400 text-[11px] mt-1 leading-relaxed">
                  Contas 100% pagas + provisões + seu ganho líquido desejado de {formatCurrency(profile.monthlyGoalNet)}/mês.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-white/5 bg-[#050B1A] flex items-center justify-end">
          <button
            onClick={() => setIsCalculationModalOpen(false)}
            className="px-5 py-2 rounded-xl bg-[#00D1B2] hover:bg-[#00c4a7] text-slate-950 font-bold text-xs sm:text-sm transition-all cursor-pointer shadow-md shadow-[#00D1B2]/20"
          >
            Entendi, vamos faturar!
          </button>
        </div>
      </div>
    </div>
  );
};
