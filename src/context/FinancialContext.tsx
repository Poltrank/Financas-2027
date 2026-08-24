import React, { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { AuthUser, CreditCard, DailyEarning, Expense, FinancialCalculationResult, UserProfile } from '../types';
import { initialCreditCards, initialExpenses, initialProfile, generateInitialEarnings } from '../utils/defaultData';
import { calculateFinancialEngine } from '../utils/financialEngine';
import { getNextDueDate, getTodayString, getObligationCycleStatus } from '../utils/dateUtils';
import confetti from 'canvas-confetti';
import { db, ensureFirebaseAuth } from '../lib/firebase';
import { doc, getDoc, setDoc, onSnapshot } from 'firebase/firestore';

interface FinancialContextType {
  // Auth state
  authUser: AuthUser | null;
  isLoggedIn: boolean;
  login: (phone: string, password?: string, rememberMe?: boolean) => void;
  logout: () => void;

  // Cloud Sync state
  isCloudSyncing: boolean;
  isCloudConnected: boolean;
  lastCloudSyncTime: string | null;

  profile: UserProfile;
  updateProfile: (updated: Partial<UserProfile>) => void;
  
  expenses: Expense[];
  addExpense: (expense: Omit<Expense, 'id' | 'createdAt'>) => void;
  updateExpense: (id: string, expense: Partial<Expense>) => void;
  deleteExpense: (id: string) => void;
  recordExpensePayment: (id: string, amount: number, isFull: boolean, targetCycle?: string, paymentDate?: string) => void;
  
  creditCards: CreditCard[];
  addCreditCard: (card: Omit<CreditCard, 'id'>) => void;
  updateCreditCard: (id: string, card: Partial<CreditCard>) => void;
  deleteCreditCard: (id: string) => void;
  recordCardPayment: (id: string, amount: number, isFull: boolean, targetCycle?: string, paymentDate?: string) => void;
  
  dailyEarnings: DailyEarning[];
  addOrUpdateDailyEarning: (earning: Omit<DailyEarning, 'id' | 'userId'> & { id?: string }) => void;
  deleteDailyEarning: (id: string) => void;
  
  calculation: FinancialCalculationResult;
  simulatedDate: string;
  setSimulatedDate: (date: string) => void;
  
  // Navigation & Modals
  activeTab: 'dashboard' | 'goals' | 'cards' | 'expenses' | 'calendar' | 'history' | 'profile';
  setActiveTab: (tab: 'dashboard' | 'goals' | 'cards' | 'expenses' | 'calendar' | 'history' | 'profile') => void;
  
  isCalculationModalOpen: boolean;
  setIsCalculationModalOpen: (open: boolean) => void;
  
  isSalaryGoalModalOpen: boolean;
  setIsSalaryGoalModalOpen: (open: boolean) => void;

  isVehicleModalOpen: boolean;
  setIsVehicleModalOpen: (open: boolean) => void;

  isAddEarningModalOpen: boolean;
  setIsAddEarningModalOpen: (open: boolean) => void;
  
  isAddExpenseModalOpen: boolean;
  setIsAddExpenseModalOpen: (open: boolean) => void;
  expenseModalInitialDate: string | null;
  setExpenseModalInitialDate: (date: string | null) => void;
  openAddExpenseModalWithDate: (dateStr?: string) => void;
  openEditExpenseModal: (exp: Expense) => void;
  openEditCardModal: (card: CreditCard) => void;
  editingExpense: Expense | null;
  setEditingExpense: (exp: Expense | null) => void;
  
  isAddCardModalOpen: boolean;
  setIsAddCardModalOpen: (open: boolean) => void;
  editingCard: CreditCard | null;
  setEditingCard: (card: CreditCard | null) => void;
  
  partialPaymentTarget: { 
    type: 'expense' | 'card'; 
    item: Expense | CreditCard; 
    targetCycle?: string; 
    targetDate?: string; 
  } | null;
  setPartialPaymentTarget: (
    target: { 
      type: 'expense' | 'card'; 
      item: Expense | CreditCard; 
      targetCycle?: string; 
      targetDate?: string; 
    } | null
  ) => void;

  saveVehicleAndSyncExpenses: (vehicleData: Partial<UserProfile>, syncExpenses?: boolean) => void;
  deleteDailyEarningsByDate: (dateStr: string) => number;
  deleteDailyEarningsByMonth: (yearMonthStr: string) => number;
  deleteAllDailyEarnings: () => number;
  clearAllUserData: () => void;
  resetToDefaultData: () => void;
  exportDataJson: () => string;
  importDataJson: (jsonStr: string) => boolean;
}

const FinancialContext = createContext<FinancialContextType | undefined>(undefined);

const STORAGE_KEYS = {
  AUTH: 'cpma_auth_v1',
  PROFILE: 'cpma_profile_v1',
  EXPENSES: 'cpma_expenses_v1',
  CARDS: 'cpma_cards_v1',
  EARNINGS: 'cpma_earnings_v1',
};

const getSanitizedUserDocId = (phone?: string): string => {
  if (!phone) return 'driver_default';
  const clean = phone.replace(/\D/g, '');
  return clean ? `user_${clean}` : 'driver_default';
};

// Helper to recursively strip `undefined` values and ensure Firestore safe serialization
export function cleanForFirestore<T>(data: T): T {
  if (data === null || data === undefined) {
    return data;
  }
  if (Array.isArray(data)) {
    return data.map((item) => cleanForFirestore(item)) as unknown as T;
  }
  if (typeof data === 'object') {
    const cleaned: Record<string, any> = {};
    for (const [key, value] of Object.entries(data)) {
      if (value !== undefined) {
        cleaned[key] = cleanForFirestore(value);
      }
    }
    return cleaned as T;
  }
  return data;
}

export const FinancialProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Authentication State (phone login, any password)
  const [authUser, setAuthUser] = useState<AuthUser | null>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEYS.AUTH);
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  });

  const [profile, setProfile] = useState<UserProfile>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEYS.PROFILE);
      return stored ? JSON.parse(stored) : initialProfile;
    } catch {
      return initialProfile;
    }
  });

  const [expenses, setExpenses] = useState<Expense[]>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEYS.EXPENSES);
      return stored ? JSON.parse(stored) : initialExpenses;
    } catch {
      return initialExpenses;
    }
  });

  const [creditCards, setCreditCards] = useState<CreditCard[]>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEYS.CARDS);
      return stored ? JSON.parse(stored) : initialCreditCards;
    } catch {
      return initialCreditCards;
    }
  });

  const [dailyEarnings, setDailyEarnings] = useState<DailyEarning[]>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEYS.EARNINGS);
      return stored ? JSON.parse(stored) : generateInitialEarnings();
    } catch {
      return generateInitialEarnings();
    }
  });

  // Cloud Sync state
  const [isCloudSyncing, setIsCloudSyncing] = useState<boolean>(false);
  const [isCloudConnected, setIsCloudConnected] = useState<boolean>(false);
  const [lastCloudSyncTime, setLastCloudSyncTime] = useState<string | null>(null);
  const isInitialLoadDoneRef = useRef(false);
  const isWritingToCloudRef = useRef(false);

  const [simulatedDate, setSimulatedDate] = useState<string>(getTodayString());
  const [activeTab, setActiveTab] = useState<'dashboard' | 'goals' | 'cards' | 'expenses' | 'calendar' | 'history' | 'profile'>('dashboard');
  
  // Modals
  const [isCalculationModalOpen, setIsCalculationModalOpen] = useState(false);
  const [isSalaryGoalModalOpen, setIsSalaryGoalModalOpen] = useState(false);
  const [isVehicleModalOpen, setIsVehicleModalOpen] = useState(false);
  const [isAddEarningModalOpen, setIsAddEarningModalOpen] = useState(false);
  const [isAddExpenseModalOpen, setIsAddExpenseModalOpen] = useState(false);
  const [expenseModalInitialDate, setExpenseModalInitialDate] = useState<string | null>(null);
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null);
  const [isAddCardModalOpen, setIsAddCardModalOpen] = useState(false);
  const [editingCard, setEditingCard] = useState<CreditCard | null>(null);
  const [partialPaymentTarget, setPartialPaymentTarget] = useState<{ 
    type: 'expense' | 'card'; 
    item: Expense | CreditCard; 
    targetCycle?: string; 
    targetDate?: string; 
  } | null>(null);

  const openAddExpenseModalWithDate = (dateStr?: string) => {
    setEditingExpense(null);
    setExpenseModalInitialDate(dateStr || simulatedDate || getTodayString());
    setIsAddExpenseModalOpen(true);
  };

  const openEditExpenseModal = (exp: Expense) => {
    setEditingExpense(exp);
    setExpenseModalInitialDate(null);
    setIsAddExpenseModalOpen(true);
  };

  const openEditCardModal = (card: CreditCard) => {
    setEditingCard(card);
    setIsAddCardModalOpen(true);
  };

  // Authentication persistence and methods
  const isLoggedIn = Boolean(authUser?.isLoggedIn);

  // Firebase Firestore initial loader & real-time sync
  useEffect(() => {
    if (!isLoggedIn || !authUser?.phone) {
      setIsCloudConnected(false);
      return;
    }

    const userDocId = getSanitizedUserDocId(authUser.phone);
    let unsubscribeSnapshot: (() => void) | undefined;

    const initFirebaseData = async () => {
      try {
        setIsCloudSyncing(true);
        await ensureFirebaseAuth();
        setIsCloudConnected(true);

        const docRef = doc(db, 'users', userDocId);
        const docSnap = await getDoc(docRef);

        if (docSnap.exists()) {
          const cloudData = docSnap.data();
          if (cloudData.profile) {
            setProfile(cloudData.profile);
            localStorage.setItem(STORAGE_KEYS.PROFILE, JSON.stringify(cloudData.profile));
          }
          if (cloudData.expenses && Array.isArray(cloudData.expenses)) {
            setExpenses(cloudData.expenses);
            localStorage.setItem(STORAGE_KEYS.EXPENSES, JSON.stringify(cloudData.expenses));
          } else {
            setExpenses([]);
            localStorage.setItem(STORAGE_KEYS.EXPENSES, JSON.stringify([]));
          }
          if (cloudData.creditCards && Array.isArray(cloudData.creditCards)) {
            setCreditCards(cloudData.creditCards);
            localStorage.setItem(STORAGE_KEYS.CARDS, JSON.stringify(cloudData.creditCards));
          } else {
            setCreditCards([]);
            localStorage.setItem(STORAGE_KEYS.CARDS, JSON.stringify([]));
          }
          if (cloudData.dailyEarnings && Array.isArray(cloudData.dailyEarnings)) {
            setDailyEarnings(cloudData.dailyEarnings);
            localStorage.setItem(STORAGE_KEYS.EARNINGS, JSON.stringify(cloudData.dailyEarnings));
          } else {
            setDailyEarnings([]);
            localStorage.setItem(STORAGE_KEYS.EARNINGS, JSON.stringify([]));
          }
          setLastCloudSyncTime(new Date().toLocaleTimeString('pt-BR'));
        } else {
          // New cloud user: initialize completely clean and zeroed out data
          const newProfile: UserProfile = {
            ...initialProfile,
            id: userDocId,
            phone: authUser.phone,
            name: profile.name && profile.name !== 'Motorista' ? profile.name : 'Motorista',
            nickname: profile.nickname || '',
          };
          const emptyExpenses: Expense[] = [];
          const emptyCards: CreditCard[] = [];
          const emptyEarnings: DailyEarning[] = [];

          setProfile(newProfile);
          setExpenses(emptyExpenses);
          setCreditCards(emptyCards);
          setDailyEarnings(emptyEarnings);

          localStorage.setItem(STORAGE_KEYS.PROFILE, JSON.stringify(newProfile));
          localStorage.setItem(STORAGE_KEYS.EXPENSES, JSON.stringify(emptyExpenses));
          localStorage.setItem(STORAGE_KEYS.CARDS, JSON.stringify(emptyCards));
          localStorage.setItem(STORAGE_KEYS.EARNINGS, JSON.stringify(emptyEarnings));

          const initialPayload = cleanForFirestore({
            userId: userDocId,
            phone: authUser.phone,
            profile: newProfile,
            expenses: emptyExpenses,
            creditCards: emptyCards,
            dailyEarnings: emptyEarnings,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          });
          await setDoc(docRef, initialPayload);
          setLastCloudSyncTime(new Date().toLocaleTimeString('pt-BR'));
        }

        isInitialLoadDoneRef.current = true;
        setIsCloudSyncing(false);

        // Subscribe to real-time changes
        unsubscribeSnapshot = onSnapshot(docRef, (snapshot) => {
          if (snapshot.metadata.hasPendingWrites) {
            return; // Ignore local speculative writes
          }
          if (isWritingToCloudRef.current) return;
          if (snapshot.exists()) {
            const data = snapshot.data();
            if (data.profile) {
              setProfile(data.profile);
              localStorage.setItem(STORAGE_KEYS.PROFILE, JSON.stringify(data.profile));
            }
            if (data.expenses && Array.isArray(data.expenses)) {
              setExpenses(data.expenses);
              localStorage.setItem(STORAGE_KEYS.EXPENSES, JSON.stringify(data.expenses));
            }
            if (data.creditCards && Array.isArray(data.creditCards)) {
              setCreditCards(data.creditCards);
              localStorage.setItem(STORAGE_KEYS.CARDS, JSON.stringify(data.creditCards));
            }
            if (data.dailyEarnings && Array.isArray(data.dailyEarnings)) {
              setDailyEarnings(data.dailyEarnings);
              localStorage.setItem(STORAGE_KEYS.EARNINGS, JSON.stringify(data.dailyEarnings));
            }
            setLastCloudSyncTime(new Date().toLocaleTimeString('pt-BR'));
          }
        });
      } catch (err) {
        console.warn('Firestore sync note:', err);
        setIsCloudSyncing(false);
      }
    };

    initFirebaseData();

    return () => {
      if (unsubscribeSnapshot) unsubscribeSnapshot();
    };
  }, [isLoggedIn, authUser?.phone]);

  // Debounced auto-save to Firebase Firestore whenever state changes
  useEffect(() => {
    if (!isLoggedIn || !authUser?.phone || !isInitialLoadDoneRef.current) return;

    const userDocId = getSanitizedUserDocId(authUser.phone);
    const timer = setTimeout(async () => {
      try {
        isWritingToCloudRef.current = true;
        setIsCloudSyncing(true);
        const docRef = doc(db, 'users', userDocId);
        const payload = cleanForFirestore({
          userId: userDocId,
          phone: authUser.phone,
          profile,
          expenses,
          creditCards,
          dailyEarnings,
          updatedAt: new Date().toISOString(),
        });
        await setDoc(docRef, payload, { merge: true });
        setLastCloudSyncTime(new Date().toLocaleTimeString('pt-BR'));
        setIsCloudConnected(true);
      } catch (err) {
        console.warn('Error saving to Firebase:', err);
      } finally {
        setIsCloudSyncing(false);
        setTimeout(() => {
          isWritingToCloudRef.current = false;
        }, 300);
      }
    }, 800);

    return () => clearTimeout(timer);
  }, [profile, expenses, creditCards, dailyEarnings, isLoggedIn, authUser?.phone]);

  const login = (phone: string, password?: string, rememberMe: boolean = true, driverName?: string, driverNickname?: string) => {
    const user: AuthUser = {
      phone: phone.trim(),
      isLoggedIn: true,
      loginTimestamp: new Date().toISOString(),
      rememberMe,
    };
    isInitialLoadDoneRef.current = false;
    setAuthUser(user);
    if (rememberMe) {
      localStorage.setItem(STORAGE_KEYS.AUTH, JSON.stringify(user));
    } else {
      sessionStorage.setItem(STORAGE_KEYS.AUTH, JSON.stringify(user));
    }

    // Also update driver profile phone and name if provided
    setProfile((prev) => ({
      ...prev,
      phone: phone.trim(),
      name: driverName?.trim() ? driverName.trim() : prev.name,
      nickname: driverNickname?.trim() ? driverNickname.trim() : (driverName?.trim() ? driverName.trim() : prev.nickname),
    }));
  };

  const logout = () => {
    setAuthUser(null);
    isInitialLoadDoneRef.current = false;
    localStorage.removeItem(STORAGE_KEYS.AUTH);
    sessionStorage.removeItem(STORAGE_KEYS.AUTH);
    localStorage.removeItem(STORAGE_KEYS.EXPENSES);
    localStorage.removeItem(STORAGE_KEYS.CARDS);
    localStorage.removeItem(STORAGE_KEYS.EARNINGS);
    localStorage.removeItem(STORAGE_KEYS.PROFILE);
    setExpenses([]);
    setCreditCards([]);
    setDailyEarnings([]);
    setProfile(initialProfile);
  };

  // Helper to save vehicle settings and optionally sync fixed expenses automatically
  const saveVehicleAndSyncExpenses = (vehicleData: Partial<UserProfile>, syncExpenses: boolean = true) => {
    updateProfile(vehicleData);

    if (!syncExpenses) return;

    setExpenses((prevExpenses) => {
      let updated = [...prevExpenses];

      const upsertExpense = (category: Expense['category'], name: string, amount: number | undefined, dueDay: number = 10, isProvision: boolean = false) => {
        if (!amount || amount <= 0) return;
        const existingIndex = updated.findIndex((e) => e.category === category);
        if (existingIndex >= 0) {
          updated[existingIndex] = {
            ...updated[existingIndex],
            name,
            amount,
            frequency: 'mensal',
            isProvision,
          };
        } else {
          updated.push({
            id: `exp_auto_${category}_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
            userId: profile.id || 'user_default',
            name,
            category,
            amount,
            frequency: 'mensal',
            dueDay,
            paidAmount: 0,
            status: 'pendente',
            isProvision,
            notes: 'Gerado automaticamente pelo cadastro do veículo',
          });
        }
      };

      // 1. Seguro
      if (vehicleData.insuranceMonthly && vehicleData.insuranceMonthly > 0) {
        upsertExpense('seguro', 'Seguro Auto Mensal', vehicleData.insuranceMonthly, 15);
      }

      // 2. Aluguel ou Financiamento
      if (vehicleData.vehicleMonthlyPayment && vehicleData.vehicleMonthlyPayment > 0) {
        const cat = vehicleData.ownership === 'alugado' ? 'aluguel' : 'financiamento';
        const name = vehicleData.ownership === 'alugado' ? 'Aluguel do Carro (Locadora)' : 'Financiamento do Veículo';
        upsertExpense(cat, name, vehicleData.vehicleMonthlyPayment, 10);
      }

      // 3. Internet / Celular
      if (vehicleData.internetMonthly && vehicleData.internetMonthly > 0) {
        upsertExpense('internet', 'Internet & Plano de Celular', vehicleData.internetMonthly, 20);
      }

      // 4. Custos à vista (Carro próprio/quitado)
      if (vehicleData.ownership === 'proprio_a_vista') {
        if (vehicleData.maintenanceEstimated && vehicleData.maintenanceEstimated > 0) {
          upsertExpense('manutencao', 'Provisão Revisão do Carro', vehicleData.maintenanceEstimated, 25, true);
        }
        if (vehicleData.tiresEstimated && vehicleData.tiresEstimated > 0) {
          upsertExpense('pneus', 'Provisão Pneus', vehicleData.tiresEstimated, 28, true);
        }
        if (vehicleData.engineType !== 'eletrico' && vehicleData.oilChangeEstimated && vehicleData.oilChangeEstimated > 0) {
          upsertExpense('oleo', 'Provisão Troca de Óleo', vehicleData.oilChangeEstimated, 5, true);
        }
      }

      return updated;
    });
  };

  // Persistence effects
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.PROFILE, JSON.stringify(profile));
  }, [profile]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.EXPENSES, JSON.stringify(expenses));
  }, [expenses]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.CARDS, JSON.stringify(creditCards));
  }, [creditCards]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.EARNINGS, JSON.stringify(dailyEarnings));
  }, [dailyEarnings]);

  // Profile functions
  const updateProfile = (updated: Partial<UserProfile>) => {
    setProfile((prev) => ({ ...prev, ...updated }));
  };

  // Expenses CRUD
  const addExpense = (newExp: Omit<Expense, 'id' | 'createdAt'>) => {
    const expense: Expense = {
      ...newExp,
      id: `exp_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      createdAt: new Date().toISOString(),
    };
    setExpenses((prev) => [expense, ...prev]);
  };

  const updateExpense = (id: string, updated: Partial<Expense>) => {
    setExpenses((prev) => prev.map((exp) => (exp.id === id ? { ...exp, ...updated } : exp)));
  };

  const deleteExpense = (id: string) => {
    setExpenses((prev) => prev.filter((exp) => exp.id !== id));
  };

  const recordExpensePayment = (id: string, amount: number, isFull: boolean, targetCycle?: string, paymentDate?: string) => {
    const actualDate = paymentDate || simulatedDate || getTodayString();
    const cycleKey = targetCycle || actualDate.slice(0, 7);

    setExpenses((prev) =>
      prev.map((exp) => {
        if (exp.id !== id) return exp;
        const currentCycleStatus = getObligationCycleStatus(exp, cycleKey, exp.amount);
        const newPaidAmount = isFull ? exp.amount : Math.min(exp.amount, currentCycleStatus.paidAmount + amount);
        const isPaid = newPaidAmount >= exp.amount;

        // If monthly/cycle and fully paid, celebrate
        if (isPaid) {
          try {
            confetti({ particleCount: 60, spread: 60, origin: { y: 0.7 } });
          } catch {
            // Ignore if in headless
          }
        }

        const newPaidCycles = {
          ...(exp.paidCycles || {}),
          [cycleKey]: {
            paidAmount: newPaidAmount,
            status: (isPaid ? 'paga' : newPaidAmount > 0 ? 'parcial' : 'pendente') as Expense['status'],
            lastPaidDate: actualDate,
          },
        };

        const currentActiveCycle = (simulatedDate || getTodayString()).slice(0, 7);
        const isCurrentCycle = cycleKey === currentActiveCycle;

        return {
          ...exp,
          paidAmount: isCurrentCycle ? newPaidAmount : (exp.paidAmount || 0),
          status: isCurrentCycle ? (isPaid ? 'paga' : newPaidAmount > 0 ? 'parcial' : 'pendente') : exp.status,
          lastPaidDate: actualDate,
          paidCycles: newPaidCycles,
        };
      })
    );
  };

  // Credit Cards CRUD
  const addCreditCard = (newCard: Omit<CreditCard, 'id'>) => {
    const card: CreditCard = {
      ...newCard,
      id: `card_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
    };
    setCreditCards((prev) => [...prev, card]);
  };

  const updateCreditCard = (id: string, updated: Partial<CreditCard>) => {
    setCreditCards((prev) => prev.map((c) => (c.id === id ? { ...c, ...updated } : c)));
  };

  const deleteCreditCard = (id: string) => {
    setCreditCards((prev) => prev.filter((c) => c.id !== id));
  };

  const recordCardPayment = (id: string, amount: number, isFull: boolean, targetCycle?: string, paymentDate?: string) => {
    const actualDate = paymentDate || simulatedDate || getTodayString();
    const cycleKey = targetCycle || actualDate.slice(0, 7);

    setCreditCards((prev) =>
      prev.map((c) => {
        if (c.id !== id) return c;
        const currentCycleStatus = getObligationCycleStatus(c, cycleKey, c.currentInvoice);
        const newPaid = isFull ? c.currentInvoice : Math.min(c.currentInvoice, currentCycleStatus.paidAmount + amount);
        const isPaid = newPaid >= c.currentInvoice;

        if (isPaid) {
          try {
            confetti({ particleCount: 70, spread: 70, origin: { y: 0.7 } });
          } catch {
            // Ignore
          }
        }

        const newPaidCycles = {
          ...(c.paidCycles || {}),
          [cycleKey]: {
            paidAmount: newPaid,
            status: (isPaid ? 'paga' : newPaid > 0 ? 'parcial' : 'pendente') as CreditCard['status'],
            lastPaidDate: actualDate,
          },
        };

        const currentActiveCycle = (simulatedDate || getTodayString()).slice(0, 7);
        const isCurrentCycle = cycleKey === currentActiveCycle;

        return {
          ...c,
          paidAmount: isCurrentCycle ? newPaid : (c.paidAmount || 0),
          status: isCurrentCycle ? (isPaid ? 'paga' : newPaid > 0 ? 'parcial' : 'pendente') : c.status,
          lastPaidDate: actualDate,
          paidCycles: newPaidCycles,
        };
      })
    );
  };

  // Daily Earnings CRUD
  const addOrUpdateDailyEarning = (earningData: Omit<DailyEarning, 'id' | 'userId'> & { id?: string }) => {
    const totalGross = (earningData.uber || 0) + (earningData.novenove || 0) + (earningData.ifood || 0) + (earningData.indrive || 0) + (earningData.outros || 0);
    const totalCosts = (earningData.fuelCost || 0) + (earningData.appFeeCost || 0) + (earningData.otherCosts || 0);
    const netProfit = totalGross - totalCosts;

    setDailyEarnings((prev) => {
      const existingIdx = prev.findIndex((e) => e.date === earningData.date || (earningData.id && e.id === earningData.id));
      if (existingIdx >= 0) {
        const updated = [...prev];
        updated[existingIdx] = {
          ...updated[existingIdx],
          ...earningData,
          totalGross,
          totalCosts,
          netProfit,
        };
        return updated;
      } else {
        const newEntry: DailyEarning = {
          ...earningData,
          id: `earn_${earningData.date}_${Date.now()}`,
          userId: profile.id,
          totalGross,
          totalCosts,
          netProfit,
        };
        return [newEntry, ...prev].sort((a, b) => b.date.localeCompare(a.date));
      }
    });

    // Check if hit today's target
    if (earningData.date === simulatedDate && totalGross >= calculation.todayRecommended && calculation.todayRecommended > 0) {
      try {
        confetti({ particleCount: 100, spread: 80, origin: { y: 0.6 } });
      } catch {
        // Ignore
      }
    }
  };

  const deleteDailyEarning = (id: string) => {
    setDailyEarnings((prev) => prev.filter((e) => e.id !== id));
  };

  const deleteDailyEarningsByDate = (dateStr: string): number => {
    let count = 0;
    setDailyEarnings((prev) => {
      const remaining = prev.filter((e) => {
        if (e.date === dateStr) {
          count++;
          return false;
        }
        return true;
      });
      return remaining;
    });
    return count;
  };

  const deleteDailyEarningsByMonth = (yearMonthStr: string): number => {
    let count = 0;
    setDailyEarnings((prev) => {
      const remaining = prev.filter((e) => {
        if (e.date.startsWith(yearMonthStr)) {
          count++;
          return false;
        }
        return true;
      });
      return remaining;
    });
    return count;
  };

  const deleteAllDailyEarnings = (): number => {
    const count = dailyEarnings.length;
    setDailyEarnings([]);
    return count;
  };

  const clearAllUserData = () => {
    setDailyEarnings([]);
    setExpenses([]);
    setCreditCards([]);
    setProfile((prev) => ({
      ...initialProfile,
      id: prev.id,
      phone: prev.phone,
      name: prev.name,
      nickname: prev.nickname,
    }));
  };

  // Reset & Backup
  const resetToDefaultData = () => {
    setProfile(initialProfile);
    setExpenses(initialExpenses);
    setCreditCards(initialCreditCards);
    setDailyEarnings(generateInitialEarnings());
    setSimulatedDate(getTodayString());
  };

  const exportDataJson = () => {
    return JSON.stringify({
      version: '1.0.0',
      exportedAt: new Date().toISOString(),
      profile,
      expenses,
      creditCards,
      dailyEarnings,
    }, null, 2);
  };

  const importDataJson = (jsonStr: string): boolean => {
    try {
      const data = JSON.parse(jsonStr);
      if (data.profile) setProfile(data.profile);
      if (data.expenses && Array.isArray(data.expenses)) setExpenses(data.expenses);
      if (data.creditCards && Array.isArray(data.creditCards)) setCreditCards(data.creditCards);
      if (data.dailyEarnings && Array.isArray(data.dailyEarnings)) setDailyEarnings(data.dailyEarnings);
      return true;
    } catch (e) {
      console.error('Import error:', e);
      return false;
    }
  };

  // Recalculate calculation engine whenever state changes
  const calculation = useMemo(() => {
    return calculateFinancialEngine(profile, expenses, creditCards, dailyEarnings, {
      currentDateStr: simulatedDate,
    });
  }, [profile, expenses, creditCards, dailyEarnings, simulatedDate]);

  return (
    <FinancialContext.Provider
      value={{
        authUser,
        isLoggedIn,
        login,
        logout,
        isCloudSyncing,
        isCloudConnected,
        lastCloudSyncTime,
        profile,
        updateProfile,
        expenses,
        addExpense,
        updateExpense,
        deleteExpense,
        recordExpensePayment,
        creditCards,
        addCreditCard,
        updateCreditCard,
        deleteCreditCard,
        recordCardPayment,
        dailyEarnings,
        addOrUpdateDailyEarning,
        deleteDailyEarning,
        calculation,
        simulatedDate,
        setSimulatedDate,
        activeTab,
        setActiveTab,
        isCalculationModalOpen,
        setIsCalculationModalOpen,
        isSalaryGoalModalOpen,
        setIsSalaryGoalModalOpen,
        isVehicleModalOpen,
        setIsVehicleModalOpen,
        isAddEarningModalOpen,
        setIsAddEarningModalOpen,
        isAddExpenseModalOpen,
        setIsAddExpenseModalOpen,
        expenseModalInitialDate,
        setExpenseModalInitialDate,
        openAddExpenseModalWithDate,
        openEditExpenseModal,
        openEditCardModal,
        editingExpense,
        setEditingExpense,
        isAddCardModalOpen,
        setIsAddCardModalOpen,
        editingCard,
        setEditingCard,
        partialPaymentTarget,
        setPartialPaymentTarget,
        saveVehicleAndSyncExpenses,
        deleteDailyEarningsByDate,
        deleteDailyEarningsByMonth,
        deleteAllDailyEarnings,
        clearAllUserData,
        resetToDefaultData,
        exportDataJson,
        importDataJson,
      }}
    >
      {children}
    </FinancialContext.Provider>
  );
};

export const useFinancial = () => {
  const context = useContext(FinancialContext);
  if (!context) {
    throw new Error('useFinancial must be used within a FinancialProvider');
  }
  return context;
};
