import { CreditCard, DailyEarning, Expense, UserProfile } from '../types';
import { getDefaultGoalTargetDate } from './dateUtils';

export const initialProfile: UserProfile = {
  id: 'user_default',
  name: 'Motorista',
  nickname: '',
  vehicleModel: '',
  vehicleYear: '',
  engineType: 'combustao',
  fuelType: 'flex',
  goalType: 'liquida',
  monthlyGoalNet: 4000,
  monthlyGoalGross: 7500,
  salaryGoalTargetDate: getDefaultGoalTargetDate(),
  workDaysPerWeek: 6,
  workDaysPerMonth: 25,
  ownership: 'proprio_a_vista',
  insuranceMonthly: 0,
  vehicleMonthlyPayment: 0,
  internetMonthly: 0,
  maintenanceEstimated: 0,
  tiresEstimated: 0,
  oilChangeEstimated: 0,
  allowRanking: false,
  initialReserveBalance: 0,
  currentBankBalance: 0,
  useBankBalanceInGoals: true,
  reserveFundBalance: 0,
};

export const initialCreditCards: CreditCard[] = [];

export const initialExpenses: Expense[] = [];

export function generateInitialEarnings(): DailyEarning[] {
  return [];
}
