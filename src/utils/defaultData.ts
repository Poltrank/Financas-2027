import { CreditCard, DailyEarning, Expense, UserProfile } from '../types';
import { getTodayString } from './dateUtils';

export const initialProfile: UserProfile = {
  id: 'user_default',
  name: 'Carlos Alberto Silva',
  nickname: 'Carlão do Uber',
  vehicleModel: 'Chevrolet Onix Plus 1.0 Turbo',
  vehicleYear: '2023',
  engineType: 'combustao',
  fuelType: 'flex',
  goalType: 'liquida',
  monthlyGoalNet: 5000,
  monthlyGoalGross: 9500,
  workDaysPerWeek: 6,
  workDaysPerMonth: 25,
  ownership: 'financiado',
  insuranceMonthly: 280,
  vehicleMonthlyPayment: 1450,
  internetMonthly: 79.90,
  maintenanceEstimated: 180,
  tiresEstimated: 120,
  oilChangeEstimated: 90,
  allowRanking: false,
  initialReserveBalance: 650, // R$ 650 já em reserva de emergência/caixa
  reserveFundBalance: 650,
};

export const initialCreditCards: CreditCard[] = [
  {
    id: 'card_nubank',
    userId: 'user_default',
    name: 'Nubank Roxinho',
    brandColor: '#820ad1', // Nubank Purple
    closingDay: 3,
    dueDay: 10,
    currentInvoice: 850.00,
    paidAmount: 0,
    status: 'pendente',
    limit: 3500,
    notes: 'Combustível da semana e manutenção leve',
  },
  {
    id: 'card_inter',
    userId: 'user_default',
    name: 'Banco Inter',
    brandColor: '#ff7a00', // Inter Orange
    closingDay: 13,
    dueDay: 20,
    currentInvoice: 1200.00,
    paidAmount: 0,
    status: 'pendente',
    limit: 5000,
    notes: 'Despesas gerais e parcelamento de 2 pneus',
  },
  {
    id: 'card_itau',
    userId: 'user_default',
    name: 'Itaú Click',
    brandColor: '#ec7000', // Itaú Deep Orange/Blue
    closingDay: 21,
    dueDay: 28,
    currentInvoice: 450.00,
    paidAmount: 0,
    status: 'pendente',
    limit: 4000,
    notes: 'Alimentação na rua e pequenas compras',
  },
];

export const initialExpenses: Expense[] = [
  {
    id: 'exp_financiamento',
    userId: 'user_default',
    name: 'Financiamento do Onix',
    category: 'financiamento',
    amount: 1480.00,
    paidAmount: 0,
    frequency: 'mensal',
    dueDay: 15,
    status: 'pendente',
    notes: 'Parcela 18/48 do BV Financeira',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'exp_seguro',
    userId: 'user_default',
    name: 'Proteção Veicular & RCF',
    category: 'seguro',
    amount: 290.00,
    paidAmount: 0,
    frequency: 'mensal',
    dueDay: 12,
    status: 'pendente',
    notes: 'Cobertura completa contra roubo, colisão e terceiros',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'exp_internet',
    userId: 'user_default',
    name: 'Internet 5G + Celular (Claro)',
    category: 'internet',
    amount: 119.90,
    paidAmount: 0,
    frequency: 'mensal',
    dueDay: 18,
    status: 'pendente',
    notes: 'Plano com Waze, Uber e WhatsApp ilimitados',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'exp_energia',
    userId: 'user_default',
    name: 'Energia Elétrica (Enel)',
    category: 'energia',
    amount: 245.00,
    paidAmount: 0,
    frequency: 'mensal',
    dueDay: 25,
    status: 'pendente',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'exp_aluguel',
    userId: 'user_default',
    name: 'Aluguel Residencial',
    category: 'aluguel',
    amount: 1100.00,
    paidAmount: 1100.00,
    frequency: 'mensal',
    dueDay: 5,
    status: 'paga',
    lastPaidDate: new Date().toISOString().slice(0, 10),
    notes: 'Pago no dia 5 pontualmente',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'exp_oleo',
    userId: 'user_default',
    name: 'Troca de Óleo 5W30 + Filtros',
    category: 'oleo',
    amount: 350.00,
    paidAmount: 0,
    frequency: 'mensal',
    dueDay: 30,
    status: 'pendente',
    notes: 'A cada 7.500 km rodados',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'exp_ipva',
    userId: 'user_default',
    name: 'IPVA 2027',
    category: 'ipva',
    amount: 2400.00,
    paidAmount: 0,
    frequency: 'anual',
    dueDay: 15,
    dueMonth: 1, // 15 de Janeiro
    status: 'pendente',
    notes: 'Cota única com desconto ou 1ª parcela',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'exp_licenciamento',
    userId: 'user_default',
    name: 'Licenciamento Anual Detran',
    category: 'licenciamento',
    amount: 180.00,
    paidAmount: 0,
    frequency: 'anual',
    dueDay: 10,
    dueMonth: 6, // 10 de Junho
    status: 'pendente',
    createdAt: new Date().toISOString(),
  },
];

export function generateInitialEarnings(): DailyEarning[] {
  const today = getTodayString();
  const [y, m, d] = today.split('-').map(Number);
  const earnings: DailyEarning[] = [];

  // Generate earnings for recent past days
  for (let day = 1; day <= Math.min(d, 28); day++) {
    const dateStr = `${y}-${String(m).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    
    // If it is today, set a partial day to show live progress
    if (day === d) {
      earnings.push({
        id: `earn_${dateStr}`,
        userId: 'user_default',
        date: dateStr,
        uber: 185.00,
        novenove: 95.00,
        ifood: 40.00,
        indrive: 0,
        outros: 0,
        totalGross: 320.00,
        fuelCost: 65.00,
        otherCosts: 15.00,
        totalCosts: 80.00,
        netProfit: 240.00,
        hoursWorked: 6.5,
        kmDriven: 145,
        ridesCount: 14,
        notes: 'Turno da manhã e almoço',
      });
    } else {
      // Past day realistic data
      const isWeekend = (day % 7 === 0 || day % 7 === 6);
      const uber = isWeekend ? 310.00 : 260.00 + (day % 4) * 15;
      const novenove = isWeekend ? 130.00 : 90.00 + (day % 3) * 10;
      const ifood = day % 3 === 0 ? 55.00 : 0;
      const totalGross = uber + novenove + ifood;
      const fuelCost = Math.round(totalGross * 0.22);
      const otherCosts = day % 4 === 0 ? 20.00 : 10.00;
      const totalCosts = fuelCost + otherCosts;
      const netProfit = totalGross - totalCosts;

      earnings.push({
        id: `earn_${dateStr}`,
        userId: 'user_default',
        date: dateStr,
        uber,
        novenove,
        ifood,
        indrive: 0,
        outros: 0,
        totalGross,
        fuelCost,
        otherCosts,
        totalCosts,
        netProfit,
        hoursWorked: isWeekend ? 9.5 : 8.0,
        kmDriven: isWeekend ? 210 : 175,
        ridesCount: isWeekend ? 22 : 18,
      });
    }
  }

  return earnings;
}
