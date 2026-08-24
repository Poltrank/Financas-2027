import React, { useState, useEffect } from 'react';
import { useFinancial } from '../context/FinancialContext';
import { 
  X, 
  PlusCircle, 
  DollarSign, 
  Fuel, 
  Clock, 
  Navigation, 
  Sparkles, 
  Check, 
  Calendar,
  Layers,
  Moon,
  Sun,
  CheckCircle2,
  HelpCircle
} from 'lucide-react';
import { formatCurrency, getTodayString } from '../utils/dateUtils';

export const QuickAddEarningModal: React.FC = () => {
  const { 
    isAddEarningModalOpen, 
    setIsAddEarningModalOpen, 
    dailyEarnings, 
    addOrUpdateDailyEarning, 
    simulatedDate,
    calculation
  } = useFinancial();

  const [date, setDate] = useState<string>(simulatedDate);
  const [uber, setUber] = useState<string>('');
  const [novenove, setNovenove] = useState<string>('');
  const [indrive, setIndrive] = useState<string>('');
  const [outros, setOutros] = useState<string>('');
  const [fuelCost, setFuelCost] = useState<string>('');
  const [appFeeCost, setAppFeeCost] = useState<string>('');
  const [otherCosts, setOtherCosts] = useState<string>('');
  const [hoursWorked, setHoursWorked] = useState<string>('');
  const [kmDriven, setKmDriven] = useState<string>('');
  const [ridesCount, setRidesCount] = useState<string>('');
  const [isDayFinished, setIsDayFinished] = useState<boolean>(true);
  const [notes, setNotes] = useState<string>('');

  // Load existing data for selected date if available
  useEffect(() => {
    if (!isAddEarningModalOpen) return;
    setDate(simulatedDate);
    const existing = dailyEarnings.find((e) => e.date === simulatedDate);
    if (existing) {
      setUber(existing.uber > 0 ? String(existing.uber) : '');
      setNovenove(existing.novenove > 0 ? String(existing.novenove) : '');
      setIndrive(existing.indrive > 0 ? String(existing.indrive) : '');
      setOutros(existing.outros > 0 ? String(existing.outros) : '');
      setFuelCost(existing.fuelCost > 0 ? String(existing.fuelCost) : '');
      setAppFeeCost(existing.appFeeCost && existing.appFeeCost > 0 ? String(existing.appFeeCost) : '');
      setOtherCosts(existing.otherCosts > 0 ? String(existing.otherCosts) : '');
      setHoursWorked(existing.hoursWorked ? String(existing.hoursWorked) : '');
      setKmDriven(existing.kmDriven ? String(existing.kmDriven) : '');
      setRidesCount(existing.ridesCount ? String(existing.ridesCount) : '');
      setIsDayFinished(existing.isDayFinished !== false);
      setNotes(existing.notes || '');
    } else {
      setUber('');
      setNovenove('');
      setIndrive('');
      setOutros('');
      setFuelCost('');
      setAppFeeCost('');
      setOtherCosts('');
      setHoursWorked('');
      setKmDriven('');
      setRidesCount('');
      setIsDayFinished(true);
      setNotes('');
    }
  }, [isAddEarningModalOpen, simulatedDate, dailyEarnings]);

  const handleDateChange = (newDate: string) => {
    setDate(newDate);
    const existing = dailyEarnings.find((e) => e.date === newDate);
    if (existing) {
      setUber(existing.uber > 0 ? String(existing.uber) : '');
      setNovenove(existing.novenove > 0 ? String(existing.novenove) : '');
      setIndrive(existing.indrive > 0 ? String(existing.indrive) : '');
      setOutros(existing.outros > 0 ? String(existing.outros) : '');
      setFuelCost(existing.fuelCost > 0 ? String(existing.fuelCost) : '');
      setAppFeeCost(existing.appFeeCost && existing.appFeeCost > 0 ? String(existing.appFeeCost) : '');
      setOtherCosts(existing.otherCosts > 0 ? String(existing.otherCosts) : '');
      setHoursWorked(existing.hoursWorked ? String(existing.hoursWorked) : '');
      setKmDriven(existing.kmDriven ? String(existing.kmDriven) : '');
      setRidesCount(existing.ridesCount ? String(existing.ridesCount) : '');
      setIsDayFinished(existing.isDayFinished !== false);
      setNotes(existing.notes || '');
    } else {
      setUber('');
      setNovenove('');
      setIndrive('');
      setOutros('');
      setFuelCost('');
      setAppFeeCost('');
      setOtherCosts('');
      setHoursWorked('');
      setKmDriven('');
      setRidesCount('');
      setIsDayFinished(true);
      setNotes('');
    }
  };

  const nUber = parseFloat(uber) || 0;
  const nNovenove = parseFloat(novenove) || 0;
  const nIndrive = parseFloat(indrive) || 0;
  const nOutros = parseFloat(outros) || 0;
  const totalGross = nUber + nNovenove + nIndrive + nOutros;

  const nFuel = parseFloat(fuelCost) || 0;
  const nAppFee = parseFloat(appFeeCost) || 0;
  const nOtherCosts = parseFloat(otherCosts) || 0;
  const totalCosts = nFuel + nAppFee + nOtherCosts;

  const netProfit = totalGross - totalCosts;
  const marginPercent = totalGross > 0 ? Math.round((netProfit / totalGross) * 100) : 0;

  const handleSaveWithFinish = (finishState: boolean) => {
    addOrUpdateDailyEarning({
      date,
      uber: nUber,
      novenove: nNovenove,
      ifood: 0,
      indrive: nIndrive,
      outros: nOutros,
      totalGross,
      fuelCost: nFuel,
      appFeeCost: nAppFee,
      otherCosts: nOtherCosts,
      totalCosts,
      netProfit,
      hoursWorked: parseFloat(hoursWorked) || undefined,
      kmDriven: parseFloat(kmDriven) || undefined,
      ridesCount: parseInt(ridesCount, 10) || undefined,
      isDayFinished: finishState,
      notes: notes.trim() || (finishState && totalGross === 0 ? 'Dia encerrado (Folga / R$ 0)' : undefined),
    });
    setIsAddEarningModalOpen(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleSaveWithFinish(isDayFinished);
  };

  const existingRecord = dailyEarnings.find((e) => e.date === date);

  if (!isAddEarningModalOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="bg-[#0E1629] border border-white/10 rounded-2xl w-full max-w-lg max-h-[92vh] flex flex-col shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-4 sm:p-5 border-b border-white/5 bg-[#0E1629]">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-[#00D1B2]/10 text-[#00D1B2] border border-[#00D1B2]/20">
              <DollarSign className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-bold text-white tracking-tight">
                {existingRecord ? 'Editar Faturamento & Custos' : 'Registrar Faturamento & Custos'}
              </h3>
              <p className="text-xs text-slate-400">
                {existingRecord
                  ? `Atualizando lançamento do dia ${date.split('-').reverse().join('/')}`
                  : 'Lance os ganhos dos aplicativos e os custos do seu turno'}
              </p>
            </div>
          </div>

          <button
            onClick={() => setIsAddEarningModalOpen(false)}
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-4 sm:p-5 overflow-y-auto space-y-4">
          {/* Date Selector */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-cyan-400" />
              Data do Faturamento
            </label>
            <input
              type="date"
              required
              value={date}
              onChange={(e) => handleDateChange(e.target.value)}
              className="w-full bg-[#050B1A] border border-white/10 rounded-xl px-3.5 py-2 text-sm text-white focus:outline-none focus:border-[#00D1B2] transition-colors"
            />
          </div>

          {/* Earnings Section (iFood removed) */}
          <div className="space-y-3 pt-1">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[#00D1B2] uppercase tracking-wider flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" />
                Ganhos por Aplicativo (R$)
              </span>
              <span className="text-xs text-slate-400 font-mono-num font-semibold">
                Bruto: {formatCurrency(totalGross)}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {/* Uber */}
              <div className="bg-[#050B1A] p-2.5 rounded-xl border border-white/5 space-y-1">
                <span className="text-[11px] font-bold text-slate-300 block">Uber</span>
                <div className="relative">
                  <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-xs text-slate-500 font-bold">R$</span>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    placeholder="0,00"
                    value={uber}
                    onChange={(e) => setUber(e.target.value)}
                    className="w-full bg-[#0E1629] border border-white/10 rounded-lg pl-8 pr-2.5 py-1.5 text-sm text-white font-mono-num focus:outline-none focus:border-[#00D1B2]"
                  />
                </div>
              </div>

              {/* 99 App */}
              <div className="bg-[#050B1A] p-2.5 rounded-xl border border-white/5 space-y-1">
                <span className="text-[11px] font-bold text-amber-400 block">99 App / Pop</span>
                <div className="relative">
                  <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-xs text-slate-500 font-bold">R$</span>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    placeholder="0,00"
                    value={novenove}
                    onChange={(e) => setNovenove(e.target.value)}
                    className="w-full bg-[#0E1629] border border-white/10 rounded-lg pl-8 pr-2.5 py-1.5 text-sm text-white font-mono-num focus:outline-none focus:border-[#00D1B2]"
                  />
                </div>
              </div>

              {/* inDrive / Particular */}
              <div className="bg-[#050B1A] p-2.5 rounded-xl border border-white/5 space-y-1">
                <span className="text-[11px] font-bold text-cyan-400 block">inDrive / Particular</span>
                <div className="relative">
                  <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-xs text-slate-500 font-bold">R$</span>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    placeholder="0,00"
                    value={indrive}
                    onChange={(e) => setIndrive(e.target.value)}
                    className="w-full bg-[#0E1629] border border-white/10 rounded-lg pl-8 pr-2.5 py-1.5 text-sm text-white font-mono-num focus:outline-none focus:border-[#00D1B2]"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Operational Costs Section */}
          <div className="space-y-3 pt-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[#FF3860] uppercase tracking-wider flex items-center gap-1.5">
                <Fuel className="w-3.5 h-3.5" />
                Custos Operacionais do Dia (R$)
              </span>
              <span className="text-xs text-slate-400 font-mono-num font-semibold">
                Custos: {formatCurrency(totalCosts)}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {/* Combustível */}
              <div className="bg-[#050B1A] p-2.5 rounded-xl border border-white/5 space-y-1">
                <span className="text-[11px] font-bold text-slate-300 block">Combustível / Recarga</span>
                <div className="relative">
                  <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-xs text-slate-500 font-bold">R$</span>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    placeholder="0,00"
                    value={fuelCost}
                    onChange={(e) => setFuelCost(e.target.value)}
                    className="w-full bg-[#0E1629] border border-white/10 rounded-lg pl-8 pr-2.5 py-1.5 text-sm text-white font-mono-num focus:outline-none focus:border-[#FF3860]"
                  />
                </div>
              </div>

              {/* Taxa da Uber/99 */}
              <div className="bg-[#050B1A] p-2.5 rounded-xl border border-white/5 space-y-1">
                <span className="text-[11px] font-bold text-slate-300 block">Taxa da Uber/99</span>
                <div className="relative">
                  <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-xs text-slate-500 font-bold">R$</span>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    placeholder="0,00"
                    value={appFeeCost}
                    onChange={(e) => setAppFeeCost(e.target.value)}
                    className="w-full bg-[#0E1629] border border-white/10 rounded-lg pl-8 pr-2.5 py-1.5 text-sm text-white font-mono-num focus:outline-none focus:border-[#FF3860]"
                  />
                </div>
              </div>

              {/* Outros custos */}
              <div className="bg-[#050B1A] p-2.5 rounded-xl border border-white/5 space-y-1">
                <span className="text-[11px] font-bold text-slate-300 block">Alimentação / Pedágio</span>
                <div className="relative">
                  <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-xs text-slate-500 font-bold">R$</span>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    placeholder="0,00"
                    value={otherCosts}
                    onChange={(e) => setOtherCosts(e.target.value)}
                    className="w-full bg-[#0E1629] border border-white/10 rounded-lg pl-8 pr-2.5 py-1.5 text-sm text-white font-mono-num focus:outline-none focus:border-[#FF3860]"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Shift Details (Hours, Km, Rides) */}
          <div className="grid grid-cols-3 gap-2 pt-1">
            <div>
              <label className="block text-[10px] text-slate-400 uppercase font-semibold mb-1">
                Horas Online
              </label>
              <input
                type="number"
                step="0.5"
                min="0"
                placeholder="Ex: 8.5"
                value={hoursWorked}
                onChange={(e) => setHoursWorked(e.target.value)}
                className="w-full bg-[#050B1A] border border-white/10 rounded-lg px-2.5 py-1.5 text-xs text-white font-mono-num focus:outline-none focus:border-[#00D1B2]"
              />
            </div>

            <div>
              <label className="block text-[10px] text-slate-400 uppercase font-semibold mb-1">
                Km Rodados
              </label>
              <input
                type="number"
                step="1"
                min="0"
                placeholder="Ex: 180"
                value={kmDriven}
                onChange={(e) => setKmDriven(e.target.value)}
                className="w-full bg-[#050B1A] border border-white/10 rounded-lg px-2.5 py-1.5 text-xs text-white font-mono-num focus:outline-none focus:border-[#00D1B2]"
              />
            </div>

            <div>
              <label className="block text-[10px] text-slate-400 uppercase font-semibold mb-1">
                Corridas
              </label>
              <input
                type="number"
                step="1"
                min="0"
                placeholder="Ex: 16"
                value={ridesCount}
                onChange={(e) => setRidesCount(e.target.value)}
                className="w-full bg-[#050B1A] border border-white/10 rounded-lg px-2.5 py-1.5 text-xs text-white font-mono-num focus:outline-none focus:border-[#00D1B2]"
              />
            </div>
          </div>

          {/* Live Profit Preview Banner */}
          <div className="bg-[#050B1A] border border-[#00D1B2]/30 rounded-xl p-3 flex items-center justify-between shadow-inner">
            <div>
              <span className="text-[10px] text-slate-400 uppercase block font-semibold">
                Lucro Líquido do Turno
              </span>
              <span className="text-lg font-extrabold text-[#00D1B2] font-mono-num">
                {formatCurrency(netProfit)}
              </span>
            </div>
            <div className="text-right">
              <span className="text-[10px] text-slate-400 uppercase block font-semibold">
                Margem Líquida
              </span>
              <span className="text-sm font-bold text-cyan-300 font-mono-num">
                {marginPercent}% do bruto
              </span>
            </div>
          </div>

          {/* Encerrar o Dia Checkbox / Card */}
          <div className="bg-[#050B1A] border border-cyan-500/20 rounded-xl p-3 space-y-1.5 shadow-inner">
            <label className="flex items-start gap-2.5 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={isDayFinished}
                onChange={(e) => setIsDayFinished(e.target.checked)}
                className="w-4 h-4 rounded border-white/20 bg-slate-800 text-cyan-400 focus:ring-0 cursor-pointer accent-cyan-400 mt-0.5"
              />
              <div>
                <span className="text-xs font-bold text-white block flex items-center gap-1.5">
                  <Moon className="w-3.5 h-3.5 text-cyan-400" />
                  Encerrar o dia de trabalho (Hoje)
                </span>
                <span className="text-[11px] text-slate-400 leading-snug block mt-0.5">
                  Ao encerrar (mesmo se não trabalhou / folga de R$ 0 ou fim de turno), a tela inicial já mostrará o resumo e a meta recomendada para o próximo dia (amanhã).
                </span>
              </div>
            </label>
          </div>

          {/* Submit Actions */}
          <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5 border-t border-white/5">
            <button
              type="button"
              onClick={() => setIsAddEarningModalOpen(false)}
              className="px-4 py-2.5 rounded-xl text-xs font-semibold text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer text-center"
            >
              Cancelar
            </button>

            <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap">
              {/* Direct "Encerrar Dia" Button */}
              <button
                type="button"
                onClick={() => handleSaveWithFinish(true)}
                className="flex-1 sm:flex-initial px-4 py-2.5 rounded-xl bg-gradient-to-r from-cyan-600/30 to-cyan-500/20 hover:from-cyan-600/40 hover:to-cyan-500/30 text-cyan-300 border border-cyan-500/40 font-bold text-xs sm:text-sm transition-all cursor-pointer flex items-center justify-center gap-1.5 shadow-sm"
                title="Salva e já encerra o dia para ver as metas de amanhã"
              >
                <Moon className="w-4 h-4" />
                <span>{totalGross === 0 ? 'Encerrar Dia (Folga / R$ 0)' : 'Encerrar o Dia'}</span>
              </button>

              {/* Standard Save */}
              <button
                type="submit"
                className="flex-1 sm:flex-initial px-4 py-2.5 rounded-xl bg-[#00D1B2] hover:bg-[#00c4a7] text-slate-950 font-black text-xs sm:text-sm shadow-md shadow-[#00D1B2]/20 transition-all cursor-pointer flex items-center justify-center gap-1.5"
              >
                <Check className="w-4 h-4 stroke-[3]" />
                <span>{existingRecord ? 'Atualizar' : 'Salvar Faturamento'}</span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

