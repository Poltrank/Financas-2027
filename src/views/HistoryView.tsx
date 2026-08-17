import React, { useState } from 'react';
import { useFinancial } from '../context/FinancialContext';
import { 
  BarChart3, 
  TrendingUp, 
  Fuel, 
  Clock, 
  Navigation, 
  DollarSign, 
  Download, 
  Upload, 
  RotateCcw, 
  Trash2, 
  Edit,
  Sparkles,
  Plus
} from 'lucide-react';
import { formatCurrency, formatShortDateBR } from '../utils/dateUtils';
import { DailyEarning } from '../types';

export const HistoryView: React.FC = () => {
  const {
    dailyEarnings,
    setIsAddEarningModalOpen,
    deleteDailyEarning,
    resetToDefaultData,
    exportDataJson,
    importDataJson,
    setSimulatedDate,
  } = useFinancial();

  const [importText, setImportText] = useState('');
  const [showImportBox, setShowImportBox] = useState(false);

  // Aggregate Metrics
  let totalGross = 0;
  let totalCosts = 0;
  let totalNet = 0;
  let totalHours = 0;
  let totalKm = 0;
  let totalRides = 0;

  for (const item of dailyEarnings) {
    totalGross += item.totalGross;
    totalCosts += item.totalCosts;
    totalNet += item.netProfit;
    totalHours += item.hoursWorked || 0;
    totalKm += item.kmDriven || 0;
    totalRides += item.ridesCount || 0;
  }

  const averageHourly = totalHours > 0 ? totalGross / totalHours : 0;
  const averagePerKm = totalKm > 0 ? totalGross / totalKm : 0;
  const marginPercent = totalGross > 0 ? Math.round((totalNet / totalGross) * 100) : 0;

  const handleExport = () => {
    const jsonStr = exportDataJson();
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `backup_cpma_${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImport = () => {
    if (!importText.trim()) return;
    const success = importDataJson(importText);
    if (success) {
      alert('✅ Dados importados com sucesso!');
      setShowImportBox(false);
      setImportText('');
    } else {
      alert('❌ Erro ao importar arquivo JSON. Verifique o formato dos dados.');
    }
  };

  return (
    <div className="space-y-6 pb-20">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[#0E1629] border border-[#00D1B2]/30 rounded-2xl p-4 sm:p-5 shadow-xl">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-xl bg-[#00D1B2]/15 text-[#00D1B2] border border-[#00D1B2]/30">
            <BarChart3 className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-lg sm:text-xl font-bold text-white tracking-tight">
              Histórico & Relatórios de Desempenho
            </h2>
            <p className="text-xs text-slate-400">
              Analise faturamentos passados, rendimento por hora/km e faça backup dos seus dados.
            </p>
          </div>
        </div>

        <button
          onClick={() => setIsAddEarningModalOpen(true)}
          className="px-4 py-2.5 rounded-xl bg-[#00D1B2] hover:bg-[#00c4a7] text-slate-950 font-bold text-xs sm:text-sm transition-all shadow-md shadow-[#00D1B2]/20 flex items-center justify-center gap-1.5 cursor-pointer"
        >
          <Plus className="w-4 h-4 stroke-[3]" />
          <span>Lançar Novo Turno</span>
        </button>
      </div>

      {/* KPI Stats Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="bg-[#0E1629] border border-white/5 rounded-xl p-3.5 space-y-1 shadow-lg">
          <span className="text-[10px] font-semibold uppercase text-slate-400 block">Faturamento Bruto</span>
          <span className="text-base sm:text-lg font-extrabold text-white font-mono-num block">
            {formatCurrency(totalGross)}
          </span>
          <span className="text-[10px] text-slate-500 block">{dailyEarnings.length} dias registrados</span>
        </div>

        <div className="bg-[#0E1629] border border-white/5 rounded-xl p-3.5 space-y-1 shadow-lg">
          <span className="text-[10px] font-semibold uppercase text-slate-400 block">Combustível & Custos</span>
          <span className="text-base sm:text-lg font-extrabold text-[#FF3860] font-mono-num block">
            {formatCurrency(totalCosts)}
          </span>
          <span className="text-[10px] text-slate-500 block">{100 - marginPercent}% do faturamento</span>
        </div>

        <div className="bg-[#0E1629] border border-white/5 rounded-xl p-3.5 space-y-1 shadow-lg">
          <span className="text-[10px] font-semibold uppercase text-slate-400 block">Lucro Líquido Real</span>
          <span className="text-base sm:text-lg font-extrabold text-[#00D1B2] font-mono-num block">
            {formatCurrency(totalNet)}
          </span>
          <span className="text-[10px] text-[#00D1B2] font-semibold block">{marginPercent}% de margem</span>
        </div>

        <div className="bg-[#0E1629] border border-white/5 rounded-xl p-3.5 space-y-1 shadow-lg">
          <span className="text-[10px] font-semibold uppercase text-slate-400 block">Rendimento / Hora</span>
          <span className="text-base sm:text-lg font-extrabold text-cyan-300 font-mono-num block">
            {formatCurrency(averageHourly)}
            <span className="text-xs font-normal text-slate-400">/h</span>
          </span>
          <span className="text-[10px] text-slate-500 block">{formatCurrency(averagePerKm)}/km rodado</span>
        </div>
      </div>

      {/* Daily Earnings Table */}
      <div className="bg-[#0E1629] border border-white/5 rounded-2xl p-4 sm:p-5 space-y-3 shadow-xl">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-[#00D1B2]" />
            Lançamentos Diários
          </h3>
          <span className="text-xs text-slate-400">
            {dailyEarnings.length} registro(s)
          </span>
        </div>

        {dailyEarnings.length === 0 ? (
          <div className="py-8 text-center bg-[#050B1A] rounded-xl border border-white/5 text-xs text-slate-400">
            Nenhum faturamento registrado.
          </div>
        ) : (
          <div className="border border-white/5 rounded-xl overflow-hidden bg-[#050B1A]">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="bg-[#090E1B] border-b border-white/5 text-slate-400 font-semibold uppercase text-[10px] tracking-wider">
                    <th className="py-3 px-3.5">Data</th>
                    <th className="py-3 px-3">Uber</th>
                    <th className="py-3 px-3">99 App</th>
                    <th className="py-3 px-3">iFood/Outros</th>
                    <th className="py-3 px-3 text-right">Bruto</th>
                    <th className="py-3 px-3 text-right">Custos</th>
                    <th className="py-3 px-3 text-right">Líquido</th>
                    <th className="py-3 px-3 text-center">Ações</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {dailyEarnings.map((earn) => (
                    <tr key={earn.id} className="hover:bg-slate-800/40 transition-colors">
                      <td className="py-3 px-3.5 whitespace-nowrap font-bold text-slate-200">
                        {formatShortDateBR(earn.date)}
                      </td>
                      <td className="py-3 px-3 font-mono-num text-slate-300">
                        {earn.uber > 0 ? formatCurrency(earn.uber) : '-'}
                      </td>
                      <td className="py-3 px-3 font-mono-num text-amber-300">
                        {earn.novenove > 0 ? formatCurrency(earn.novenove) : '-'}
                      </td>
                      <td className="py-3 px-3 font-mono-num text-rose-300">
                        {earn.ifood + earn.indrive + earn.outros > 0
                          ? formatCurrency(earn.ifood + earn.indrive + earn.outros)
                          : '-'}
                      </td>
                      <td className="py-3 px-3 text-right font-mono-num font-bold text-white">
                        {formatCurrency(earn.totalGross)}
                      </td>
                      <td className="py-3 px-3 text-right font-mono-num text-[#FF3860]">
                        -{formatCurrency(earn.totalCosts)}
                      </td>
                      <td className="py-3 px-3 text-right font-mono-num font-extrabold text-[#00D1B2]">
                        {formatCurrency(earn.netProfit)}
                      </td>
                      <td className="py-3 px-3 text-center">
                        <div className="flex items-center justify-center gap-1">
                          <button
                            onClick={() => {
                              setSimulatedDate(earn.date);
                              setIsAddEarningModalOpen(true);
                            }}
                            className="p-1 text-slate-400 hover:text-white rounded hover:bg-slate-800 transition-colors cursor-pointer"
                            title="Editar"
                          >
                            <Edit className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => {
                              if (confirm(`Deseja excluir o registro do dia ${earn.date}?`)) {
                                deleteDailyEarning(earn.id);
                              }
                            }}
                            className="p-1 text-slate-500 hover:text-[#FF3860] rounded hover:bg-[#FF3860]/10 transition-colors cursor-pointer"
                            title="Excluir"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* Backup & System Tools */}
      <div className="bg-[#0E1629] border border-white/5 rounded-2xl p-4 sm:p-5 space-y-4 shadow-xl">
        <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-cyan-400" />
          Gerenciamento & Backup de Dados
        </h3>

        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={handleExport}
            className="px-4 py-2 rounded-xl bg-[#050B1A] hover:bg-slate-800 text-slate-200 border border-white/5 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <Download className="w-4 h-4 text-[#00D1B2]" />
            <span>Exportar Backup JSON</span>
          </button>

          <button
            onClick={() => setShowImportBox(!showImportBox)}
            className="px-4 py-2 rounded-xl bg-[#050B1A] hover:bg-slate-800 text-slate-200 border border-white/5 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <Upload className="w-4 h-4 text-cyan-400" />
            <span>Restaurar / Importar</span>
          </button>

          <button
            onClick={() => {
              if (confirm('Deseja resetar para os dados demonstrativos do CPMA?')) {
                resetToDefaultData();
              }
            }}
            className="px-4 py-2 rounded-xl bg-[#FF3860]/10 hover:bg-[#FF3860]/20 text-[#FF3860] border border-[#FF3860]/30 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer ml-auto"
          >
            <RotateCcw className="w-4 h-4 text-[#FF3860]" />
            <span>Restaurar Dados Padrão</span>
          </button>
        </div>

        {showImportBox && (
          <div className="p-4 rounded-xl bg-[#050B1A] border border-white/5 space-y-3 animate-in fade-in">
            <label className="block text-xs font-semibold text-slate-300">
              Cole o conteúdo JSON do seu backup abaixo:
            </label>
            <textarea
              rows={4}
              value={importText}
              onChange={(e) => setImportText(e.target.value)}
              placeholder='{"profile": {...}, "expenses": [...], "creditCards": [...]}'
              className="w-full bg-[#090E1B] border border-white/5 rounded-lg p-2.5 text-xs text-white font-mono focus:outline-none focus:border-cyan-500"
            />
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setShowImportBox(false)}
                className="px-3 py-1.5 rounded-lg text-xs text-slate-400 hover:text-white"
              >
                Cancelar
              </button>
              <button
                onClick={handleImport}
                className="px-4 py-1.5 rounded-lg bg-[#00D1B2] hover:bg-[#00c4a7] text-slate-950 font-bold text-xs"
              >
                Confirmar Importação
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
