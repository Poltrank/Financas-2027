import React, { useState } from 'react';
import { useFinancial } from '../context/FinancialContext';
import { 
  User, 
  Car, 
  ShieldCheck, 
  DollarSign, 
  Calendar, 
  PiggyBank, 
  Check, 
  Sparkles, 
  Trophy, 
  Lock, 
  Fuel,
  Zap,
  Smartphone,
  LogOut,
  Wifi,
  Wrench,
  Disc,
  Droplet,
  Target,
  Sliders
} from 'lucide-react';
import { formatCurrency } from '../utils/dateUtils';
import { EngineType, FuelType, GoalType, VehicleOwnership } from '../types';

export const ProfileSettingsView: React.FC = () => {
  const { 
    profile, 
    updateProfile, 
    authUser, 
    logout,
    saveVehicleAndSyncExpenses,
    setIsSalaryGoalModalOpen,
    setIsVehicleModalOpen 
  } = useFinancial();

  // Basic Personal Info
  const [name, setName] = useState(profile.name);
  const [phone, setPhone] = useState(profile.phone || authUser?.phone || '');
  const [nickname, setNickname] = useState(profile.nickname || '');

  // Vehicle Info
  const [vehicleModel, setVehicleModel] = useState(profile.vehicleModel || '');
  const [vehicleYear, setVehicleYear] = useState(profile.vehicleYear ? String(profile.vehicleYear) : '2023');
  const [engineType, setEngineType] = useState<EngineType>(profile.engineType || 'combustao');
  const [fuelType, setFuelType] = useState<FuelType>(profile.fuelType || 'flex');
  const [ownership, setOwnership] = useState<VehicleOwnership>(profile.ownership || 'financiado');

  // Vehicle Expenses
  const [insuranceMonthly, setInsuranceMonthly] = useState(String(profile.insuranceMonthly ?? 280));
  const [vehicleMonthlyPayment, setVehicleMonthlyPayment] = useState(String(profile.vehicleMonthlyPayment ?? 1450));
  const [internetMonthly, setInternetMonthly] = useState(String(profile.internetMonthly ?? 79.9));

  // Apenas se for à vista:
  const [maintenanceEstimated, setMaintenanceEstimated] = useState(String(profile.maintenanceEstimated ?? 180));
  const [tiresEstimated, setTiresEstimated] = useState(String(profile.tiresEstimated ?? 120));
  const [oilChangeEstimated, setOilChangeEstimated] = useState(String(profile.oilChangeEstimated ?? 90));

  // Goal settings
  const [goalType, setGoalType] = useState<GoalType>(profile.goalType || 'liquida');
  const [monthlyGoalNet, setMonthlyGoalNet] = useState(String(profile.monthlyGoalNet || 5000));
  const [monthlyGoalGross, setMonthlyGoalGross] = useState(String(profile.monthlyGoalGross || 9500));
  const [workDaysPerWeek, setWorkDaysPerWeek] = useState(String(profile.workDaysPerWeek || 6));
  const [workDaysPerMonth, setWorkDaysPerMonth] = useState(String(profile.workDaysPerMonth || 25));

  const [reserveFundBalance, setReserveFundBalance] = useState(String(profile.reserveFundBalance || profile.initialReserveBalance || 0));
  const [syncWithExpenses, setSyncWithExpenses] = useState(true);
  const [savedSuccess, setSavedSuccess] = useState(false);

  const isAVista = ownership === 'proprio_a_vista';
  const isElectric = engineType === 'eletrico';

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const vehicleData = {
      name: name.trim() || 'Motorista Parceiro',
      phone: phone.trim() || undefined,
      nickname: nickname.trim() || undefined,
      vehicleModel: vehicleModel.trim() || undefined,
      vehicleYear: vehicleYear.trim() || undefined,
      engineType,
      fuelType: isElectric ? 'eletricidade' : fuelType,
      ownership,
      insuranceMonthly: parseFloat(insuranceMonthly) || 0,
      vehicleMonthlyPayment: !isAVista ? (parseFloat(vehicleMonthlyPayment) || 0) : 0,
      internetMonthly: parseFloat(internetMonthly) || 0,
      maintenanceEstimated: isAVista ? (parseFloat(maintenanceEstimated) || 0) : 0,
      tiresEstimated: isAVista ? (parseFloat(tiresEstimated) || 0) : 0,
      oilChangeEstimated: isAVista && !isElectric ? (parseFloat(oilChangeEstimated) || 0) : 0,
      goalType,
      monthlyGoalNet: parseFloat(monthlyGoalNet) || 5000,
      monthlyGoalGross: parseFloat(monthlyGoalGross) || 9500,
      workDaysPerWeek: parseInt(workDaysPerWeek, 10) || 6,
      workDaysPerMonth: parseInt(workDaysPerMonth, 10) || 25,
      reserveFundBalance: parseFloat(reserveFundBalance) || 0,
      initialReserveBalance: parseFloat(reserveFundBalance) || 0,
    };

    saveVehicleAndSyncExpenses(vehicleData, syncWithExpenses);

    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  return (
    <div className="space-y-6 pb-20 max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between gap-3 bg-[#0E1629] border border-cyan-500/30 rounded-2xl p-4 sm:p-5 shadow-xl flex-wrap">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-xl bg-cyan-500/15 text-cyan-400 border border-cyan-500/30">
            <User className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-lg sm:text-xl font-bold text-white tracking-tight">
              Perfil do Motorista & Veículo
            </h2>
            <p className="text-xs text-slate-400">
              Configure sua meta salarial (bruta ou líquida) e os custos do seu veículo.
            </p>
          </div>
        </div>

        {/* Quick Action Buttons */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setIsSalaryGoalModalOpen(true)}
            className="px-3 py-2 rounded-xl bg-[#00D1B2]/10 hover:bg-[#00D1B2]/20 border border-[#00D1B2]/30 text-[#00D1B2] text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5"
          >
            <Target className="w-4 h-4" />
            <span>Simulador de Meta</span>
          </button>

          <button
            type="button"
            onClick={() => setIsVehicleModalOpen(true)}
            className="px-3 py-2 rounded-xl bg-cyan-500/10 hover:bg-cyan-500/20 border border-cyan-500/30 text-cyan-400 text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5"
          >
            <Car className="w-4 h-4" />
            <span>Cadastro do Carro</span>
          </button>
        </div>
      </div>

      {savedSuccess && (
        <div className="p-3.5 rounded-xl bg-[#00D1B2]/20 border border-[#00D1B2]/40 text-[#00D1B2] text-xs font-bold flex items-center gap-2 animate-in fade-in">
          <Check className="w-4 h-4 text-[#00D1B2]" />
          <span>Configurações e custos do veículo salvos com sucesso! Motor financeiro atualizado.</span>
        </div>
      )}

      {/* Form */}
      <form onSubmit={handleSubmit} className="space-y-5">
        {/* 1. SEÇÃO META DE SALÁRIO (BRUTA OU LÍQUIDA) */}
        <div className="bg-[#0E1629] border border-white/5 rounded-2xl p-4 sm:p-5 space-y-4 shadow-xl">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-2">
              <Target className="w-4 h-4 text-[#00D1B2]" />
              Meta Salarial (Bruta ou Líquida)
            </h3>
            <span className="text-[10px] text-cyan-400 font-semibold">Planejamento de Renda</span>
          </div>

          {/* Goal Type Selector */}
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-slate-400">
              Como você prefere definir sua meta?
            </label>
            <div className="grid grid-cols-2 gap-2 bg-[#050B1A] p-1 rounded-xl border border-white/5">
              <button
                type="button"
                onClick={() => setGoalType('liquida')}
                className={`py-2 px-3 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-2 ${
                  goalType === 'liquida'
                    ? 'bg-[#00D1B2] text-slate-950 shadow-md shadow-[#00D1B2]/20'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <span>Meta Líquida (Livre no Bolso)</span>
              </button>

              <button
                type="button"
                onClick={() => setGoalType('bruta')}
                className={`py-2 px-3 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-2 ${
                  goalType === 'bruta'
                    ? 'bg-cyan-500 text-slate-950 shadow-md shadow-cyan-500/20'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <span>Meta Bruta (Faturamento Total)</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
            {goalType === 'liquida' ? (
              <div>
                <label className="block text-xs text-slate-400 mb-1 font-semibold">
                  Meta Líquida Mensal Desejada
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs text-slate-500 font-bold">R$</span>
                  <input
                    type="number"
                    step="100"
                    required
                    value={monthlyGoalNet}
                    onChange={(e) => setMonthlyGoalNet(e.target.value)}
                    className="w-full bg-[#050B1A] border border-white/5 rounded-xl pl-8 pr-3.5 py-2 text-sm text-white font-mono-num font-bold focus:outline-none focus:border-[#00D1B2]"
                  />
                </div>
              </div>
            ) : (
              <div>
                <label className="block text-xs text-slate-400 mb-1 font-semibold">
                  Meta Bruta Mensal (Faturamento)
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs text-slate-500 font-bold">R$</span>
                  <input
                    type="number"
                    step="100"
                    required
                    value={monthlyGoalGross}
                    onChange={(e) => setMonthlyGoalGross(e.target.value)}
                    className="w-full bg-[#050B1A] border border-white/5 rounded-xl pl-8 pr-3.5 py-2 text-sm text-white font-mono-num font-bold focus:outline-none focus:border-cyan-400"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs text-slate-400 mb-1 font-semibold">
                Dias de Trabalho / Mês
              </label>
              <input
                type="number"
                min="1"
                max="31"
                value={workDaysPerMonth}
                onChange={(e) => {
                  setWorkDaysPerMonth(e.target.value);
                  const days = parseInt(e.target.value, 10) || 25;
                  setWorkDaysPerWeek(String(Math.min(7, Math.max(1, Math.round((days / 30) * 7)))));
                }}
                className="w-full bg-[#050B1A] border border-white/5 rounded-xl px-3.5 py-2 text-sm text-white font-mono-num focus:outline-none focus:border-cyan-500"
              />
            </div>

            <div>
              <label className="block text-xs text-slate-400 mb-1 font-semibold">
                Saldo Atual da Reserva / Caixa
              </label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs text-slate-500 font-bold">R$</span>
                <input
                  type="number"
                  step="0.01"
                  value={reserveFundBalance}
                  onChange={(e) => setReserveFundBalance(e.target.value)}
                  className="w-full bg-[#050B1A] border border-white/5 rounded-xl pl-8 pr-3.5 py-2 text-sm text-white font-mono-num focus:outline-none focus:border-cyan-500"
                />
              </div>
            </div>
          </div>
        </div>

        {/* 2. SEÇÃO CADASTRO DO VEÍCULO & MOTORIZAÇÃO */}
        <div className="bg-[#0E1629] border border-white/5 rounded-2xl p-4 sm:p-5 space-y-4 shadow-xl">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-2">
              <Car className="w-4 h-4 text-cyan-400" />
              Cadastro do Carro & Motorização
            </h3>
            <span className="text-[10px] text-slate-400 font-medium">Veículo de Trabalho</span>
          </div>

          {/* Motorização: Elétrico ou Combustão */}
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-slate-400">
              Tipo de Motorização (Elétrico ou Combustão)
            </label>
            <div className="grid grid-cols-2 gap-2 bg-[#050B1A] p-1 rounded-xl border border-white/5">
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

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs text-slate-400 mb-1 font-semibold">
                Modelo do Veículo
              </label>
              <input
                type="text"
                placeholder="Ex: Onix Plus 1.0, HB20, BYD Dolphin"
                value={vehicleModel}
                onChange={(e) => setVehicleModel(e.target.value)}
                className="w-full bg-[#050B1A] border border-white/5 rounded-xl px-3.5 py-2 text-sm text-white focus:outline-none focus:border-cyan-500"
              />
            </div>

            <div>
              <label className="block text-xs text-slate-400 mb-1 font-semibold">
                Ano do Carro
              </label>
              <input
                type="text"
                placeholder="Ex: 2023"
                value={vehicleYear}
                onChange={(e) => setVehicleYear(e.target.value)}
                className="w-full bg-[#050B1A] border border-white/5 rounded-xl px-3.5 py-2 text-sm text-white font-mono-num focus:outline-none focus:border-cyan-500"
              />
            </div>

            <div>
              <label className="block text-xs text-slate-400 mb-1 font-semibold">
                Situação do Veículo
              </label>
              <select
                value={ownership}
                onChange={(e) => setOwnership(e.target.value as VehicleOwnership)}
                className="w-full bg-[#050B1A] border border-white/5 rounded-xl px-3.5 py-2 text-sm text-white focus:outline-none focus:border-cyan-500"
              >
                <option value="financiado">Financiado (Parcelas)</option>
                <option value="alugado">Alugado (Locadora)</option>
                <option value="proprio_a_vista">À Vista / Próprio Quitado</option>
              </select>
            </div>
          </div>

          {/* 3. CUSTOS MENSAIS DO CARRO */}
          <div className="bg-[#050B1A] border border-white/5 rounded-xl p-3.5 space-y-3">
            <span className="text-xs font-bold text-slate-300 uppercase tracking-wider block">
              Custos Mensais do Veículo
            </span>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {/* Seguro: valor mensal */}
              <div>
                <label className="block text-xs text-slate-400 mb-1 font-semibold flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-cyan-400" />
                  Seguro (Mensal)
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs text-slate-500 font-bold">R$</span>
                  <input
                    type="number"
                    step="10"
                    value={insuranceMonthly}
                    onChange={(e) => setInsuranceMonthly(e.target.value)}
                    placeholder="280.00"
                    className="w-full bg-[#0E1629] border border-white/5 rounded-xl pl-8 pr-3.5 py-2 text-sm text-white font-mono-num focus:outline-none focus:border-cyan-500"
                  />
                </div>
              </div>

              {/* Aluguel do carro / Financiamento: valor mensal */}
              {!isAVista ? (
                <div>
                  <label className="block text-xs text-slate-400 mb-1 font-semibold flex items-center gap-1 truncate">
                    <Car className="w-3.5 h-3.5 text-purple-400" />
                    {ownership === 'alugado' ? 'Aluguel Carro (Mensal)' : 'Financiamento (Mensal)'}
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs text-slate-500 font-bold">R$</span>
                    <input
                      type="number"
                      step="10"
                      value={vehicleMonthlyPayment}
                      onChange={(e) => setVehicleMonthlyPayment(e.target.value)}
                      placeholder="1450.00"
                      className="w-full bg-[#0E1629] border border-white/5 rounded-xl pl-8 pr-3.5 py-2 text-sm text-white font-mono-num focus:outline-none focus:border-cyan-500"
                    />
                  </div>
                </div>
              ) : (
                <div>
                  <label className="block text-xs text-slate-400 mb-1 font-semibold">
                    Aluguel / Financiamento
                  </label>
                  <div className="w-full bg-[#0E1629]/60 border border-dashed border-white/10 rounded-xl px-3 py-2 text-xs text-[#00D1B2] font-semibold flex items-center gap-1">
                    <Check className="w-3.5 h-3.5" />
                    <span>Carro Quitado</span>
                  </div>
                </div>
              )}

              {/* Internet */}
              <div>
                <label className="block text-xs text-slate-400 mb-1 font-semibold flex items-center gap-1">
                  <Wifi className="w-3.5 h-3.5 text-amber-400" />
                  Internet / Celular
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs text-slate-500 font-bold">R$</span>
                  <input
                    type="number"
                    step="5"
                    value={internetMonthly}
                    onChange={(e) => setInternetMonthly(e.target.value)}
                    placeholder="79.90"
                    className="w-full bg-[#0E1629] border border-white/5 rounded-xl pl-8 pr-3.5 py-2 text-sm text-white font-mono-num focus:outline-none focus:border-cyan-500"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* 4. OPÇÕES SÓ SE FOR À VISTA */}
          {isAVista ? (
            <div className="bg-[#050B1A] border border-[#00D1B2]/30 rounded-xl p-3.5 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#00D1B2] uppercase tracking-wider flex items-center gap-1.5">
                  <Wrench className="w-3.5 h-3.5" />
                  Opções Só Se For À Vista (Carro Próprio)
                </span>
                <span className="text-[10px] bg-[#00D1B2]/10 text-[#00D1B2] px-2 py-0.5 rounded-full font-bold">
                  Provisão Mensal
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {/* Revisão do carro */}
                <div>
                  <label className="block text-xs text-slate-300 mb-1 font-semibold flex items-center gap-1">
                    <Wrench className="w-3 h-3 text-cyan-400" />
                    Revisão do Carro
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs text-slate-500 font-bold">R$</span>
                    <input
                      type="number"
                      step="10"
                      value={maintenanceEstimated}
                      onChange={(e) => setMaintenanceEstimated(e.target.value)}
                      placeholder="180.00"
                      className="w-full bg-[#0E1629] border border-white/10 rounded-xl pl-8 pr-3.5 py-2 text-sm text-white font-mono-num focus:outline-none focus:border-[#00D1B2]"
                    />
                  </div>
                </div>

                {/* Pneu */}
                <div>
                  <label className="block text-xs text-slate-300 mb-1 font-semibold flex items-center gap-1">
                    <Disc className="w-3 h-3 text-amber-400" />
                    Pneu
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs text-slate-500 font-bold">R$</span>
                    <input
                      type="number"
                      step="10"
                      value={tiresEstimated}
                      onChange={(e) => setTiresEstimated(e.target.value)}
                      placeholder="120.00"
                      className="w-full bg-[#0E1629] border border-white/10 rounded-xl pl-8 pr-3.5 py-2 text-sm text-white font-mono-num focus:outline-none focus:border-[#00D1B2]"
                    />
                  </div>
                </div>

                {/* Troca de óleo */}
                <div>
                  <label className="block text-xs text-slate-300 mb-1 font-semibold flex items-center gap-1">
                    <Droplet className="w-3 h-3 text-rose-400" />
                    Troca de Óleo
                  </label>
                  {isElectric ? (
                    <div className="w-full bg-[#0E1629]/60 border border-white/5 rounded-xl px-3 py-2 text-xs text-slate-400 italic">
                      Não se aplica (Elétrico)
                    </div>
                  ) : (
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs text-slate-500 font-bold">R$</span>
                      <input
                        type="number"
                        step="10"
                        value={oilChangeEstimated}
                        onChange={(e) => setOilChangeEstimated(e.target.value)}
                        placeholder="90.00"
                        className="w-full bg-[#0E1629] border border-white/10 rounded-xl pl-8 pr-3.5 py-2 text-sm text-white font-mono-num focus:outline-none focus:border-[#00D1B2]"
                      />
                    </div>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <div className="p-3 bg-[#050B1A] border border-white/5 rounded-xl text-xs text-slate-400">
              ℹ️ As opções de <strong>Revisão do Carro, Pneu e Troca de Óleo</strong> são ativadas quando o veículo é <strong>À Vista / Próprio Quitado</strong>.
            </div>
          )}

          {/* Sync toggle */}
          <div className="pt-1">
            <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={syncWithExpenses}
                onChange={(e) => setSyncWithExpenses(e.target.checked)}
                className="w-4 h-4 rounded bg-[#050B1A] border-white/20 text-[#00D1B2] focus:ring-0 cursor-pointer"
              />
              <span>Sincronizar e atualizar automaticamente as despesas do veículo no painel</span>
            </label>
          </div>
        </div>

        {/* Account & Session Management */}
        <div className="bg-[#0E1629] border border-white/5 rounded-2xl p-4 sm:p-5 space-y-3 shadow-xl">
          <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center justify-between">
            <span className="flex items-center gap-2">
              <Lock className="w-4 h-4 text-[#00D1B2]" />
              Sessão e Conta Conectada
            </span>
            <span className="text-[10px] text-emerald-400 font-medium">Sessão Ativa</span>
          </h3>

          <div className="p-3.5 rounded-xl bg-[#050B1A] border border-white/5 flex items-center justify-between flex-wrap gap-3">
            <div className="space-y-0.5">
              <span className="text-xs text-slate-400 block">Celular Conectado:</span>
              <span className="text-sm font-bold text-white font-mono-num">
                {authUser?.phone || profile.phone || '(Celular Ativo)'}
              </span>
            </div>

            <button
              type="button"
              onClick={logout}
              className="py-2 px-4 rounded-xl bg-[#FF3860]/10 hover:bg-[#FF3860]/20 border border-[#FF3860]/30 text-[#FF3860] text-xs font-bold flex items-center gap-2 transition-colors cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Desconectar / Trocar de Conta</span>
            </button>
          </div>
        </div>

        {/* Submit */}
        <div className="flex justify-end gap-3">
          <button
            type="submit"
            className="px-6 py-3 rounded-xl bg-[#00D1B2] hover:bg-[#00c4a7] text-slate-950 font-bold text-sm shadow-lg shadow-[#00D1B2]/20 transition-all cursor-pointer flex items-center gap-2"
          >
            <Check className="w-4 h-4 stroke-[3]" />
            <span>Salvar Todas as Configurações</span>
          </button>
        </div>
      </form>
    </div>
  );
};

