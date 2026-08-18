import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import confetti from 'canvas-confetti';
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
  Target,
  Sliders,
  Trash2,
  AlertTriangle,
  RotateCcw,
  CalendarX,
  FileX,
  CheckCircle2,
  Info,
  CalendarDays,
  AlertOctagon,
  X
} from 'lucide-react';
import { formatCurrency, formatShortDateBR } from '../utils/dateUtils';
import { EngineType, FuelType, GoalType, VehicleOwnership } from '../types';

interface ConfirmDeleteModalState {
  isOpen: boolean;
  type: 'day' | 'month' | 'all_earnings' | 'reset_all' | null;
  title: string;
  description: string;
  affectedCount: number;
  dateOrMonthLabel?: string;
  grossAmount?: number;
}

export const ProfileSettingsView: React.FC = () => {
  const { 
    profile, 
    updateProfile, 
    authUser, 
    logout,
    saveVehicleAndSyncExpenses,
    setIsSalaryGoalModalOpen,
    setIsVehicleModalOpen,
    dailyEarnings,
    deleteDailyEarningsByDate,
    deleteDailyEarningsByMonth,
    deleteAllDailyEarnings,
    clearAllUserData,
    simulatedDate,
    resetToDefaultData
  } = useFinancial();

  // Basic Personal Info
  const [name, setName] = useState(profile.name || '');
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

  // Goal settings
  const [goalType, setGoalType] = useState<GoalType>(profile.goalType || 'liquida');
  const [monthlyGoalNet, setMonthlyGoalNet] = useState(String(profile.monthlyGoalNet || 5000));
  const [monthlyGoalGross, setMonthlyGoalGross] = useState(String(profile.monthlyGoalGross || 9500));
  const [workDaysPerWeek, setWorkDaysPerWeek] = useState(String(profile.workDaysPerWeek || 6));
  const [workDaysPerMonth, setWorkDaysPerMonth] = useState(String(profile.workDaysPerMonth || 25));

  const [reserveFundBalance, setReserveFundBalance] = useState(String(profile.reserveFundBalance || profile.initialReserveBalance || 0));
  const [syncWithExpenses, setSyncWithExpenses] = useState(true);
  const [savedSuccess, setSavedSuccess] = useState(false);

  // Data deletion states
  const [selectedDateToDelete, setSelectedDateToDelete] = useState(simulatedDate || new Date().toISOString().slice(0, 10));
  const [selectedMonthToDelete, setSelectedMonthToDelete] = useState((simulatedDate || new Date().toISOString()).slice(0, 7));
  const [deleteFeedback, setDeleteFeedback] = useState<{ message: string; type: 'success' | 'info' } | null>(null);

  const [confirmModal, setConfirmModal] = useState<ConfirmDeleteModalState>({
    isOpen: false,
    type: null,
    title: '',
    description: '',
    affectedCount: 0,
  });

  const isAVista = ownership === 'proprio_a_vista';
  const isElectric = engineType === 'eletrico';

  // Stats for Day Deletion
  const dayRecords = dailyEarnings.filter((e) => e.date === selectedDateToDelete);
  const dayCount = dayRecords.length;
  const dayGross = dayRecords.reduce((acc, curr) => acc + (curr.totalGross || 0), 0);

  // Stats for Month Deletion
  const monthRecords = dailyEarnings.filter((e) => e.date.startsWith(selectedMonthToDelete));
  const monthCount = monthRecords.length;
  const monthGross = monthRecords.reduce((acc, curr) => acc + (curr.totalGross || 0), 0);
  const monthNet = monthRecords.reduce((acc, curr) => acc + (curr.netProfit || 0), 0);

  // Stats for All Earnings
  const totalEarningsCount = dailyEarnings.length;
  const totalGrossAll = dailyEarnings.reduce((acc, curr) => acc + (curr.totalGross || 0), 0);

  const showFeedback = (message: string, type: 'success' | 'info' = 'success') => {
    setDeleteFeedback({ message, type });
    setTimeout(() => {
      setDeleteFeedback(null);
    }, 4000);
  };

  const handleRequestDeleteDay = () => {
    if (dayCount === 0) {
      showFeedback(`Nenhum lançamento encontrado para a data ${formatShortDateBR(selectedDateToDelete)}.`, 'info');
      return;
    }
    setConfirmModal({
      isOpen: true,
      type: 'day',
      title: 'Excluir Dados do Dia',
      description: `Tem certeza que deseja apagar todos os lançamentos do dia ${formatShortDateBR(selectedDateToDelete)}?`,
      affectedCount: dayCount,
      dateOrMonthLabel: formatShortDateBR(selectedDateToDelete),
      grossAmount: dayGross,
    });
  };

  const handleRequestDeleteMonth = () => {
    if (monthCount === 0) {
      showFeedback(`Nenhum lançamento encontrado para o mês ${selectedMonthToDelete}.`, 'info');
      return;
    }
    const [year, month] = selectedMonthToDelete.split('-');
    const monthFormatted = `${month}/${year}`;

    setConfirmModal({
      isOpen: true,
      type: 'month',
      title: 'Excluir Dados do Mês Inteiro',
      description: `Tem certeza que deseja apagar todos os lançamentos do mês ${monthFormatted}?`,
      affectedCount: monthCount,
      dateOrMonthLabel: monthFormatted,
      grossAmount: monthGross,
    });
  };

  const handleRequestDeleteAllEarnings = () => {
    if (totalEarningsCount === 0) {
      showFeedback('Não há lançamentos de faturamento para excluir.', 'info');
      return;
    }
    setConfirmModal({
      isOpen: true,
      type: 'all_earnings',
      title: 'Excluir Todos os Lançamentos de Todos os Dias',
      description: 'Esta ação apagará permanentemente todo o histórico de faturamentos de todos os dias cadastrados.',
      affectedCount: totalEarningsCount,
      grossAmount: totalGrossAll,
    });
  };

  const handleRequestResetAll = () => {
    setConfirmModal({
      isOpen: true,
      type: 'reset_all',
      title: 'Limpar Todos os Dados e Recomeçar do Zero',
      description: 'Esta ação irá limpar todos os lançamentos diários, despesas e cartões cadastrados, deixando o aplicativo limpo para você começar do zero.',
      affectedCount: totalEarningsCount,
    });
  };

  const executeConfirmDelete = () => {
    if (!confirmModal.type) return;

    if (confirmModal.type === 'day') {
      const removed = deleteDailyEarningsByDate(selectedDateToDelete);
      showFeedback(`${removed} lançamento(s) do dia ${formatShortDateBR(selectedDateToDelete)} foram excluídos com sucesso!`);
    } else if (confirmModal.type === 'month') {
      const removed = deleteDailyEarningsByMonth(selectedMonthToDelete);
      const [year, month] = selectedMonthToDelete.split('-');
      showFeedback(`${removed} dia(s)/lançamento(s) do mês ${month}/${year} foram excluídos com sucesso!`);
    } else if (confirmModal.type === 'all_earnings') {
      const removed = deleteAllDailyEarnings();
      showFeedback(`Todos os ${removed} lançamentos de faturamento foram excluídos com sucesso!`);
    } else if (confirmModal.type === 'reset_all') {
      clearAllUserData();
      showFeedback('Todos os dados foram resetados com sucesso. O sistema está limpo!');
    }

    setConfirmModal({
      isOpen: false,
      type: null,
      title: '',
      description: '',
      affectedCount: 0,
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const vehicleData = {
      name: name.trim() || 'Motorista',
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
      maintenanceEstimated: 0,
      tiresEstimated: 0,
      oilChangeEstimated: 0,
      goalType,
      monthlyGoalNet: parseFloat(monthlyGoalNet) || 5000,
      monthlyGoalGross: parseFloat(monthlyGoalGross) || 9500,
      workDaysPerWeek: parseInt(workDaysPerWeek, 10) || 6,
      workDaysPerMonth: parseInt(workDaysPerMonth, 10) || 25,
      reserveFundBalance: parseFloat(reserveFundBalance) || 0,
      initialReserveBalance: parseFloat(reserveFundBalance) || 0,
    };

    saveVehicleAndSyncExpenses(vehicleData, syncWithExpenses);

    try {
      confetti({
        particleCount: 50,
        spread: 60,
        origin: { y: 0.85 },
      });
    } catch {
      // ignore
    }

    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3500);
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
        {/* 1. SEÇÃO IDENTIFICAÇÃO DO MOTORISTA */}
        <div className="bg-[#0E1629] border border-cyan-500/30 rounded-2xl p-4 sm:p-5 space-y-4 shadow-xl">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-2">
              <User className="w-4 h-4 text-[#00D1B2]" />
              Identificação do Motorista
            </h3>
            <span className="text-[10px] text-[#00D1B2] font-semibold">Exibição no Topo e Painel</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-slate-400 mb-1 font-semibold">
                Seu Nome Completo
              </label>
              <input
                type="text"
                required
                placeholder="Ex: Carlos Alberto, Maria Souza"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-[#050B1A] border border-white/10 rounded-xl px-3.5 py-2 text-sm text-white focus:outline-none focus:border-[#00D1B2]"
              />
            </div>

            <div>
              <label className="block text-xs text-slate-400 mb-1 font-semibold flex items-center justify-between">
                <span>Como quer ser chamado (Apelido no topo)</span>
                <span className="text-[10px] text-cyan-400 font-normal">Substitui o topo</span>
              </label>
              <input
                type="text"
                placeholder="Ex: Carlão, Beto, Mari"
                value={nickname}
                onChange={(e) => setNickname(e.target.value)}
                className="w-full bg-[#050B1A] border border-white/10 rounded-xl px-3.5 py-2 text-sm text-white focus:outline-none focus:border-cyan-400"
              />
            </div>
          </div>
        </div>

        {/* 2. SEÇÃO META DE SALÁRIO (BRUTA OU LÍQUIDA) */}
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

        {/* 5. GERENCIAMENTO & EXCLUSÃO DE DADOS */}
        <div className="bg-[#0E1629] border border-rose-500/20 rounded-2xl p-4 sm:p-5 space-y-4 shadow-xl">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <h3 className="text-xs font-bold text-rose-400 uppercase tracking-wider flex items-center gap-2">
              <Trash2 className="w-4 h-4 text-rose-400" />
              Gerenciamento & Exclusão de Dados
            </h3>
            <span className="text-[10px] bg-rose-500/10 text-rose-400 border border-rose-500/20 px-2.5 py-0.5 rounded-full font-bold">
              {totalEarningsCount} lançamentos registrados
            </span>
          </div>

          <p className="text-xs text-slate-400">
            Você pode excluir lançamentos de <strong>um dia específico</strong>, de <strong>um mês inteiro</strong> ou apagar <strong>todos os dias</strong> para recomeçar o histórico.
          </p>

          {/* Feedback Toast */}
          {deleteFeedback && (
            <div className={`p-3 rounded-xl border text-xs font-semibold flex items-center justify-between gap-2 animate-in fade-in ${
              deleteFeedback.type === 'success' 
                ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
                : 'bg-cyan-500/10 border-cyan-500/30 text-cyan-400'
            }`}>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
                <span>{deleteFeedback.message}</span>
              </div>
              <button 
                type="button" 
                onClick={() => setDeleteFeedback(null)}
                className="p-1 hover:bg-white/10 rounded cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {/* Opção 1: Excluir 1 Dia Específico */}
            <div className="p-3.5 rounded-xl bg-[#050B1A] border border-white/5 space-y-3 flex flex-col justify-between">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
                    <CalendarDays className="w-3.5 h-3.5 text-cyan-400" />
                    Excluir Dados de 1 Dia
                  </label>
                  <span className="text-[10px] text-slate-400 font-mono-num">
                    {dayCount > 0 ? `${dayCount} reg. (${formatCurrency(dayGross)})` : '0 reg.'}
                  </span>
                </div>
                
                <input
                  type="date"
                  value={selectedDateToDelete}
                  onChange={(e) => setSelectedDateToDelete(e.target.value)}
                  className="w-full bg-[#0E1629] border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-400"
                />

                <p className="text-[11px] text-slate-400 leading-tight">
                  {dayCount > 0 
                    ? `Apaga todos os faturamentos do dia ${formatShortDateBR(selectedDateToDelete)}.`
                    : `Nenhum faturamento registrado nesta data.`}
                </p>
              </div>

              <button
                type="button"
                onClick={handleRequestDeleteDay}
                disabled={dayCount === 0}
                className={`w-full py-2.5 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                  dayCount > 0 
                    ? 'bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 text-rose-300 active:scale-[0.98]'
                    : 'bg-white/5 border border-white/5 text-slate-500 cursor-not-allowed'
                }`}
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Excluir Lançamentos do Dia</span>
              </button>
            </div>

            {/* Opção 2: Excluir Mês Específico */}
            <div className="p-3.5 rounded-xl bg-[#050B1A] border border-white/5 space-y-3 flex flex-col justify-between">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
                    <CalendarX className="w-3.5 h-3.5 text-amber-400" />
                    Excluir Dados de 1 Mês
                  </label>
                  <span className="text-[10px] text-slate-400 font-mono-num">
                    {monthCount > 0 ? `${monthCount} dias (${formatCurrency(monthGross)})` : '0 reg.'}
                  </span>
                </div>

                <input
                  type="month"
                  value={selectedMonthToDelete}
                  onChange={(e) => setSelectedMonthToDelete(e.target.value)}
                  className="w-full bg-[#0E1629] border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-400"
                />

                <p className="text-[11px] text-slate-400 leading-tight">
                  {monthCount > 0 
                    ? `Apaga todos os faturamentos de ${selectedMonthToDelete.split('-')[1]}/${selectedMonthToDelete.split('-')[0]} (${formatCurrency(monthGross)}).`
                    : `Nenhum faturamento registrado no mês selecionado.`}
                </p>
              </div>

              <button
                type="button"
                onClick={handleRequestDeleteMonth}
                disabled={monthCount === 0}
                className={`w-full py-2.5 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                  monthCount > 0 
                    ? 'bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 text-amber-300 active:scale-[0.98]'
                    : 'bg-white/5 border border-white/5 text-slate-500 cursor-not-allowed'
                }`}
              >
                <CalendarX className="w-3.5 h-3.5" />
                <span>Excluir Lançamentos do Mês</span>
              </button>
            </div>
          </div>

          {/* Opção 3 & 4: Excluir Todos os Dias / Reset Geral */}
          <div className="pt-3 border-t border-white/5 grid grid-cols-1 sm:grid-cols-2 gap-3">
            {/* Excluir Todos os Faturamentos */}
            <div className="p-3 rounded-xl bg-rose-500/5 border border-rose-500/20 flex items-center justify-between gap-2">
              <div>
                <span className="text-xs font-bold text-rose-300 block">Excluir Todos os Dias</span>
                <span className="text-[11px] text-slate-400 block">
                  {totalEarningsCount} registros salvos no total
                </span>
              </div>
              <button
                type="button"
                onClick={handleRequestDeleteAllEarnings}
                disabled={totalEarningsCount === 0}
                className={`py-2 px-3 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                  totalEarningsCount > 0
                    ? 'bg-rose-500 hover:bg-rose-600 text-white shadow-md shadow-rose-500/20 active:scale-[0.98]'
                    : 'bg-white/5 text-slate-500 cursor-not-allowed'
                }`}
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Excluir Todos</span>
              </button>
            </div>

            {/* Resetar Geral (Zerar Tudo) */}
            <div className="p-3 rounded-xl bg-slate-900 border border-white/10 flex items-center justify-between gap-2">
              <div>
                <span className="text-xs font-bold text-slate-200 block">Zerar Aplicativo</span>
                <span className="text-[11px] text-slate-400 block">
                  Limpa tudo e recomeça do zero
                </span>
              </div>
              <button
                type="button"
                onClick={handleRequestResetAll}
                className="py-2 px-3 rounded-xl bg-white/10 hover:bg-white/20 text-slate-200 text-xs font-bold flex items-center gap-1.5 transition-all active:scale-[0.98] cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Limpar Tudo</span>
              </button>
            </div>
          </div>
        </div>

        {/* Submit with Animation */}
        <div className="flex justify-end gap-3 pt-2">
          <motion.button
            type="submit"
            whileTap={{ scale: 0.96 }}
            className={`px-7 py-3.5 rounded-xl font-bold text-sm shadow-xl transition-all cursor-pointer flex items-center justify-center gap-2.5 ${
              savedSuccess
                ? 'bg-emerald-400 text-slate-950 shadow-emerald-500/40 ring-2 ring-emerald-300'
                : 'bg-[#00D1B2] hover:bg-[#00c4a7] text-slate-950 shadow-[#00D1B2]/25 hover:shadow-[#00D1B2]/40 active:scale-[0.98]'
            }`}
          >
            {savedSuccess ? (
              <motion.div
                initial={{ scale: 0, rotate: -45 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ type: 'spring', stiffness: 400, damping: 15 }}
                className="flex items-center gap-2"
              >
                <CheckCircle2 className="w-5 h-5 text-slate-950 stroke-[2.5]" />
                <span className="font-extrabold text-slate-950 tracking-wide">✓ Configurações Salvas com Sucesso!</span>
              </motion.div>
            ) : (
              <>
                <Check className="w-4 h-4 stroke-[3]" />
                <span>Salvar Todas as Configurações</span>
              </>
            )}
          </motion.button>
        </div>
      </form>

      {/* Floating Save Toast Banner */}
      <AnimatePresence>
        {savedSuccess && (
          <motion.div
            initial={{ opacity: 0, y: 50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 30, scale: 0.95 }}
            transition={{ type: 'spring', stiffness: 350, damping: 25 }}
            className="fixed bottom-20 right-4 sm:right-8 z-50 max-w-md w-[calc(100%-2rem)] bg-[#0B1528] border-2 border-emerald-400/80 rounded-2xl p-4 shadow-2xl shadow-emerald-950/60 backdrop-blur-xl flex items-start gap-3.5"
          >
            <div className="p-2 rounded-xl bg-emerald-500/20 text-emerald-400 border border-emerald-400/40 flex-shrink-0 animate-pulse">
              <CheckCircle2 className="w-6 h-6 stroke-[2.5]" />
            </div>
            <div className="flex-1 min-w-0">
              <h4 className="text-sm font-bold text-white flex items-center gap-1.5">
                Configurações Salvas com Sucesso!
                <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
              </h4>
              <p className="text-xs text-slate-300 mt-0.5 leading-relaxed">
                Suas preferências de veículo, metas e despesas foram atualizadas e sincronizadas na nuvem.
              </p>
            </div>
            <button
              onClick={() => setSavedSuccess(false)}
              className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Confirmation Modal */}
      {confirmModal.isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in">
          <div className="bg-[#0E1629] border border-rose-500/30 rounded-2xl max-w-md w-full p-5 sm:p-6 shadow-2xl shadow-black/80 space-y-4 text-slate-100">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-rose-500/15 text-rose-400 border border-rose-500/30">
                <AlertTriangle className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-base font-bold text-white">
                  {confirmModal.title}
                </h3>
                <span className="text-xs text-rose-400 font-semibold">
                  Ação irreversível
                </span>
              </div>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed">
              {confirmModal.description}
            </p>

            {confirmModal.grossAmount !== undefined && confirmModal.grossAmount > 0 && (
              <div className="p-3 rounded-xl bg-[#050B1A] border border-white/5 text-xs text-slate-300 flex items-center justify-between">
                <span>Total de faturamento a ser apagado:</span>
                <span className="font-bold text-rose-400 font-mono-num">
                  {formatCurrency(confirmModal.grossAmount)}
                </span>
              </div>
            )}

            <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-white/5">
              <button
                type="button"
                onClick={() => setConfirmModal({ isOpen: false, type: null, title: '', description: '', affectedCount: 0 })}
                className="py-2 px-4 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 text-xs font-bold transition-colors cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={executeConfirmDelete}
                className="py-2 px-4 rounded-xl bg-rose-500 hover:bg-rose-600 active:scale-[0.98] text-white text-xs font-bold shadow-lg shadow-rose-500/20 flex items-center gap-1.5 transition-all cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Confirmar Exclusão</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

