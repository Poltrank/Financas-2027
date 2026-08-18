import React, { useState, useEffect } from 'react';
import { useFinancial } from '../context/FinancialContext';
import { 
  Car, 
  X, 
  Fuel, 
  Zap, 
  Check, 
  Sparkles,
  Calendar,
  Layers,
  PlusCircle
} from 'lucide-react';
import { EngineType, FuelType, VehicleOwnership } from '../types';

export const VehicleRegistrationModal: React.FC = () => {
  const { 
    isVehicleModalOpen, 
    setIsVehicleModalOpen, 
    profile, 
    updateProfile,
    setIsAddExpenseModalOpen
  } = useFinancial();

  const [vehicleModel, setVehicleModel] = useState(profile.vehicleModel || '');
  const [vehicleYear, setVehicleYear] = useState(profile.vehicleYear || '2023');
  const [engineType, setEngineType] = useState<EngineType>(profile.engineType || 'combustao');
  const [fuelType, setFuelType] = useState<FuelType>(profile.fuelType || 'flex');
  const [ownership, setOwnership] = useState<VehicleOwnership>(profile.ownership || 'financiado');

  // Sync state whenever modal opens
  useEffect(() => {
    if (isVehicleModalOpen) {
      setVehicleModel(profile.vehicleModel || '');
      setVehicleYear(profile.vehicleYear || '2023');
      setEngineType(profile.engineType || 'combustao');
      setFuelType(profile.fuelType || 'flex');
      setOwnership(profile.ownership || 'financiado');
    }
  }, [isVehicleModalOpen, profile]);

  if (!isVehicleModalOpen) return null;

  const isElectric = engineType === 'eletrico';

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    updateProfile({
      vehicleModel: vehicleModel.trim() || 'Veículo do Motorista',
      vehicleYear: vehicleYear.trim() || '2023',
      engineType,
      fuelType: isElectric ? 'eletricidade' : fuelType,
      ownership,
    });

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
                Cadastro do Veículo
              </h2>
              <p className="text-xs text-slate-400">
                Configure os dados do seu instrumento de trabalho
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

          {/* Seletor de Combustível Secundário (se for combustão) */}
          {engineType !== 'eletrico' && (
            <div className="space-y-1.5">
              <label className="block text-[11px] font-semibold text-slate-400">
                Combustível Principal Utilizado
              </label>
              <div className="grid grid-cols-4 gap-1.5 bg-[#050B1A] p-1 rounded-xl border border-white/10">
                {[
                  { id: 'flex', label: 'Flex' },
                  { id: 'gasolina', label: 'Gasolina' },
                  { id: 'etanol', label: 'Etanol' },
                  { id: 'gnv', label: 'GNV' },
                ].map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setFuelType(f.id as FuelType)}
                    className={`py-1.5 px-2 rounded-lg text-xs font-bold transition-all cursor-pointer text-center ${
                      fuelType === f.id
                        ? 'bg-white/20 text-white shadow-sm'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* 2. Dados do Carro */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="block text-[11px] font-bold text-slate-300">
                Modelo do Veículo
              </label>
              <input
                type="text"
                value={vehicleModel}
                onChange={(e) => setVehicleModel(e.target.value)}
                placeholder="Ex: Onix Plus 1.0, BYD Dolphin"
                className="w-full bg-[#050B1A] border border-white/10 rounded-xl px-3.5 py-2 text-xs sm:text-sm font-semibold text-white focus:outline-none focus:border-[#00D1B2]"
              />
            </div>

            <div className="space-y-1">
              <label className="block text-[11px] font-bold text-slate-300">
                Ano do Carro
              </label>
              <input
                type="text"
                value={vehicleYear}
                onChange={(e) => setVehicleYear(e.target.value)}
                placeholder="Ex: 2023"
                className="w-full bg-[#050B1A] border border-white/10 rounded-xl px-3.5 py-2 text-xs sm:text-sm font-semibold text-white font-mono-num focus:outline-none focus:border-[#00D1B2]"
              />
            </div>
          </div>

          {/* Situação do Carro */}
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider">
              Situação do Veículo
            </label>
            <div className="grid grid-cols-3 gap-2 bg-[#050B1A] p-1 rounded-xl border border-white/10">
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

          {/* Tip Card explaining how to add bills with exact due dates */}
          <div className="bg-[#050B1A] border border-cyan-500/25 rounded-xl p-3.5 space-y-2">
            <div className="flex items-center gap-2 text-cyan-400">
              <Calendar className="w-4 h-4 flex-shrink-0" />
              <span className="text-xs font-bold uppercase tracking-wider">
                Como cadastrar suas contas com a data correta
              </span>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              Para você ter total controle do vencimento de cada conta (parcela do carro, seguro, plano de internet, IPVA, etc.), cadastre diretamente no <strong>Calendário</strong> (clicando no dia exato do pagamento) ou pelo botão <strong>+ Despesa</strong> no Início!
            </p>
            <div className="pt-1 flex gap-2">
              <button
                type="button"
                onClick={() => {
                  setIsVehicleModalOpen(false);
                  setIsAddExpenseModalOpen(true);
                }}
                className="px-3 py-1.5 rounded-lg bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-500/40 text-cyan-300 font-bold text-xs flex items-center gap-1.5 cursor-pointer transition-all"
              >
                <PlusCircle className="w-3.5 h-3.5" />
                <span>Adicionar Despesa Agora</span>
              </button>
            </div>
          </div>

          {/* Action Button */}
          <button
            type="submit"
            className="w-full py-3.5 px-4 rounded-xl bg-[#00D1B2] hover:bg-[#00c4a7] active:scale-[0.98] text-slate-950 font-black text-sm sm:text-base shadow-lg shadow-[#00D1B2]/20 flex items-center justify-center gap-2 transition-all cursor-pointer mt-2"
          >
            <Check className="w-5 h-5 stroke-[3]" />
            <span>Salvar Dados do Veículo</span>
          </button>
        </form>
      </div>
    </div>
  );
};
