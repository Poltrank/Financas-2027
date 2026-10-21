import { CreditCard, DailyEarning, Expense, FinancialCalculationResult, MilestoneExplanation, UserProfile } from '../types';
import { getNextDueDate, getTodayString, parseDateString, getObligationCycleStatus } from './dateUtils';

interface CalculateOptions {
  currentDateStr?: string;
}

export function calculateFinancialEngine(
  profile: UserProfile,
  expenses: Expense[],
  creditCards: CreditCard[],
  dailyEarnings: DailyEarning[],
  options?: CalculateOptions
): FinancialCalculationResult {
  const currentDateStr = options?.currentDateStr || getTodayString();

  // 1. Gather all active obligations (unpaid or partially paid)
  interface RawObligation {
    id: string;
    name: string;
    category: Expense['category'] | 'cartao';
    unpaidAmount: number;
    totalAmount: number;
    paidAmount: number;
    dueDateStr: string;
    daysRemaining: number;
    isCard: boolean;
  }

  const rawObligations: RawObligation[] = [];

  // Add credit cards that are pending or partially paid
  for (const card of creditCards) {
    const nextDue = getNextDueDate(card.dueDay, 'mensal', undefined, undefined, currentDateStr);
    const cycleStatus = getObligationCycleStatus(card, nextDue.dateStr.slice(0, 7), card.currentInvoice);

    if (!cycleStatus.isPaid && cycleStatus.remainingAmount > 0) {
      rawObligations.push({
        id: `card_${card.id}`,
        name: `Cartão ${card.name}`,
        category: 'cartao',
        unpaidAmount: cycleStatus.remainingAmount,
        totalAmount: card.currentInvoice,
        paidAmount: cycleStatus.paidAmount,
        dueDateStr: nextDue.dateStr,
        daysRemaining: nextDue.daysRemaining,
        isCard: true,
      });
    } else {
      // This cycle is already paid! Look forward to the next cycle occurrence
      const [y, m] = nextDue.dateStr.split('-').map(Number);
      const nextMonthYear = m === 12 ? y + 1 : y;
      const nextMonthNum = m === 12 ? 1 : m + 1;
      const nextMonthDateAnchor = `${nextMonthYear}-${String(nextMonthNum).padStart(2, '0')}-01`;
      const followingDue = getNextDueDate(card.dueDay, 'mensal', undefined, undefined, nextMonthDateAnchor);
      const followingCycleStatus = getObligationCycleStatus(card, followingDue.dateStr.slice(0, 7), card.currentInvoice);

      if (!followingCycleStatus.isPaid && followingCycleStatus.remainingAmount > 0) {
        // Calculate true days remaining from currentDateStr
        const currTime = parseDateString(currentDateStr).getTime();
        const folTime = parseDateString(followingDue.dateStr).getTime();
        const folDaysRemaining = Math.round((folTime - currTime) / (1000 * 60 * 60 * 24));

        rawObligations.push({
          id: `card_${card.id}`,
          name: `Cartão ${card.name}`,
          category: 'cartao',
          unpaidAmount: followingCycleStatus.remainingAmount,
          totalAmount: card.currentInvoice,
          paidAmount: followingCycleStatus.paidAmount,
          dueDateStr: followingDue.dateStr,
          daysRemaining: folDaysRemaining,
          isCard: true,
        });
      }
    }
  }

  // Add regular expenses that are pending or partially paid
  for (const exp of expenses) {
    const nextDue = getNextDueDate(exp.dueDay, exp.frequency, exp.dueMonth, exp.dueYear, currentDateStr);
    const cycleStatus = getObligationCycleStatus(exp, nextDue.dateStr.slice(0, 7), exp.amount);

    if (!cycleStatus.isPaid && cycleStatus.remainingAmount > 0) {
      rawObligations.push({
        id: `exp_${exp.id}`,
        name: exp.name,
        category: exp.category,
        unpaidAmount: cycleStatus.remainingAmount,
        totalAmount: exp.amount,
        paidAmount: cycleStatus.paidAmount,
        dueDateStr: nextDue.dateStr,
        daysRemaining: nextDue.daysRemaining,
        isCard: false,
      });
    } else if (exp.frequency === 'mensal') {
      // Monthly expense whose current cycle is paid: look ahead to next cycle
      const [y, m] = nextDue.dateStr.split('-').map(Number);
      const nextMonthYear = m === 12 ? y + 1 : y;
      const nextMonthNum = m === 12 ? 1 : m + 1;
      const nextMonthDateAnchor = `${nextMonthYear}-${String(nextMonthNum).padStart(2, '0')}-01`;
      const followingDue = getNextDueDate(exp.dueDay, 'mensal', undefined, undefined, nextMonthDateAnchor);
      const followingCycleStatus = getObligationCycleStatus(exp, followingDue.dateStr.slice(0, 7), exp.amount);

      if (!followingCycleStatus.isPaid && followingCycleStatus.remainingAmount > 0) {
        const currTime = parseDateString(currentDateStr).getTime();
        const folTime = parseDateString(followingDue.dateStr).getTime();
        const folDaysRemaining = Math.round((folTime - currTime) / (1000 * 60 * 60 * 24));

        rawObligations.push({
          id: `exp_${exp.id}`,
          name: exp.name,
          category: exp.category,
          unpaidAmount: followingCycleStatus.remainingAmount,
          totalAmount: exp.amount,
          paidAmount: followingCycleStatus.paidAmount,
          dueDateStr: followingDue.dateStr,
          daysRemaining: folDaysRemaining,
          isCard: false,
        });
      }
    }
  }

  // Sort chronologically by due date (and days remaining)
  rawObligations.sort((a, b) => a.daysRemaining - b.daysRemaining);

  // 2. Annual expenses monthly provision recommendation
  let totalAnnualProvisionsMonthly = 0;
  for (const exp of expenses) {
    if (exp.frequency === 'anual' && exp.amount > 0) {
      totalAnnualProvisionsMonthly += exp.amount / 12;
    }
  }

  // 3. Totals for 7 and 30 days
  let expensesNext7Days = 0;
  let expensesNext30Days = 0;
  let totalMonthlyExpensesDue = 0;

  for (const ob of rawObligations) {
    if (ob.daysRemaining <= 7) {
      expensesNext7Days += ob.unpaidAmount;
    }
    if (ob.daysRemaining <= 30) {
      expensesNext30Days += ob.unpaidAmount;
    }
    totalMonthlyExpensesDue += ob.unpaidAmount;
  }

  // 4. Cumulative Cash Flow & Piecewise Milestone Milestone Analysis ("Fluxo Acumulado por Data")
  // Group obligations by unique due dates to form sequential milestones
  const milestoneMap = new Map<string, {
    dueDate: string;
    daysRemaining: number;
    items: RawObligation[];
    totalAtMilestone: number;
  }>();

  for (const ob of rawObligations) {
    const existing = milestoneMap.get(ob.dueDateStr);
    if (existing) {
      existing.items.push(ob);
      existing.totalAtMilestone += ob.unpaidAmount;
    } else {
      milestoneMap.set(ob.dueDateStr, {
        dueDate: ob.dueDateStr,
        daysRemaining: ob.daysRemaining,
        items: [ob],
        totalAtMilestone: ob.unpaidAmount,
      });
    }
  }

  const sortedMilestones = Array.from(milestoneMap.values()).sort(
    (a, b) => a.daysRemaining - b.daysRemaining
  );

  let cumulativeSum = 0;
  let maxDailyPaceNeeded = 0;
  let criticalMilestoneIndex = -1;

  const milestoneExplanations: MilestoneExplanation[] = [];
  const reserveAvailable = profile.useBankBalanceInGoals !== false
    ? Math.max(0, profile.currentBankBalance !== undefined && profile.currentBankBalance !== null ? profile.currentBankBalance : (profile.initialReserveBalance || 0))
    : 0;

  for (let i = 0; i < sortedMilestones.length; i++) {
    const ms = sortedMilestones[i];
    cumulativeSum += ms.totalAtMilestone;

    // Effective days from today (minimum 1 day for today or overdue)
    const effectiveDays = Math.max(1, ms.daysRemaining);
    
    // Net cash required to be accumulated by this milestone date after applying existing reserve
    const netCumulativeNeeded = Math.max(0, cumulativeSum - reserveAvailable);
    const paceNeeded = netCumulativeNeeded / effectiveDays;

    if (paceNeeded > maxDailyPaceNeeded) {
      maxDailyPaceNeeded = paceNeeded;
      criticalMilestoneIndex = i;
    }

    const itemNames = ms.items.map((it) => it.name).join(' + ');
    const primaryCat = ms.items[0].category;

    const [y, m, d] = ms.dueDate.split('-');
    const formattedDate = `${d}/${m}`;

    milestoneExplanations.push({
      id: `ms_${ms.dueDate}`,
      name: itemNames,
      category: primaryCat,
      dueDate: ms.dueDate,
      formattedDate,
      daysRemaining: ms.daysRemaining,
      unpaidAmount: ms.totalAtMilestone,
      cumulativeDue: cumulativeSum,
      dailyPaceNeeded: paceNeeded,
      isCriticalBottleneck: false,
    });
  }

  // Mark the critical bottleneck milestone
  if (criticalMilestoneIndex >= 0 && milestoneExplanations[criticalMilestoneIndex]) {
    milestoneExplanations[criticalMilestoneIndex].isCriticalBottleneck = true;
  }

  // 5. Critical bottleneck diagnostics
  let criticalExpenseName = 'Nenhuma despesa pendente';
  let criticalDueDate = '';
  let criticalDaysRemaining = 0;
  let criticalAmountRemaining = 0;
  let bottleneckExplanation = 'Suas contas estão 100% em dia! Continue guardando para suas metas.';

  if (criticalMilestoneIndex >= 0 && sortedMilestones[criticalMilestoneIndex]) {
    const crit = sortedMilestones[criticalMilestoneIndex];
    criticalExpenseName = crit.items.map((it) => it.name).join(', ');
    criticalDueDate = crit.dueDate;
    criticalDaysRemaining = crit.daysRemaining;
    criticalAmountRemaining = crit.totalAtMilestone;

    const daysText = crit.daysRemaining <= 0
      ? 'vence hoje ou está atrasada'
      : crit.daysRemaining === 1
      ? 'vence amanhã'
      : `vence em ${crit.daysRemaining} dias`;

    const critCumulativeDue = milestoneExplanations[criticalMilestoneIndex]?.cumulativeDue || crit.totalAtMilestone;
    bottleneckExplanation = `O maior gargalo é ${criticalExpenseName} (${daysText}, R$ ${crit.totalAtMilestone.toFixed(2)}). Você precisa acumular R$ ${critCumulativeDue.toFixed(2)} no total para cobrir todas as obrigações até lá (ritmo de R$ ${maxDailyPaceNeeded.toFixed(2)}/dia).`;
  }

  // 6. Base Daily Targets
  const todayMinimum = Math.ceil(maxDailyPaceNeeded * 100) / 100;

  // Monthly Driver Income Target & Operational Buffer
  // Convert driver's monthly net target to a daily requirement adjusted by working days per week
  const workDaysPerWeek = Math.max(1, Math.min(7, profile.workDaysPerWeek || 6));
  const defaultWorkingDaysInMonth = Math.round((workDaysPerWeek / 7) * 30);

  let targetWorkingDays = profile.workDaysPerMonth || defaultWorkingDaysInMonth;
  let targetDaysRemaining = 0;
  let targetWorkingDaysRemaining = targetWorkingDays;

  if (profile.salaryGoalTargetDate) {
    const currTime = parseDateString(currentDateStr).getTime();
    const targetTime = parseDateString(profile.salaryGoalTargetDate).getTime();
    const diffDays = Math.round((targetTime - currTime) / (1000 * 60 * 60 * 24));
    targetDaysRemaining = diffDays;
    if (diffDays > 0) {
      targetWorkingDays = Math.max(1, Math.round(diffDays * (workDaysPerWeek / 7)));
      targetWorkingDaysRemaining = targetWorkingDays;
    } else {
      // Deadline is today or in the past
      targetWorkingDays = 1;
      targetWorkingDaysRemaining = 1;
    }
  }

  const dailyDriverNetShare = (profile.monthlyGoalNet || 4000) / targetWorkingDays;
  const dailyAnnualProvisionShare = totalAnnualProvisionsMonthly / defaultWorkingDaysInMonth;

  // Recommended Daily Target (Bottleneck obligation rate + prorated personal target share + vehicle provision)
  // Ensures driver pays bills on time AND progresses toward desired monthly salary
  const todayRecommended = Math.max(todayMinimum, Math.ceil((todayMinimum + dailyAnnualProvisionShare + (dailyDriverNetShare * 0.4)) * 100) / 100);
  
  // Ideal: All bills + full personal net target + vehicle maintenance buffer
  const todayIdeal = Math.max(todayRecommended, Math.ceil((todayMinimum + dailyAnnualProvisionShare + dailyDriverNetShare) * 100) / 100);
  
  // Extra: High-performance target for wealth building / emergency fund
  const todayExtra = Math.ceil((todayIdeal * 1.25) * 100) / 100;

  // 7. Today's recorded earnings
  const todayEarningsRecord = dailyEarnings.find((d) => d.date === currentDateStr);
  const earnedTodayGross = todayEarningsRecord ? todayEarningsRecord.totalGross : 0;
  const costsToday = todayEarningsRecord ? todayEarningsRecord.totalCosts : 0;
  const earnedTodayNet = todayEarningsRecord ? todayEarningsRecord.netProfit : 0;

  const remainingTodayToTarget = Math.max(0, todayRecommended - earnedTodayGross);
  const progressPercentageToday = todayRecommended > 0
    ? Math.min(100, Math.round((earnedTodayGross / todayRecommended) * 100))
    : 100;

  // 8. Financial Health Calculation (Score 0-100)
  let healthScore = 85;
  let healthStatus: FinancialCalculationResult['healthStatus'] = 'tranquilo';
  let healthTitle = 'Situação Tranquila';
  let healthMessage = 'Seu ritmo financeiro está saudável para cobrir todas as obrigações futuras.';

  if (rawObligations.length === 0) {
    healthScore = 100;
    healthStatus = 'tranquilo';
    healthTitle = 'Excelente! Contas Zeradas';
    healthMessage = 'Você não possui despesas pendentes no momento. Excelente hora para acelerar sua reserva!';
  } else {
    // Check overdue or same-day obligations
    const overdueCount = rawObligations.filter((o) => o.daysRemaining < 0).length;
    const dueTodayCount = rawObligations.filter((o) => o.daysRemaining === 0).length;
    const dueIn3DaysCount = rawObligations.filter((o) => o.daysRemaining > 0 && o.daysRemaining <= 3).length;

    if (overdueCount > 0) {
      healthScore = Math.max(10, 30 - overdueCount * 10);
      healthStatus = 'critico';
      healthTitle = 'Atenção Crítica: Contas em Atraso';
      healthMessage = `Você possui ${overdueCount} obrigação(ões) vencida(s). Priorize quitá-las imediatamente para evitar juros.`;
    } else if (dueTodayCount > 0 && earnedTodayGross < todayMinimum) {
      healthScore = 35;
      healthStatus = 'risco';
      healthTitle = 'Vencimento Hoje';
      healthMessage = `Você tem despesas vencendo hoje e ainda precisa faturar para cobrir o valor total.`;
    } else if (dueIn3DaysCount > 0 && expensesNext7Days > (reserveAvailable + earnedTodayGross * 3)) {
      healthScore = 55;
      healthStatus = 'atencao';
      healthTitle = 'Atenção aos Próximos 3 Dias';
      healthMessage = `Despesas próximas somam ${formatCurrencyLocal(expensesNext7Days)}. Mantenha o ritmo de faturamento diário.`;
    } else if (todayRecommended > 380 && earnedTodayGross === 0) {
      healthScore = 65;
      healthStatus = 'atencao';
      healthTitle = 'Meta Diária Elevada';
      healthMessage = `Sua meta diária está em ${formatCurrencyLocal(todayRecommended)}. Inicie seus turnos cedo para atingir o objetivo com folga.`;
    } else {
      healthScore = 90;
      healthStatus = 'tranquilo';
      healthTitle = 'Fluxo de Caixa Sob Controle';
      healthMessage = `Você está no caminho certo para pagar todas as faturas e despesas com tranquilidade.`;
    }
  }

  return {
    todayRecommended,
    todayMinimum,
    todayIdeal,
    todayExtra,
    criticalExpenseName,
    criticalDueDate,
    criticalDaysRemaining,
    criticalAmountRemaining,
    bottleneckExplanation,
    milestones: milestoneExplanations,
    expensesNext7Days,
    expensesNext30Days,
    totalMonthlyExpensesDue,
    totalAnnualProvisionsMonthly,
    totalReserveAvailable: reserveAvailable,
    earnedTodayGross,
    costsToday,
    earnedTodayNet,
    remainingTodayToTarget,
    progressPercentageToday,
    healthStatus,
    healthScore,
    healthTitle,
    healthMessage,
    salaryGoalTargetDate: profile.salaryGoalTargetDate,
    salaryGoalDaysRemaining: targetDaysRemaining,
    salaryGoalWorkingDaysRemaining: targetWorkingDaysRemaining,
  };
}

function formatCurrencyLocal(val: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(val);
}
