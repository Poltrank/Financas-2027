export type ExpenseCategory =
  | 'cartao'
  | 'financiamento'
  | 'aluguel'
  | 'seguro'
  | 'combustivel'
  | 'internet'
  | 'energia'
  | 'agua'
  | 'telefone'
  | 'ipva'
  | 'licenciamento'
  | 'manutencao'
  | 'pneus'
  | 'oleo'
  | 'alimentacao'
  | 'ifood'
  | 'mercado'
  | 'passeios'
  | 'impostos'
  | 'outros';

export const EXPENSE_CATEGORY_CONFIG: Record<ExpenseCategory, { label: string; icon: string }> = {
  financiamento: { label: 'Financiamento do Carro', icon: '🚗' },
  aluguel: { label: 'Aluguel do Carro / Casa', icon: '🏠' },
  seguro: { label: 'Seguro / Proteção Veicular', icon: '🛡️' },
  ipva: { label: 'IPVA', icon: '📄' },
  licenciamento: { label: 'Licenciamento Detran', icon: '📑' },
  manutencao: { label: 'Manutenção / Mecânica', icon: '🔧' },
  oleo: { label: 'Troca de Óleo e Filtros', icon: '🛢️' },
  pneus: { label: 'Pneus / Alinhamento', icon: '🛞' },
  combustivel: { label: 'Combustível Fixo', icon: '⛽' },
  internet: { label: 'Internet / Celular 5G', icon: '📶' },
  energia: { label: 'Energia Elétrica', icon: '⚡' },
  agua: { label: 'Água / Saneamento', icon: '💧' },
  telefone: { label: 'Telefone', icon: '📱' },
  alimentacao: { label: 'Alimentação Diária', icon: '🍔' },
  mercado: { label: 'Mercado', icon: '🛒' },
  ifood: { label: 'Ifood', icon: '🛵' },
  passeios: { label: 'Passeios', icon: '🌴' },
  impostos: { label: 'Impostos / MEI', icon: '🏛️' },
  outros: { label: 'Outras Despesas', icon: '📦' },
  cartao: { label: 'Cartão de Crédito', icon: '💳' },
};

export type ExpenseFrequency = 'mensal' | 'anual' | 'unica';

export type ExpenseStatus = 'pendente' | 'parcial' | 'paga' | 'atrasada';

export type EngineType = 'combustao' | 'hibrido' | 'eletrico';
export type FuelType = 'gasolina' | 'etanol' | 'gnv' | 'eletricidade' | 'diesel' | 'flex';

export type VehicleOwnership = 'proprio_a_vista' | 'financiado' | 'alugado';
export type GoalType = 'liquida' | 'bruta';

export interface AuthUser {
  phone: string;
  isLoggedIn: boolean;
  loginTimestamp: string;
  rememberMe?: boolean;
}

export interface UserProfile {
  id: string;
  name: string;
  phone?: string;
  nickname: string;
  vehicleModel: string;
  vehicleYear: string;
  engineType: EngineType;
  fuelType: FuelType;
  
  // Meta de Salário
  goalType?: GoalType; // 'liquida' | 'bruta'
  monthlyGoalNet: number; // Meta líquida que o motorista quer levar para casa (ex: R$ 5.000)
  monthlyGoalGross?: number; // Meta bruta de faturamento total mensal
  salaryGoalTargetDate?: string; // Data desejada do mês/prazo para atingir o salário (ex: '2026-11-15')
  workDaysPerWeek: number; // Dias trabalhados por semana (ex: 6)
  workDaysPerMonth?: number; // Dias trabalhados por mês (ex: 25)
  routineLocked?: boolean; // Trava contra toques acidentais nos parâmetros
  
  // Cadastro e Custos do Carro
  ownership?: VehicleOwnership; // 'proprio_a_vista' | 'financiado' | 'alugado'
  insuranceMonthly?: number; // Seguro mensal
  vehicleMonthlyPayment?: number; // Aluguel ou Parcela do Financiamento mensal
  internetMonthly?: number; // Plano de Internet/Telefone mensal
  
  // Custos à vista / Carro próprio:
  maintenanceEstimated?: number; // Revisão do carro (provisão mensal ou valor total)
  tiresEstimated?: number; // Pneu (provisão mensal ou valor total)
  oilChangeEstimated?: number; // Troca de óleo (apenas se combustão/híbrido)

  allowRanking: boolean;
  initialReserveBalance: number; // Saldo já guardado / reservado
  currentBankBalance?: number; // Saldo bancário disponível / dinheiro em conta (100% manual)
  useBankBalanceInGoals?: boolean; // Se true, o saldo ajuda a amortizar as metas imediatas
  reserveFundBalance?: number;
  privacyPublicRanking?: boolean;
}

export interface CreditCard {
  id: string;
  userId: string;
  name: string;
  brandColor: string;
  closingDay: number; // Dia de fechamento
  dueDay: number; // Dia de vencimento (1-31)
  currentInvoice: number; // Valor da fatura atual ou estimada
  paidAmount: number; // Quanto já pagou desta fatura
  status: ExpenseStatus;
  limit?: number;
  notes?: string;
  lastPaidDate?: string;
  paidCycles?: Record<string, { paidAmount: number; status: ExpenseStatus; lastPaidDate?: string }>;
}

export interface Expense {
  id: string;
  userId: string;
  name: string;
  category: ExpenseCategory;
  amount: number;
  paidAmount: number;
  frequency: ExpenseFrequency;
  dueDay: number; // Dia do mês (1-31)
  dueMonth?: number; // 1-12 (para despesas anuais ou únicas)
  dueYear?: number; // Para despesas únicas
  status: ExpenseStatus;
  notes?: string;
  creditCardId?: string;
  lastPaidDate?: string;
  createdAt: string;
  paidCycles?: Record<string, { paidAmount: number; status: ExpenseStatus; lastPaidDate?: string }>;
}

export interface DailyEarning {
  id: string;
  userId: string;
  date: string; // YYYY-MM-DD
  uber: number;
  novenove: number; // 99 App
  ifood?: number;
  indrive: number;
  outros: number;
  totalGross: number;
  fuelCost: number;
  appFeeCost?: number; // Taxa da Uber/99
  otherCosts: number;
  totalCosts: number;
  netProfit: number;
  hoursWorked?: number;
  kmDriven?: number;
  ridesCount?: number;
  isDayFinished?: boolean;
  notes?: string;
}

export interface MilestoneExplanation {
  id: string;
  name: string;
  category: ExpenseCategory | 'cartao';
  dueDate: string; // YYYY-MM-DD
  formattedDate: string;
  daysRemaining: number;
  unpaidAmount: number;
  cumulativeDue: number;
  dailyPaceNeeded: number;
  isCriticalBottleneck: boolean;
}

export interface FinancialCalculationResult {
  // Metas diárias
  todayRecommended: number; // Meta principal calculada pelo gargalo crítico
  todayMinimum: number; // Apenas as obrigações imediatas
  todayIdeal: number; // Obrigações + provisão anual/manutenção + margem
  todayExtra: number; // Meta acelerada de crescimento/reserva
  
  // Gargalo crítico
  criticalExpenseName: string;
  criticalDueDate: string;
  criticalDaysRemaining: number;
  criticalAmountRemaining: number;
  bottleneckExplanation: string;
  
  // Detalhamento dos marcos
  milestones: MilestoneExplanation[];
  
  // Totais agregados
  expensesNext7Days: number;
  expensesNext30Days: number;
  totalMonthlyExpensesDue: number;
  totalAnnualProvisionsMonthly: number;
  totalReserveAvailable: number;
  
  // Faturamento do dia atual
  earnedTodayGross: number;
  costsToday: number;
  earnedTodayNet: number;
  remainingTodayToTarget: number;
  progressPercentageToday: number;
  
  // Saúde Financeira
  healthStatus: 'tranquilo' | 'atencao' | 'risco' | 'critico';
  healthScore: number; // 0 a 100
  healthTitle: string;
  healthMessage: string;

  // Informações de Prazo da Meta / Salário
  salaryGoalTargetDate?: string;
  salaryGoalDaysRemaining?: number;
  salaryGoalWorkingDaysRemaining?: number;
}

