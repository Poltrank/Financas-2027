import React from 'react';
import { useFinancial } from '../context/FinancialContext';
import { 
  Home, 
  Target, 
  CreditCard as CreditCardIcon, 
  CircleDollarSign, 
  CalendarDays, 
  BarChart3 
} from 'lucide-react';

export const BottomNav: React.FC = () => {
  const { activeTab, setActiveTab } = useFinancial();

  const navItems = [
    { id: 'dashboard', label: 'Início', icon: Home },
    { id: 'goals', label: 'Metas', icon: Target },
    { id: 'cards', label: 'Cartões', icon: CreditCardIcon },
    { id: 'expenses', label: 'Receitas', icon: CircleDollarSign },
    { id: 'calendar', label: 'Calendário', icon: CalendarDays },
    { id: 'history', label: 'Histórico', icon: BarChart3 },
  ] as const;

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 bg-[#0E1629]/95 backdrop-blur-xl border-t border-white/5 px-2 pt-1.5 safe-bottom-nav select-none shadow-2xl">
      <div className="max-w-md mx-auto flex items-center justify-around">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              id={`nav-item-${item.id}`}
              onClick={() => setActiveTab(item.id)}
              className={`flex flex-col items-center justify-center min-w-[50px] py-1 px-2 rounded-xl transition-all active:scale-90 cursor-pointer relative ${
                isActive
                  ? 'text-[#00D1B2] font-bold'
                  : 'text-slate-400 hover:text-slate-200 active:text-white'
              }`}
            >
              <div className="relative">
                <Icon className={`w-5 h-5 transition-transform ${isActive ? 'scale-110 stroke-[2.5]' : 'stroke-[1.8]'}`} />
                {isActive && (
                  <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full bg-[#00D1B2] shadow-sm shadow-[#00D1B2]" />
                )}
              </div>
              <span className="text-[10px] sm:text-[11px] mt-1 tracking-tight truncate">{item.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
