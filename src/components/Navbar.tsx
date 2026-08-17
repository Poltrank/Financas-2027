import React, { useState } from 'react';
import { useFinancial } from '../context/FinancialContext';
import { 
  Car, 
  Plus, 
  Settings, 
  Calendar as CalendarIcon, 
  ShieldCheck, 
  AlertTriangle, 
  AlertOctagon, 
  CheckCircle2,
  Sparkles,
  LogOut,
  Smartphone,
  User,
  Cloud,
  RefreshCw
} from 'lucide-react';
import { formatCurrency, formatDateBR, getTodayString } from '../utils/dateUtils';

export const Navbar: React.FC = () => {
  const { 
    profile, 
    authUser,
    logout,
    isCloudSyncing,
    isCloudConnected,
    lastCloudSyncTime,
    calculation, 
    simulatedDate, 
    setSimulatedDate, 
    setIsAddEarningModalOpen, 
    setActiveTab, 
    activeTab 
  } = useFinancial();

  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

  const getHealthBadge = () => {
    switch (calculation.healthStatus) {
      case 'tranquilo':
        return {
          icon: <CheckCircle2 className="w-3.5 h-3.5 text-[#00D1B2]" />,
          bg: 'bg-[#00D1B2]/10 border-[#00D1B2]/30 text-[#00D1B2]',
          text: 'Tranquilo',
        };
      case 'atencao':
        return {
          icon: <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />,
          bg: 'bg-amber-500/10 border-amber-500/30 text-amber-300',
          text: 'Atenção',
        };
      case 'risco':
        return {
          icon: <AlertTriangle className="w-3.5 h-3.5 text-orange-400" />,
          bg: 'bg-orange-500/10 border-orange-500/30 text-orange-300',
          text: 'Risco',
        };
      case 'critico':
        return {
          icon: <AlertOctagon className="w-3.5 h-3.5 text-[#FF3860]" />,
          bg: 'bg-[#FF3860]/10 border-[#FF3860]/30 text-[#FF3860]',
          text: 'Crítico',
        };
    }
  };

  const healthBadge = getHealthBadge();

  return (
    <header className="sticky top-0 z-40 bg-[#0E1629]/95 backdrop-blur-md border-b border-white/5 px-2.5 sm:px-6 py-2 sm:py-2.5 pt-safe">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-2">
        {/* Brand & Driver info */}
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          <div className="flex items-center gap-2 min-w-0">
            <button
              onClick={() => setActiveTab('dashboard')}
              className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-gradient-to-tr from-[#00D1B2] to-cyan-500 flex items-center justify-center shadow-md shadow-[#00D1B2]/20 text-slate-950 font-black text-sm sm:text-base hover:scale-105 transition-transform flex-shrink-0 cursor-pointer"
              title="Ir para o Painel Principal"
            >
              C
            </button>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => setActiveTab('dashboard')}
                  className="font-bold tracking-tight text-white text-xs sm:text-base hover:text-[#00D1B2] transition-colors cursor-pointer"
                >
                  CPMA
                </button>
                <span className="text-[8px] sm:text-[9px] uppercase font-semibold px-1 sm:px-1.5 py-0.5 rounded bg-[#00D1B2]/15 text-[#00D1B2] border border-[#00D1B2]/30 hidden xs:inline-block">
                  Motoristas
                </span>
              </div>
              <button
                onClick={() => setActiveTab('profile')}
                className="text-[10px] sm:text-[11px] text-slate-400 hover:text-white truncate max-w-[95px] xs:max-w-[130px] sm:max-w-[200px] flex items-center gap-1 cursor-pointer transition-colors group"
                title="Clique para editar seu nome e configurações"
              >
                <span className="text-slate-300 font-medium group-hover:text-[#00D1B2] transition-colors">
                  {profile.nickname || profile.name || 'Definir Nome'}
                </span>
              </button>
            </div>
          </div>

          {/* Vehicle mini pill (hidden on small screens) */}
          <div className="hidden lg:flex items-center gap-1.5 text-xs text-slate-400 bg-[#050B1A]/80 border border-white/5 px-2.5 py-1 rounded-full">
            <Car className="w-3.5 h-3.5 text-[#00D1B2]" />
            <span className="text-slate-300 font-medium">{profile.vehicleModel}</span>
            <span className="text-slate-500">•</span>
            <span className="capitalize text-slate-400">{profile.engineType}</span>
          </div>

          {/* Phone & Firebase Cloud Badges */}
          {authUser?.phone && (
            <div className="hidden sm:flex items-center gap-1.5">
              <div className="flex items-center gap-1 text-[11px] font-mono-num text-slate-400 bg-[#050B1A]/90 border border-white/5 px-2 py-0.5 rounded-lg">
                <Smartphone className="w-3 h-3 text-[#00D1B2]" />
                <span>{authUser.phone}</span>
              </div>

              {/* Firebase Cloud Live Indicator */}
              <div
                className={`flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-lg border transition-all ${
                  isCloudSyncing
                    ? 'bg-cyan-500/10 border-cyan-500/30 text-cyan-300'
                    : isCloudConnected
                    ? 'bg-[#00D1B2]/10 border-[#00D1B2]/30 text-[#00D1B2]'
                    : 'bg-slate-800/60 border-white/5 text-slate-400'
                }`}
                title={lastCloudSyncTime ? `Sincronizado com Firebase Nuvem às ${lastCloudSyncTime}` : 'Firebase Conectado'}
              >
                {isCloudSyncing ? (
                  <RefreshCw className="w-2.5 h-2.5 animate-spin text-cyan-400" />
                ) : (
                  <Cloud className="w-2.5 h-2.5 text-[#00D1B2]" />
                )}
                <span>{isCloudSyncing ? 'Salvando...' : 'Nuvem Firebase'}</span>
              </div>
            </div>
          )}
        </div>

        {/* Action Controls & Health Status */}
        <div className="flex items-center gap-1.5 sm:gap-2.5 flex-shrink-0">
          {/* Simulated Date Picker / Today Switcher */}
          <div className="flex items-center bg-[#050B1A]/90 border border-white/5 rounded-lg px-1.5 sm:px-2 py-1 gap-1 text-xs text-slate-300">
            <CalendarIcon className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
            <input
              type="date"
              value={simulatedDate}
              onChange={(e) => {
                if (e.target.value) setSimulatedDate(e.target.value);
              }}
              className="bg-transparent text-[11px] sm:text-xs text-slate-200 focus:outline-none cursor-pointer max-w-[100px] sm:max-w-none"
              title="Alterar data de simulação"
            />
            {simulatedDate !== getTodayString() && (
              <button
                onClick={() => setSimulatedDate(getTodayString())}
                className="text-[10px] text-[#00D1B2] hover:underline font-semibold pl-1 border-l border-white/10 cursor-pointer"
                title="Voltar para Hoje"
              >
                Hoje
              </button>
            )}
          </div>

          {/* Health Status Pill */}
          <div className={`hidden sm:flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full border ${healthBadge.bg}`}>
            {healthBadge.icon}
            <span>{healthBadge.text}</span>
          </div>

          {/* Quick Record Earnings Button */}
          <button
            id="btn-nav-add-earning"
            onClick={() => setIsAddEarningModalOpen(true)}
            className="flex items-center gap-1 sm:gap-1.5 bg-[#00D1B2] hover:bg-[#00c4a7] active:scale-95 text-slate-950 font-extrabold px-2.5 sm:px-3 py-1.5 rounded-lg text-xs sm:text-sm shadow-md shadow-[#00D1B2]/20 transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4 stroke-[3]" />
            <span className="hidden xs:inline">Faturamento</span>
            <span className="xs:hidden font-bold">+ Ganho</span>
          </button>

          {/* Settings / Profile Button */}
          <button
            id="btn-nav-settings"
            onClick={() => setActiveTab('profile')}
            className={`p-1.5 sm:p-2 rounded-lg border transition-colors cursor-pointer ${
              activeTab === 'profile'
                ? 'bg-[#00D1B2]/20 border-[#00D1B2]/40 text-[#00D1B2]'
                : 'bg-[#050B1A]/80 hover:bg-slate-800 border-white/5 text-slate-300'
            }`}
            title="Configurações e Perfil do Motorista"
          >
            <Settings className="w-4 h-4" />
          </button>

          {/* Logout Button */}
          <button
            id="btn-nav-logout"
            onClick={() => setShowLogoutConfirm(true)}
            className="p-1.5 sm:p-2 rounded-lg border border-white/5 bg-[#050B1A]/80 hover:bg-[#FF3860]/10 hover:border-[#FF3860]/30 text-slate-400 hover:text-[#FF3860] transition-colors cursor-pointer"
            title="Desconectar / Trocar de Conta"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Logout Confirmation Dialog */}
      {showLogoutConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in">
          <div className="bg-[#0E1629] border border-white/10 rounded-2xl max-w-xs w-full p-5 text-center space-y-4 shadow-2xl">
            <div className="w-11 h-11 rounded-full bg-[#FF3860]/10 border border-[#FF3860]/20 text-[#FF3860] flex items-center justify-center mx-auto">
              <LogOut className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">Desconectar da conta?</h3>
              <p className="text-xs text-slate-400 mt-1">
                {authUser?.phone ? `Celular ativo: ${authUser.phone}` : 'Você voltará para a tela de login inicial.'}
              </p>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setShowLogoutConfirm(false)}
                className="flex-1 py-2 px-3 rounded-xl bg-[#050B1A] border border-white/10 text-xs font-semibold text-slate-300 hover:bg-slate-800 cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowLogoutConfirm(false);
                  logout();
                }}
                className="flex-1 py-2 px-3 rounded-xl bg-[#FF3860] hover:bg-rose-600 text-white text-xs font-bold shadow-md shadow-[#FF3860]/20 cursor-pointer"
              >
                Sair
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
};
