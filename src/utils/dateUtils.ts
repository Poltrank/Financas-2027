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
