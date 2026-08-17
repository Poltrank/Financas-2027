import React from 'react';
import { FinancialProvider, useFinancial } from './context/FinancialContext';
import { LoginScreen } from './components/LoginScreen';
import { Navbar } from './components/Navbar';
import { BottomNav } from './components/BottomNav';
import { CalculationModal } from './components/CalculationModal';
import { QuickAddEarningModal } from './components/QuickAddEarningModal';
import { AddExpenseModal } from './components/AddExpenseModal';
import { AddCreditCardModal } from './components/AddCreditCardModal';
import { PartialPaymentModal } from './components/PartialPaymentModal';
import { SalaryGoalModal } from './components/SalaryGoalModal';
import { VehicleRegistrationModal } from './components/VehicleRegistrationModal';

// Views
import { DashboardView } from './views/DashboardView';
import { CardsView } from './views/CardsView';
import { ExpensesView } from './views/ExpensesView';
import { GoalsPlanningView } from './views/GoalsPlanningView';
import { CalendarView } from './views/CalendarView';
import { HistoryView } from './views/HistoryView';
import { ProfileSettingsView } from './views/ProfileSettingsView';

const MainContent: React.FC = () => {
  const { activeTab, isLoggedIn } = useFinancial();

  if (!isLoggedIn) {
    return <LoginScreen />;
  }

  const renderActiveView = () => {
    switch (activeTab) {
      case 'dashboard':
        return <DashboardView />;
      case 'cards':
        return <CardsView />;
      case 'expenses':
        return <ExpensesView />;
      case 'goals':
        return <GoalsPlanningView />;
      case 'calendar':
        return <CalendarView />;
      case 'history':
        return <HistoryView />;
      case 'profile':
        return <ProfileSettingsView />;
      default:
        return <DashboardView />;
    }
  };

  return (
    <div className="min-h-[100dvh] bg-[#050B1A] text-slate-100 flex flex-col selection:bg-[#00D1B2] selection:text-black">
      {/* Top Navbar */}
      <Navbar />

      {/* Main Container */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-2.5 sm:px-6 lg:px-8 py-3.5 sm:py-5 pb-24 sm:pb-28">
        {renderActiveView()}
      </main>

      {/* Mobile Floating Bottom Navigation */}
      <BottomNav />

      {/* Global Modals */}
      <CalculationModal />
      <SalaryGoalModal />
      <VehicleRegistrationModal />
      <QuickAddEarningModal />
      <AddExpenseModal />
      <AddCreditCardModal />
      <PartialPaymentModal />
    </div>
  );
};

export function App() {
  return (
    <FinancialProvider>
      <MainContent />
    </FinancialProvider>
  );
}

export default App;
