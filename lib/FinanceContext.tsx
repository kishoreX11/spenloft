import React, { createContext, useContext, useEffect, useState } from 'react';
import { useColorScheme, useWindowDimensions, Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Goal, Transaction, UpcomingBill, initialGoals, initialTransactions, initialUpcoming, Category, categories } from './data';
import { computePacePilot, PacePilotResult } from './pacepilot';
import { simulatePurchase, SpendLabSimulation, PlannedPurchase } from './spendlab';
import {
  ALL_CURRENCIES,
  CurrencyConfig,
  DEFAULT_CURRENCY,
  formatMoney,
  getCurrency,
  setActiveCurrency,
} from './currencies';

export const lightColors = { bg: '#F7F8FA', surface: '#FFFFFF', surfaceAlt: '#F5F7F6', text: '#172621', secondary: '#67756E', muted: '#7B8981', line: '#E9EDEA', green: '#087B57', mint: '#EAF5EF', greenText: '#087653', dark: '#123D32', chart: '#138560', amber: '#A47C37' };
export const darkColors: typeof lightColors = { bg: '#101A17', surface: '#17251F', surfaceAlt: '#1E2E27', text: '#EFF5F0', secondary: '#A0AFA6', muted: '#75897D', line: '#2B3C32', green: '#6DD4A3', mint: '#223E30', greenText: '#8BD5AB', dark: '#102D25', chart: '#67CDA0', amber: '#DBB26B' };

export type Overlay =
  | null
  | { type: 'add'; kind?: 'expense' | 'income' }
  | { type: 'edit'; transaction: Transaction }
  | { type: 'profile' }
  | { type: 'currency' }
  | { type: 'notifications' }
  | { type: 'transaction'; transaction: Transaction }
  | { type: 'goal'; goal?: Goal }
  | { type: 'fund'; goal: Goal }
  | { type: 'budget' }
  | { type: 'upcoming' }
  | { type: 'bill'; bill?: UpcomingBill }
  | { type: 'spendlab'; initialAmount?: number; initialCategory?: Category; initialName?: string }
  | { type: 'pacepilot' };

export type ViewMode = 'mobile' | 'desktop';

export type AppState = {
  transactions: Transaction[];
  goals: Goal[];
  upcomingBills: UpcomingBill[];
  budget: number;
  theme: 'light' | 'dark' | 'system';
  name: string;
  notifications: boolean;
  nextIncomeDate: string;
  safetyCushion: number;
  currency: string;
  openingBalance: number;
};

const defaults: AppState = {
  transactions: initialTransactions,
  goals: initialGoals,
  upcomingBills: initialUpcoming,
  budget: 4800,
  theme: 'light',
  name: 'Alex',
  notifications: true,
  nextIncomeDate: '2026-10-01',
  safetyCushion: 250,
  currency: DEFAULT_CURRENCY,
  openingBalance: 23680.5,
};

type FinanceValue = AppState & {
  colors: typeof lightColors;
  dark: boolean;
  loaded: boolean;
  storageError: string;
  overlay: Overlay;
  setOverlay: (v: Overlay) => void;
  toast: string;
  notify: (v: string) => void;
  update: (v: Partial<AppState>) => void;
  addTransaction: (v: Omit<Transaction, 'id'>) => void;
  editTransaction: (v: Transaction) => void;
  removeTransaction: (id: string) => void;
  saveGoal: (v: Goal) => void;
  fundGoal: (id: string, amount: number) => void;
  addUpcomingBill: (b: Omit<UpcomingBill, 'id'>) => void;
  removeUpcomingBill: (id: string) => void;
  toggleBillPaid: (id: string) => void;
  openSpendLab: (preset?: { amount?: number; category?: Category; name?: string }) => void;
  openPacePilot: () => void;
  reset: () => void;
  // Currency features
  currencyConfig: CurrencyConfig;
  currencies: CurrencyConfig[];
  setCurrency: (code: string) => void;
  formatMoney: (value: number, decimals?: number) => string;
  // Computed financial summaries
  income: number;
  spent: number;
  monthlyIncome: number;
  monthlySpent: number;
  totalIncome: number;
  totalExpenses: number;
  balance: number;
  savings: number;
  totalSavingsTarget: number;
  budgetUsage: number;
  remainingBudget: number;
  categorySpending: Record<Category, number>;
  activeMonth: string;
  pacePilot: PacePilotResult;
  simulate: (purchase: PlannedPurchase) => SpendLabSimulation;
  width: number;
  height: number;
  wide: boolean;
  tablet: boolean;
  viewMode: ViewMode;
  setViewMode: (v: ViewMode) => void;
  isMobileFrame: boolean;
};

const Context = createContext<FinanceValue>(null!);

const getInitialViewMode = (): ViewMode => {
  if (Platform.OS === 'web' && typeof window !== 'undefined') {
    try {
      const params = new URLSearchParams(window.location.search);
      if (params.get('view') === 'desktop') return 'desktop';
    } catch {}
  }
  return 'mobile';
};

export function FinanceProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AppState>(defaults);
  const [loaded, setLoaded] = useState(false);
  const [storageError, setStorageError] = useState('');
  const [overlay, setOverlay] = useState<Overlay>(null);
  const [toast, setToast] = useState('');
  const [viewMode, setViewMode] = useState<ViewMode>(getInitialViewMode);
  const windowDims = useWindowDimensions();
  const system = useColorScheme();
  const dark = state.theme === 'dark' || (state.theme === 'system' && system === 'dark');

  const isMobileFrame = Platform.OS === 'web' && viewMode === 'mobile' && windowDims.width >= 600;
  const width = isMobileFrame ? 393 : windowDims.width;
  const height = isMobileFrame ? 852 : windowDims.height;
  const wide = width >= 900;
  const tablet = width >= 650;

  useEffect(() => {
    // Check Spenloft storage first, fallback to FinX for smooth migration
    AsyncStorage.getItem('spenloft-experience-v1')
      .then(value => {
        if (value) {
          try {
            const parsed = JSON.parse(value);
            const loadedCurrency = parsed.currency || DEFAULT_CURRENCY;
            setActiveCurrency(loadedCurrency);
            setState({ ...defaults, ...parsed, currency: loadedCurrency });
          } catch {
            setActiveCurrency(DEFAULT_CURRENCY);
            setState(defaults);
          }
        } else {
          return AsyncStorage.getItem('finx-experience-v1').then(oldValue => {
            if (oldValue) {
              try {
                const parsed = JSON.parse(oldValue);
                const loadedCurrency = parsed.currency || DEFAULT_CURRENCY;
                setActiveCurrency(loadedCurrency);
                setState({ ...defaults, ...parsed, currency: loadedCurrency });
              } catch {
                setActiveCurrency(DEFAULT_CURRENCY);
                setState(defaults);
              }
            } else {
              setActiveCurrency(DEFAULT_CURRENCY);
            }
          });
        }
      })
      .catch(() => {
        setStorageError('Your saved data couldn’t be loaded. Showing the demo instead.');
        setActiveCurrency(DEFAULT_CURRENCY);
      })
      .finally(() => setLoaded(true));
  }, []);

  useEffect(() => {
    if (loaded) {
      const json = JSON.stringify(state);
      // Dual-write to maintain test backward compatibility
      AsyncStorage.setItem('spenloft-experience-v1', json).catch(() => {});
      AsyncStorage.setItem('finx-experience-v1', json).catch(() =>
        setStorageError('Changes are available for this session, but couldn’t be saved.')
      );
    }
  }, [state, loaded]);

  useEffect(() => {
    if (toast) {
      const t = setTimeout(() => setToast(''), 3500);
      return () => clearTimeout(t);
    }
  }, [toast]);

  useEffect(() => {
    if (state.currency) {
      setActiveCurrency(state.currency);
    }
  }, [state.currency]);

  const update = (v: Partial<AppState>) => setState(s => ({ ...s, ...v }));

  const setCurrency = (code: string) => {
    const config = getCurrency(code);
    setActiveCurrency(config.code);
    setState(s => ({ ...s, currency: config.code }));
    setToast(`Display currency set to ${config.code} (${config.symbol})`);
  };

  const addTransaction = (v: Omit<Transaction, 'id'>) => {
    setState(s => ({ ...s, transactions: [{ ...v, id: `t-${Date.now()}` }, ...s.transactions] }));
    setOverlay(null);
    setToast(v.amount > 0 ? 'Income added. Looking good!' : 'Expense added. You’re all caught up.');
  };

  const editTransaction = (v: Transaction) => {
    setState(s => ({
      ...s,
      transactions: s.transactions.map(t => (t.id === v.id ? v : t)),
    }));
    setOverlay(null);
    setToast('Transaction updated');
  };

  const removeTransaction = (id: string) => {
    setState(s => ({ ...s, transactions: s.transactions.filter(t => t.id !== id) }));
    setOverlay(null);
    setToast('Transaction removed');
  };

  const saveGoal = (goal: Goal) => {
    setState(s => ({
      ...s,
      goals: s.goals.some(g => g.id === goal.id)
        ? s.goals.map(g => (g.id === goal.id ? goal : g))
        : [...s.goals, goal],
    }));
    setOverlay(null);
    setToast('Your goal is ready. Let’s make it happen.');
  };

  const fundGoal = (id: string, amount: number) => {
    setState(s => ({
      ...s,
      goals: s.goals.map(g => (g.id === id ? { ...g, saved: g.saved + amount } : g)),
    }));
    setOverlay(null);
    setToast('Savings allocated. One step closer!');
  };

  const addUpcomingBill = (bill: Omit<UpcomingBill, 'id'>) => {
    setState(s => ({
      ...s,
      upcomingBills: [...s.upcomingBills, { ...bill, id: `u-${Date.now()}` }],
    }));
    setOverlay(null);
    setToast('Scheduled bill added to PacePilot');
  };

  const removeUpcomingBill = (id: string) => {
    setState(s => ({ ...s, upcomingBills: s.upcomingBills.filter(b => b.id !== id) }));
    setToast('Bill removed from upcoming obligations');
  };

  const toggleBillPaid = (id: string) => {
    setState(s => ({
      ...s,
      upcomingBills: s.upcomingBills.map(b => (b.id === id ? { ...b, isPaid: !b.isPaid } : b)),
    }));
  };

  const openSpendLab = (preset?: { amount?: number; category?: Category; name?: string }) => {
    setOverlay({
      type: 'spendlab',
      initialAmount: preset?.amount,
      initialCategory: preset?.category,
      initialName: preset?.name,
    });
  };

  const openPacePilot = () => {
    setOverlay({ type: 'pacepilot' });
  };

  // Determine active month from latest transaction (anchored to Sep 2026 for demo fixtures)
  const activeMonth = state.transactions[0]?.date?.slice(0, 7) || '2026-09';
  const monthTransactions = state.transactions.filter(t => t.date.startsWith(activeMonth));
  const monthlyIncome = monthTransactions.filter(t => t.amount > 0).reduce((a, t) => a + t.amount, 0);
  const monthlySpent = -monthTransactions.filter(t => t.amount < 0).reduce((a, t) => a + t.amount, 0);
  const totalIncome = state.transactions.filter(t => t.amount > 0).reduce((a, t) => a + t.amount, 0);
  const totalExpenses = -state.transactions.filter(t => t.amount < 0).reduce((a, t) => a + t.amount, 0);
  const openingBalance = state.openingBalance ?? 23680.5;
  const balance = openingBalance + state.transactions.reduce((a, t) => a + t.amount, 0);
  const savings = state.goals.reduce((a, g) => a + g.saved, 0);
  const totalSavingsTarget = state.goals.reduce((a, g) => a + g.target, 0);
  const budgetUsage = monthlySpent;
  const remainingBudget = state.budget - monthlySpent;

  // Category breakdown for active month
  const categorySpending: Record<Category, number> = categories.reduce((acc, cat) => {
    acc[cat] = -monthTransactions
      .filter(t => t.category === cat && t.amount < 0)
      .reduce((s, t) => s + t.amount, 0);
    return acc;
  }, {} as Record<Category, number>);

  const currencyConfig = getCurrency(state.currency);

  // Compute live PacePilot safe-to-spend
  const pacePilot = computePacePilot({
    balance,
    upcomingBills: state.upcomingBills,
    savings,
    safetyCushion: state.safetyCushion,
    referenceDate: state.transactions[0]?.date || '2026-09-19',
    nextIncomeDate: state.nextIncomeDate,
    budget: state.budget,
    spent: monthlySpent,
  });

  // Pure simulation generator
  const simulate = (purchase: PlannedPurchase): SpendLabSimulation => {
    return simulatePurchase(
      {
        balance,
        spent: monthlySpent,
        budget: state.budget,
        savings,
        upcomingBills: state.upcomingBills,
        referenceDate: state.transactions[0]?.date || '2026-09-19',
        nextIncomeDate: state.nextIncomeDate,
        safetyCushion: state.safetyCushion,
      },
      purchase
    );
  };

  return (
    <Context.Provider
      value={{
        ...state,
        colors: dark ? darkColors : lightColors,
        dark,
        loaded,
        storageError,
        overlay,
        setOverlay,
        toast,
        notify: setToast,
        update,
        addTransaction,
        editTransaction,
        removeTransaction,
        saveGoal,
        fundGoal,
        addUpcomingBill,
        removeUpcomingBill,
        toggleBillPaid,
        openSpendLab,
        openPacePilot,
        reset: () => {
          setActiveCurrency(DEFAULT_CURRENCY);
          setState(defaults);
          setToast('Demo data reset to INR default');
        },
        currencyConfig,
        currencies: ALL_CURRENCIES,
        setCurrency,
        formatMoney: (val: number, dec?: number) => formatMoney(val, state.currency, dec),
        income: monthlyIncome,
        spent: monthlySpent,
        monthlyIncome,
        monthlySpent,
        totalIncome,
        totalExpenses,
        balance,
        openingBalance,
        savings,
        totalSavingsTarget,
        budgetUsage,
        remainingBudget,
        categorySpending,
        activeMonth,
        pacePilot,
        simulate,
        width,
        height,
        wide,
        tablet,
        viewMode,
        setViewMode,
        isMobileFrame,
      }}
    >
      {children}
    </Context.Provider>
  );
}

export const useFinance = () => useContext(Context);
