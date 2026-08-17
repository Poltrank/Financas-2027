import React, { useState, useEffect } from 'react';
import { useFinancial } from '../context/FinancialContext';
import { 
  Car, 
  X, 
  Fuel, 
  Zap, 
  ShieldCheck, 
  Wifi, 
  Wrench, 
  Disc, 
  Droplet, 
  DollarSign, 
  Check, 
  Sparkles,
  Info,
  Layers,
  HelpCircle
} from 'lucide-react';
import { EngineType, FuelType, VehicleOwnership } from '../types';
import { formatCurrency } from '../utils/dateUtils';

export const VehicleRegistrationModal: React.FC = () => {
  const { 
    isVehicleModalOpen, 
    setIsVehicleModalOpen, 
    profile, 
    saveVehicleAndSyncExpenses 
  } = useFinancial();

  const [vehicleModel, setVehicleModel] = useState(profile.vehicleModel || '');
  const [vehicleYear, setVehicleYear] = useState(profile.vehicleYear || '2023');
  const [engineType, setEngineType] = useState<EngineType>(profile.engineType || 'combustao');
  const [fuelType, setFuelType] = useState<FuelType>(profile.fuelType || 'flex');
  const [ownership, setOwnership] = useState<VehicleOwnership>(profile.ownership || 'financiado');

  // General monthly costs
  const [insuranceMonthly, setInsuranceMonthly] = useState<number>(profile.insuranceMonthly ?? 280);
  const [vehicleMonthlyPayment, setVehicleMonthlyPayment] = useState<number>(profile.vehicleMonthlyPayment ?? 1450);
  const [internetMonthly, setInternetMonthly] = useState<number>(profile.internetMonthly ?? 79.9);

  // Apenas se for à vista / próprio:
  const [maintenanceEstimated, setMaintenanceEstimated] = useState<number>(profile.maintenanceEstimated ?? 180);
  const [tiresEstimated, setTiresEstimated] = useState<number>(profile.tiresEstimated ?? 120);
  const [oilChangeEstimated, setOilChangeEstimated] = useState<number>(profile.oilChangeEstimated ?? 90);

  const [syncExpenses, setSyncExpenses] = useState(true);

  // Sync state whenever modal opens
  useEffect(() => {
    if (isVehicleModalOpen) {
      setVehicleModel(profile.vehicleModel || '');
      setVehicleYear(profile.vehicleYear || '2023');
      setEngineType(profile.engineType || 'combustao');
      setFuelType(profile.fuelType || 'flex');
      setOwnership(profile.ownership || 'financiado');
      setInsuranceMonthly(profile.insuranceMonthly ?? 280);
      setVehicleMonthlyPayment(profile.vehicleMonthlyPayment ?? 1450);
      setInternetMonthly(profile.internetMonthly ?? 79.9);
      setMaintenanceEstimated(profile.maintenanceEstimated ?? 180);
      setTiresEstimated(profile.tiresEstimated ?? 120);
      setOilChangeEstimated(profile.oilChangeEstimated ?? 90);
    }
  }, [isVehicleModalOpen, profile]);

  if (!isVehicleModalOpen) return null;

  const isAVista = ownership === 'proprio_a_vista';
  const isElectric = engineType === 'eletrico';

  // Calculate monthly total commitments from car
  const totalCarMonthly = 
    (insuranceMonthly || 0) +
    (!isAVista ? (vehicleMonthlyPayment || 0) : 0) +
    (internetMonthly || 0) +
    (isAVista ? (maintenanceEstimated || 0) + (tiresEstimated || 0) + (!isElectric ? (oilChangeEstimated || 0) : 0) : 0);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    saveVehicleAndSyncExpenses(
      {
        vehicleModel: vehicleModel.trim() || 'Veículo do Motorista',
        vehicleYear: vehicleYear.trim() || '2023',
        engineType,
        fuelType: isElectric ? 'eletricidade' : fuelType,
        ownership,
        insuranceMonthly: Number(insuranceMonthly) || 0,
        vehicleMonthlyPayment: !isAVista ? (Number(vehicleMonthlyPayment) || 0) : 0,
        internetMonthly: Number(internetMonthly) || 0,
        maintenanceEstimated: isAVista ? (Number(maintenanceEstimated) || 0) : 0,
        tiresEstimated: isAVista ? (Number(tiresEstimated) || 0) : 0,
        oilChangeEstimated: isAVista && !isElectric ? (Number(oilChangeEstimated) || 0) : 0,
      },
      syncExpenses
    );

    setIsVehicleModalOpen(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-md animate-in fade-in select-none">
      <div className="bg-[#0E1629] border border-white/10 rounded-2xl max-w-lg w-full p-5 sm:p-6 shadow-2xl shadow-black/80 space-y-5 text-slate-100 relative max-h-[92vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between pb-1 border-b border-white/5">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-[#00D1B2]/15 text-[#00D1B2] border border-[#00D1B2]/30">
              <Car className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-black text-white tracking-tight uppercase">
                Cadastro & Custos do Carro
              </h2>
              <p className="text-xs text-slate-400">
                Configure os custos fixos e provisões do seu instrumento de trabalho
              </p>
            </div>
          </div>
          <button
            onClick={() => setIsVehicleModalOpen(false)}
            className="p-1.5 rounded-full bg-[#050B1A] hover:bg-slate-800 text-slate-400 hover:text-white transition-colors cursor-pointer"
            title="Fechar"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* 1. Tipo de Motorização: Elétrico ou Combustão */}
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center justify-between">
              <span>Motorização do Veículo</span>
              <span className="text-[10px] text-cyan-400 font-semibold">Elétrico ou Combustão</span>
            </label>
            <div className="grid grid-cols-2 gap-2 bg-[#050B1A] p-1 rounded-xl border border-white/10">
              <button
                type="button"
                onClick={() => {
                  setEngineType('combustao');
                  if (fuelType === 'eletricidade') setFuelType('flex');
                }}
                className={`py-2 px-3 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-2 ${
                  engineType !== 'eletrico'
                    ? 'bg-cyan-500 text-slate-950 shadow-md shadow-cyan-500/20'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <Fuel className="w-4 h-4" />
                <span>Combustão / Flex</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setEngineType('eletrico');
                  setFuelType('eletricidade');
                }}
                className={`py-2 px-3 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-2 ${
                  engineType === 'eletrico'
                    ? 'bg-[#00D1B2] text-slate-950 shadow-md shadow-[#00D1B2]/20'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <Zap className="w-4 h-4" />
                <span>100% Elétrico</span>
              </button>
            </div>
          </div>

          {/* Model & Year */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <div className="sm:col-span-2 space-y-1">
              <label className="block text-[11px] font-bold text-slate-400 uppercase">
                Modelo do Veículo
              </label>
              <input
                type="text"
                required
                value={vehicleModel}
                onChange={(e) => setVehicleModel(e.target.value)}
                placeholder="Ex: Onix Plus 1.0, HB20, BYD Dolphin"
                className="w-full bg-[#050B1A] border border-white/10 rounded-xl px-3 py-2 text-xs sm:text-sm text-white focus:outline-none focus:border-[#00D1B2]"
              />
            </div>

            <div className="space-y-1">
              <label className="block text-[11px] font-bold text-slate-400 uppercase">
                Ano
              </label>
              <input
                type="text"
                value={vehicleYear}
                onChange={(e) => setVehicleYear(e.target.value)}
                placeholder="2023"
                className="w-full bg-[#050B1A] border border-white/10 rounded-xl px-3 py-2 text-xs sm:text-sm text-white font-mono-num text-center focus:outline-none focus:border-[#00D1B2]"
              />
            </div>
          </div>

          {/* 2. Situação / Aquisição do Carro */}
          <div className="space-y-1.5 pt-1">
            <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center justify-between">
              <span>Situação do Carro</span>
              <span className="text-[10px] text-slate-400">Define quais custos se aplicam</span>
            </label>
            <div className="grid grid-cols-3 gap-1.5 bg-[#050B1A] p-1 rounded-xl border border-white/10">
              <button
                type="button"
                onClick={() => setOwnership('alugado')}
                className={`py-2 px-2 rounded-lg text-xs font-bold transition-all cursor-pointer text-center ${
                  ownership === 'alugado'
                    ? 'bg-purple-500 text-white shadow-md shadow-purple-500/20'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                Alugado
              </button>

              <button
                type="button"
                onClick={() => setOwnership('financiado')}
                className={`py-2 px-2 rounded-lg text-xs font-bold transition-all cursor-pointer text-center ${
                  ownership === 'financiado'
                    ? 'bg-blue-500 text-white shadow-md shadow-blue-500/20'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                Financiado
              </button>

              <button
                type="button"
                onClick={() => setOwnership('proprio_a_vista')}
                className={`py-2 px-2 rounded-lg text-xs font-bold transition-all cursor-pointer text-center ${
                  ownership === 'proprio_a_vista'
                    ? 'bg-[#00D1B2] text-slate-950 shadow-md shadow-[#00D1B2]/20'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                À Vista / Próprio
              </button>
            </div>
          </div>

          {/* 3. Custos Gerais Mensais */}
          <div className="bg-[#050B1A] border border-white/10 rounded-xl p-3.5 space-y-3">
            <span className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
              <DollarSign className="w-3.5 h-3.5 text-[#00D1B2]" />
              Custos Mensais Essenciais
            </span>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {/* Seguro: valor mensal */}
              <div className="space-y-1">
                <label className="block text-[11px] font-bold text-slate-300 flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-cyan-400" />
                  Seguro (Valor Mensal)
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-500">R$</span>
                  <input
                    type="number"
                    inputMode="numeric"
                    step="10"
                    value={insuranceMonthly || ''}
                    onChange={(e) => setInsuranceMonthly(parseFloat(e.target.value) || 0)}
                    placeholder="280.00"
                    className="w-full bg-[#0E1629] border border-white/10 rounded-xl pl-8 pr-3 py-2 text-xs sm:text-sm font-bold text-white font-mono-num focus:outline-none focus:border-[#00D1B2]"
                  />
                </div>
              </div>

              {/* Aluguel do carro / Financiamento: valor mensal (se não for à vista) */}
              {!isAVista ? (
                <div className="space-y-1">
                  <label className="block text-[11px] font-bold text-slate-300 flex items-center gap-1.5 truncate">
                    <Car className="w-3.5 h-3.5 text-purple-400" />
                    {ownership === 'alugado' ? 'Aluguel do Carro (Mensal)' : 'Financiamento (Mensal)'}
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-500">R$</span>
                    <input
                      type="number"
                      inputMode="numeric"
                      step="10"
                      value={vehicleMonthlyPayment || ''}
                      onChange={(e) => setVehicleMonthlyPayment(parseFloat(e.target.value) || 0)}
                      placeholder="1450.00"
                      className="w-full bg-[#0E1629] border border-white/10 rounded-xl pl-8 pr-3 py-2 text-xs sm:text-sm font-bold text-white font-mono-num focus:outline-none focus:border-[#00D1B2]"
                    />
                  </div>
                </div>
              ) : (
                <div className="space-y-1">
                  <label className="block text-[11px] font-bold text-slate-400">
                    Aluguel / Financiamento
                  </label>
                  <div className="w-full bg-[#0E1629]/50 border border-dashed border-white/10 rounded-xl px-3 py-2 text-xs text-[#00D1B2] font-semibold flex items-center gap-1.5">
                    <Check className="w-3.5 h-3.5" />
                    <span>Carro Quitado (Sem parcela mensal)</span>
                  </div>
                </div>
              )}

              {/* Internet: valor mensal */}
              <div className="space-y-1 sm:col-span-2">
                <label className="block text-[11px] font-bold text-slate-300 flex items-center gap-1.5">
                  <Wifi className="w-3.5 h-3.5 text-amber-400" />
                  Internet / Celular (Valor Mensal)
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-500">R$</span>
                  <input
                    type="number"
                    inputMode="numeric"
                    step="5"
                    value={internetMonthly || ''}
                    onChange={(e) => setInternetMonthly(parseFloat(e.target.value) || 0)}
                    placeholder="79.90"
                    className="w-full bg-[#0E1629] border border-white/10 rounded-xl pl-8 pr-3 py-2 text-xs sm:text-sm font-bold text-white font-mono-num focus:outline-none focus:border-[#00D1B2]"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* 4. OPÇÕES SÓ SE FOR À VISTA */}
          {isAVista ? (
            <div className="bg-[#050B1A] border border-[#00D1B2]/30 rounded-xl p-3.5 space-y-3 animate-in fade-in">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#00D1B2] uppercase tracking-wider flex items-center gap-1.5">
                  <Wrench className="w-3.5 h-3.5" />
                  Opções de Manutenção (Carro À Vista / Próprio)
                </span>
                <span className="text-[10px] bg-[#00D1B2]/10 text-[#00D1B2] px-2 py-0.5 rounded-full font-bold">
                  Provisão Mensal
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {/* Revisão do carro */}
                <div className="space-y-1">
                  <label className="block text-[11px] font-bold text-slate-300 flex items-center gap-1">
                    <Wrench className="w-3 h-3 text-cyan-400" />
                    Revisão do Carro
                  </label>
                  <div className="relative">
                    <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-500">R$</span>
                    <input
                      type="number"
                      inputMode="numeric"
                      step="10"
                      value={maintenanceEstimated || ''}
                      onChange={(e) => setMaintenanceEstimated(parseFloat(e.target.value) || 0)}
                      placeholder="180"
                      className="w-full bg-[#0E1629] border border-white/10 rounded-xl pl-7 pr-2.5 py-2 text-xs font-bold text-white font-mono-num focus:outline-none focus:border-[#00D1B2]"
                    />
                  </div>
                </div>

                {/* Pneu */}
                <div className="space-y-1">
                  <label className="block text-[11px] font-bold text-slate-300 flex items-center gap-1">
                    <Disc className="w-3 h-3 text-amber-400" />
                    Pneu
                  </label>
                  <div className="relative">
                    <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-500">R$</span>
                    <input
                      type="number"
                      inputMode="numeric"
                      step="10"
                      value={tiresEstimated || ''}
                      onChange={(e) => setTiresEstimated(parseFloat(e.target.value) || 0)}
                      placeholder="120"
                      className="w-full bg-[#0E1629] border border-white/10 rounded-xl pl-7 pr-2.5 py-2 text-xs font-bold text-white font-mono-num focus:outline-none focus:border-[#00D1B2]"
                    />
                  </div>
                </div>

                {/* Troca de óleo */}
                <div className="space-y-1">
                  <label className="block text-[11px] font-bold text-slate-300 flex items-center gap-1">
                    <Droplet className="w-3 h-3 text-rose-400" />
                    Troca de Óleo
                  </label>
                  {isElectric ? (
                    <div className="w-full bg-[#0E1629]/60 border border-white/5 rounded-xl px-2 py-2 text-[10px] text-slate-400 italic">
                      Não se aplica (Elétrico)
                    </div>
                  ) : (
                    <div className="relative">
                      <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-500">R$</span>
                      <input
                        type="number"
                        inputMode="numeric"
                        step="10"
                        value={oilChangeEstimated || ''}
                        onChange={(e) => setOilChangeEstimated(parseFloat(e.target.value) || 0)}
                        placeholder="90"
                        className="w-full bg-[#0E1629] border border-white/10 rounded-xl pl-7 pr-2.5 py-2 text-xs font-bold text-white font-mono-num focus:outline-none focus:border-[#00D1B2]"
                      />
                    </div>
                  )}
                </div>
              </div>
              <p className="text-[10px] text-slate-400 leading-tight">
                💡 O CPMA reserva essa fatia mês a mês para você não ser pego de surpresa na hora de trocar pneus ou fazer revisão.
              </p>
            </div>
          ) : (
            <div className="p-3 bg-[#050B1A] border border-white/5 rounded-xl text-[11px] text-slate-400 flex items-center gap-2">
              <Info className="w-4 h-4 text-slate-500 flex-shrink-0" />
              <span>
                As opções de provisão de <strong>Revisão, Pneu e Troca de Óleo</strong> são habilitadas quando a situação é <strong>À Vista / Próprio</strong>.
              </span>
            </div>
          )}

          {/* Sync Checkbox */}
          <div className="pt-1">
            <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={syncExpenses}
                onChange={(e) => setSyncExpenses(e.target.checked)}
                className="w-4 h-4 rounded bg-[#050B1A] border-white/20 text-[#00D1B2] focus:ring-0 focus:ring-offset-0 cursor-pointer"
              />
              <span>Sincronizar e criar automaticamente estas contas na lista de despesas mensais</span>
            </label>
          </div>

          {/* Total summary */}
          <div className="p-3 bg-[#050B1A] border border-white/10 rounded-xl flex items-center justify-between">
            <span className="text-xs text-slate-400 font-medium">Custo Fixo Total do Veículo:</span>
            <span className="text-base font-black text-[#00D1B2] font-mono-num">
              {formatCurrency(totalCarMonthly)}/mês
            </span>
          </div>

          {/* Action Button */}
          <button
            type="submit"
            className="w-full py-3.5 px-4 rounded-xl bg-[#00D1B2] hover:bg-[#00c4a7] active:scale-[0.98] text-slate-950 font-black text-sm sm:text-base shadow-lg shadow-[#00D1B2]/20 flex items-center justify-center gap-2 transition-all cursor-pointer mt-2"
          >
            <Check className="w-5 h-5 stroke-[3]" />
            <span>Salvar Veículo & Custos</span>
          </button>
        </form>
      </div>
    </div>
  );
};
