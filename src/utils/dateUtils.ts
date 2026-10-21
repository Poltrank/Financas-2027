import { ExpenseStatus } from '../types';

/**
 * Date and currency utility functions for CPMA
 */

export function getTodayString(): string {
  const d = new Date();
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function parseDateString(dateStr: string): Date {
  const [year, month, day] = dateStr.split('-').map(Number);
  return new Date(year, month - 1, day, 12, 0, 0);
}

export function formatDateBR(dateStr: string): string {
  if (!dateStr) return '';
  const [year, month, day] = dateStr.split('-');
  return `${day}/${month}/${year}`;
}

export function formatShortDateBR(dateStr: string): string {
  if (!dateStr) return '';
  const [year, month, day] = dateStr.split('-');
  const months = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];
  const mIndex = parseInt(month, 10) - 1;
  return `${day} ${months[mIndex] || month}`;
}

export function formatFullDateBR(dateStr: string): string {
  if (!dateStr) return '';
  const [year, month, day] = dateStr.split('-');
  const months = [
    'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
    'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
  ];
  const mIndex = parseInt(month, 10) - 1;
  return `${parseInt(day, 10)} de ${months[mIndex] || month} de ${year}`;
}

export function formatCurrency(value: number): string {
  if (isNaN(value) || value === null || value === undefined) return 'R$ 0,00';
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
}

export function getDaysInMonth(year: number, monthZeroIndexed: number): number {
  return new Date(year, monthZeroIndexed + 1, 0).getDate();
}

/**
 * Calculates the exact upcoming due date for an expense.
 * Handles clamp for days > daysInMonth (e.g. 31st in Feb becomes 28th/29th).
 */
export function getNextDueDate(
  dueDay: number,
  frequency: 'mensal' | 'anual' | 'unica',
  dueMonth?: number, // 1-12
  dueYear?: number,
  currentDateStr: string = getTodayString()
): { dateStr: string; daysRemaining: number } {
  const [currY, currM, currD] = currentDateStr.split('-').map(Number);
  const currDateObj = new Date(currY, currM - 1, currD, 12, 0, 0);

  const parsedDueDay = Number(dueDay) || 1;
  const parsedDueMonth = Number(dueMonth) || currM;
  const parsedDueYear = Number(dueYear) || currY;

  let targetYear = currY;
  let targetMonth = currM; // 1-12

  if (frequency === 'unica') {
    targetYear = parsedDueYear;
    targetMonth = parsedDueMonth;
    const maxDays = getDaysInMonth(targetYear, targetMonth - 1);
    const clampedDay = Math.min(Math.max(1, parsedDueDay), maxDays);
    const targetDateObj = new Date(targetYear, targetMonth - 1, clampedDay, 12, 0, 0);
    const diffTime = targetDateObj.getTime() - currDateObj.getTime();
    const daysRemaining = Math.round(diffTime / (1000 * 60 * 60 * 24));
    
    const dStr = `${targetYear}-${String(targetMonth).padStart(2, '0')}-${String(clampedDay).padStart(2, '0')}`;
    return { dateStr: dStr, daysRemaining };
  }

  if (frequency === 'anual') {
    targetMonth = parsedDueMonth;
    // Check if this year's date has passed
    const maxDaysThisYear = getDaysInMonth(currY, targetMonth - 1);
    const clampedDayThisYear = Math.min(Math.max(1, parsedDueDay), maxDaysThisYear);
    const thisYearDateObj = new Date(currY, targetMonth - 1, clampedDayThisYear, 12, 0, 0);

    if (thisYearDateObj.getTime() >= currDateObj.getTime()) {
      targetYear = currY;
    } else {
      targetYear = currY + 1;
    }

    const maxDays = getDaysInMonth(targetYear, targetMonth - 1);
    const clampedDay = Math.min(Math.max(1, parsedDueDay), maxDays);
    const targetDateObj = new Date(targetYear, targetMonth - 1, clampedDay, 12, 0, 0);
    const diffTime = targetDateObj.getTime() - currDateObj.getTime();
    const daysRemaining = Math.round(diffTime / (1000 * 60 * 60 * 24));
    
    const dStr = `${targetYear}-${String(targetMonth).padStart(2, '0')}-${String(clampedDay).padStart(2, '0')}`;
    return { dateStr: dStr, daysRemaining };
  }

  // Monthly ('mensal')
  const maxDaysThisMonth = getDaysInMonth(currY, currM - 1);
  const clampedDayThisMonth = Math.min(Math.max(1, parsedDueDay), maxDaysThisMonth);
  const thisMonthDateObj = new Date(currY, currM - 1, clampedDayThisMonth, 12, 0, 0);

  if (thisMonthDateObj.getTime() >= currDateObj.getTime()) {
    targetYear = currY;
    targetMonth = currM;
  } else {
    // Moves to next month
    if (currM === 12) {
      targetYear = currY + 1;
      targetMonth = 1;
    } else {
      targetYear = currY;
      targetMonth = currM + 1;
    }
  }

  const maxDays = getDaysInMonth(targetYear, targetMonth - 1);
  const clampedDay = Math.min(Math.max(1, parsedDueDay), maxDays);
  const targetDateObj = new Date(targetYear, targetMonth - 1, clampedDay, 12, 0, 0);
  const diffTime = targetDateObj.getTime() - currDateObj.getTime();
  const daysRemaining = Math.round(diffTime / (1000 * 60 * 60 * 24));

  const dStr = `${targetYear}-${String(targetMonth).padStart(2, '0')}-${String(clampedDay).padStart(2, '0')}`;
  return { dateStr: dStr, daysRemaining };
}

export function formatRelativeDays(days: number): { text: string; badgeColor: string } {
  if (days < 0) {
    const abs = Math.abs(days);
    return {
      text: abs === 1 ? 'Atrasado há 1 dia' : `Atrasado há ${abs} dias`,
      badgeColor: 'bg-rose-500/20 text-rose-300 border-rose-500/30',
    };
  }
  if (days === 0) {
    return {
      text: 'Vence HOJE',
      badgeColor: 'bg-rose-500/20 text-rose-300 border-rose-500/30 animate-pulse',
    };
  }
  if (days === 1) {
    return {
      text: 'Vence AMANHÃ',
      badgeColor: 'bg-amber-500/20 text-amber-300 border-amber-500/30',
    };
  }
  if (days <= 3) {
    return {
      text: `Faltam ${days} dias`,
      badgeColor: 'bg-amber-500/15 text-amber-300 border-amber-500/25',
    };
  }
  if (days <= 7) {
    return {
      text: `Faltam ${days} dias`,
      badgeColor: 'bg-cyan-500/15 text-cyan-300 border-cyan-500/25',
    };
  }
  return {
    text: `Faltam ${days} dias`,
    badgeColor: 'bg-slate-800/80 text-slate-300 border-slate-700/60',
  };
}

/**
 * Determines the payment status and paid amount of an obligation for a given cycle (YYYY-MM).
 * Distinguishes between monthly recurring bills, annual bills, and one-time bills.
 */
export function getObligationCycleStatus(
  item: {
    paidAmount?: number;
    status?: ExpenseStatus;
    lastPaidDate?: string;
    paidCycles?: Record<string, { paidAmount: number; status: ExpenseStatus; lastPaidDate?: string }>;
    frequency?: 'mensal' | 'anual' | 'unica';
    dueMonth?: number;
    dueYear?: number;
  },
  cycleYearMonth: string, // 'YYYY-MM'
  totalAmount: number
): {
  paidAmount: number;
  remainingAmount: number;
  isPaid: boolean;
  status: ExpenseStatus;
  lastPaidDate?: string;
} {
  // 1. Direct match in paidCycles map
  if (item.paidCycles && item.paidCycles[cycleYearMonth]) {
    const cycle = item.paidCycles[cycleYearMonth];
    const paid = cycle.paidAmount || 0;
    const isPaid = cycle.status === 'paga' || paid >= totalAmount;
    return {
      paidAmount: isPaid ? totalAmount : paid,
      remainingAmount: isPaid ? 0 : Math.max(0, totalAmount - paid),
      isPaid,
      status: isPaid ? 'paga' : paid > 0 ? 'parcial' : 'pendente',
      lastPaidDate: cycle.lastPaidDate,
    };
  }

  // 2. Fallback to legacy single status & lastPaidDate
  const itemPaidMonth = item.lastPaidDate ? item.lastPaidDate.slice(0, 7) : null;
  const frequency = item.frequency || 'mensal'; // Credit cards are always monthly cycles

  if (frequency === 'mensal') {
    // For monthly items, if lastPaidDate matches this specific cycle, it was paid for this cycle
    if (itemPaidMonth === cycleYearMonth) {
      const paid = item.paidAmount !== undefined ? item.paidAmount : (item.status === 'paga' ? totalAmount : 0);
      const isPaid = item.status === 'paga' || paid >= totalAmount;
      return {
        paidAmount: isPaid ? totalAmount : paid,
        remainingAmount: isPaid ? 0 : Math.max(0, totalAmount - paid),
        isPaid,
        status: isPaid ? 'paga' : paid > 0 ? 'parcial' : 'pendente',
        lastPaidDate: item.lastPaidDate,
      };
    }
    // For another month (e.g. looking at next month when current month was paid), it is PENDING
    return {
      paidAmount: 0,
      remainingAmount: totalAmount,
      isPaid: false,
      status: 'pendente',
      lastPaidDate: undefined,
    };
  }

  if (frequency === 'anual') {
    const itemPaidYear = item.lastPaidDate ? item.lastPaidDate.slice(0, 4) : null;
    const targetYear = cycleYearMonth.slice(0, 4);
    if (itemPaidYear === targetYear) {
      const paid = item.paidAmount !== undefined ? item.paidAmount : (item.status === 'paga' ? totalAmount : 0);
      const isPaid = item.status === 'paga' || paid >= totalAmount;
      return {
        paidAmount: isPaid ? totalAmount : paid,
        remainingAmount: isPaid ? 0 : Math.max(0, totalAmount - paid),
        isPaid,
        status: isPaid ? 'paga' : paid > 0 ? 'parcial' : 'pendente',
        lastPaidDate: item.lastPaidDate,
      };
    }
    return {
      paidAmount: 0,
      remainingAmount: totalAmount,
      isPaid: false,
      status: 'pendente',
      lastPaidDate: undefined,
    };
  }

  // frequency === 'unica'
  // One-time expenses have only one instance. If paid, it remains paid.
  const paid = item.paidAmount !== undefined ? item.paidAmount : (item.status === 'paga' ? totalAmount : 0);
  const isPaid = item.status === 'paga' || paid >= totalAmount;
  return {
    paidAmount: isPaid ? totalAmount : paid,
    remainingAmount: isPaid ? 0 : Math.max(0, totalAmount - paid),
    isPaid,
    status: isPaid ? 'paga' : paid > 0 ? 'parcial' : 'pendente',
    lastPaidDate: item.lastPaidDate,
  };
}

/**
 * Calculates calendar days remaining from fromDateStr to targetDateStr.
 * Minimum returned value can be 0 (if same day) or negative (if target date has passed).
 */
export function getDaysUntilDate(targetDateStr: string, fromDateStr: string = getTodayString()): number {
  if (!targetDateStr) return 0;
  const fromTime = parseDateString(fromDateStr).getTime();
  const targetTime = parseDateString(targetDateStr).getTime();
  return Math.round((targetTime - fromTime) / (1000 * 60 * 60 * 24));
}

/**
 * Returns a smart default target date for salary goal:
 * - If current day is <= 20, defaults to the end of the current month.
 * - If current day is > 20 (entered late in the month!), defaults to the end of the next month (or 30 days ahead),
 *   giving the user a realistic timeline as requested.
 */
export function getDefaultGoalTargetDate(fromDateStr: string = getTodayString()): string {
  const [currY, currM, currD] = fromDateStr.split('-').map(Number);
  
  if (currD <= 20) {
    // End of current month
    const lastDayCurrentMonth = getDaysInMonth(currY, currM - 1);
    return `${currY}-${String(currM).padStart(2, '0')}-${String(lastDayCurrentMonth).padStart(2, '0')}`;
  } else {
    // End of next month
    const nextMonthYear = currM === 12 ? currY + 1 : currY;
    const nextMonthNum = currM === 12 ? 1 : currM + 1;
    const lastDayNextMonth = getDaysInMonth(nextMonthYear, nextMonthNum - 1);
    return `${nextMonthYear}-${String(nextMonthNum).padStart(2, '0')}-${String(lastDayNextMonth).padStart(2, '0')}`;
  }
}

/**
 * Calculates the estimated working days remaining within a given span of days.
 */
export function calculateWorkDaysRemaining(daysRemaining: number, workDaysPerWeek: number = 6): number {
  const validDays = Math.max(1, daysRemaining);
  const ratio = Math.min(7, Math.max(1, workDaysPerWeek)) / 7;
  return Math.max(1, Math.round(validDays * ratio));
}


