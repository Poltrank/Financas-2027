import React, { useState } from 'react';
import { useFinancial } from '../context/FinancialContext';
import { 
  Smartphone, 
  Lock, 
  Eye, 
  EyeOff, 
  ArrowRight, 
  ShieldCheck, 
  Car, 
  Sparkles, 
  Zap, 
  CheckCircle2,
  PhoneCall,
  User
} from 'lucide-react';

export const LoginScreen: React.FC = () => {
  const { login } = useFinancial();
  
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // Format phone number live: (XX) XXXXX-XXXX or (XX) XXXX-XXXX
  const handlePhoneChange = (val: string) => {
    // Keep only numbers
    const cleaned = val.replace(/\D/g, '').slice(0, 11);
    
    let formatted = cleaned;
    if (cleaned.length > 2) {
      formatted = `(${cleaned.slice(0, 2)}) ${cleaned.slice(2)}`;
    }
    if (cleaned.length > 7) {
      formatted = `(${cleaned.slice(0, 2)}) ${cleaned.slice(2, 7)}-${cleaned.slice(7)}`;
    }
    setPhone(formatted);
    if (errorMessage) setErrorMessage('');
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const rawNumbers = phone.replace(/\D/g, '');

    if (!rawNumbers || rawNumbers.length < 8) {
      setErrorMessage('Por favor, informe um número de celular válido (mínimo 8 dígitos).');
      return;
    }

    setIsLoading(true);
    setTimeout(() => {
      login(phone, password, rememberMe, name.trim() || undefined);
      setIsLoading(false);
    }, 350);
  };

  const handleQuickDemo = () => {
    setPhone('(11) 98765-4321');
    setName('Motorista');
    setPassword('driver2026');
    setIsLoading(true);
    setTimeout(() => {
      login('(11) 98765-4321', 'driver2026', true, 'Motorista');
      setIsLoading(false);
    }, 250);
  };

  return (
    <div className="min-h-[100dvh] w-full bg-[#050B1A] flex flex-col justify-between text-slate-100 p-4 sm:p-6 selection:bg-[#00D1B2] selection:text-black">
      {/* Top Bar / Platform Badge */}
      <div className="w-full max-w-md mx-auto flex items-center justify-between pt-2">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-[#00D1B2] to-cyan-500 flex items-center justify-center shadow-lg shadow-[#00D1B2]/20 text-slate-950 font-black text-sm">
            C
          </div>
          <span className="font-extrabold tracking-tight text-white text-base">CPMA</span>
        </div>

        <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#0E1629] border border-white/10 text-[11px] text-slate-300 font-medium">
          <Smartphone className="w-3.5 h-3.5 text-[#00D1B2]" />
          <span>Android & iPhone</span>
        </div>
      </div>

      {/* Main Login Card */}
      <div className="w-full max-w-md mx-auto my-auto py-6">
        <div className="bg-[#0E1629] border border-white/10 rounded-2xl p-5 sm:p-7 shadow-2xl shadow-black/80 space-y-5">
          {/* Header Title */}
          <div className="text-center space-y-1.5">
            <div className="inline-flex items-center justify-center p-3 rounded-2xl bg-[#00D1B2]/10 border border-[#00D1B2]/20 text-[#00D1B2] mb-1">
              <Car className="w-6 h-6" />
            </div>
            <h1 className="text-xl sm:text-2xl font-black text-white tracking-tight">
              Acesso do Motorista
            </h1>
            <p className="text-xs sm:text-sm text-slate-400 max-w-xs mx-auto">
              Controle financeiro inteligente e metas diárias no suporte do seu celular
            </p>
          </div>

          {/* Supported Driver Apps Chips */}
          <div className="flex items-center justify-center gap-1.5 flex-wrap">
            <span className="px-2.5 py-0.5 rounded-full bg-slate-900 border border-white/5 text-[10px] font-bold text-slate-300">
              Uber
            </span>
            <span className="px-2.5 py-0.5 rounded-full bg-amber-500/10 border border-amber-500/20 text-[10px] font-bold text-amber-400">
              99 App
            </span>
            <span className="px-2.5 py-0.5 rounded-full bg-rose-500/10 border border-rose-500/20 text-[10px] font-bold text-rose-400">
              iFood
            </span>
            <span className="px-2.5 py-0.5 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-[10px] font-bold text-cyan-400">
              inDrive
            </span>
          </div>

          {errorMessage && (
            <div className="p-3 rounded-xl bg-[#FF3860]/15 border border-[#FF3860]/30 text-[#FF3860] text-xs font-semibold animate-in fade-in">
              {errorMessage}
            </div>
          )}

          {/* Login Form */}
          <form onSubmit={handleFormSubmit} className="space-y-4">
            {/* Driver Name (Optional on login) */}
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center justify-between">
                <span className="flex items-center gap-1.5">
                  <User className="w-3.5 h-3.5 text-cyan-400" />
                  Seu Nome ou Apelido
                </span>
                <span className="text-[10px] text-slate-500 font-normal">Opcional</span>
              </label>
              <div className="relative">
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Ex: Carlos, Maria, Beto"
                  className="w-full bg-[#050B1A] border border-white/10 rounded-xl px-3.5 py-2.5 text-base sm:text-sm text-white placeholder:text-slate-600 focus:outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 transition-all"
                />
              </div>
            </div>

            {/* Phone Number Field */}
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center justify-between">
                <span className="flex items-center gap-1.5">
                  <Smartphone className="w-3.5 h-3.5 text-[#00D1B2]" />
                  Login (Número do Celular)
                </span>
                <span className="text-[10px] text-slate-500 font-normal">com DDD</span>
              </label>
              <div className="relative">
                <input
                  type="tel"
                  inputMode="numeric"
                  autoComplete="tel"
                  required
                  value={phone}
                  onChange={(e) => handlePhoneChange(e.target.value)}
                  placeholder="(11) 98765-4321"
                  className="w-full bg-[#050B1A] border border-white/10 rounded-xl px-3.5 py-3 text-base sm:text-sm text-white font-mono-num placeholder:text-slate-600 focus:outline-none focus:border-[#00D1B2] focus:ring-1 focus:ring-[#00D1B2] transition-all"
                />
              </div>
            </div>

            {/* Password Field (Any password without restriction) */}
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center justify-between">
                <span className="flex items-center gap-1.5">
                  <Lock className="w-3.5 h-3.5 text-cyan-400" />
                  Senha
                </span>
                <span className="text-[10px] text-[#00D1B2] font-semibold">Sem restrição</span>
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Digite qualquer senha"
                  className="w-full bg-[#050B1A] border border-white/10 rounded-xl pl-3.5 pr-11 py-3 text-base sm:text-sm text-white placeholder:text-slate-600 focus:outline-none focus:border-[#00D1B2] focus:ring-1 focus:ring-[#00D1B2] transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 text-slate-400 hover:text-slate-200 transition-colors cursor-pointer"
                  title={showPassword ? 'Ocultar senha' : 'Ver senha'}
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
              <p className="text-[11px] text-slate-500 leading-tight">
                Você pode colocar qualquer senha ou sequência que preferir.
              </p>
            </div>

            {/* Remember Me Option */}
            <div className="flex items-center justify-between pt-1">
              <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="w-4 h-4 rounded bg-[#050B1A] border-white/20 text-[#00D1B2] focus:ring-0 focus:ring-offset-0 cursor-pointer"
                />
                <span>Lembrar meu acesso no celular</span>
              </label>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3.5 px-4 rounded-xl bg-[#00D1B2] hover:bg-[#00c4a7] active:scale-[0.98] text-slate-950 font-extrabold text-sm sm:text-base shadow-lg shadow-[#00D1B2]/20 flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-70 mt-2"
            >
              {isLoading ? (
                <span>Acessando...</span>
              ) : (
                <>
                  <span>Entrar no CPMA</span>
                  <ArrowRight className="w-4 h-4 stroke-[3]" />
                </>
              )}
            </button>
          </form>

          {/* Quick Demo Test Access */}
          <div className="pt-2 border-t border-white/5">
            <button
              type="button"
              onClick={handleQuickDemo}
              className="w-full py-2.5 px-3 rounded-xl bg-[#050B1A] hover:bg-slate-900 border border-white/10 text-xs font-bold text-slate-300 flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <Zap className="w-3.5 h-3.5 text-[#00D1B2]" />
              <span>Acesso Rápido de Teste (1 Clique)</span>
            </button>
          </div>
        </div>

        {/* Mobile Safe Indicator */}
        <div className="mt-5 text-center space-y-2">
          <div className="flex items-center justify-center gap-1.5 text-xs text-slate-400">
            <ShieldCheck className="w-4 h-4 text-[#00D1B2]" />
            <span>Compatível 100% com iPhone (iOS Safari) e Android (Chrome)</span>
          </div>
          <p className="text-[11px] text-slate-500">
            Sincronizado na Nuvem Firebase ☁️ • Acesse de qualquer lugar a qualquer hora
          </p>
        </div>
      </div>

      {/* Footer copyright / version */}
      <div className="w-full max-w-md mx-auto text-center pb-2">
        <p className="text-[11px] text-slate-600">
          CPMA v2.0 • Sistema de Planejamento Financeiro para Motoristas
        </p>
      </div>
    </div>
  );
};
