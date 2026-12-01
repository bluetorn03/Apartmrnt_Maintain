import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

import * as api from '../services/api';
import { mockUserForRole } from '../services/mockData';
import type {
  DashboardSummary,
  HelpdeskTicket,
  Invoice,
  PaymentProof,
  RecentTransaction,
  SocietyExpense,
  User,
  UserRole,
} from '../types';
import { SOCIETY_NAME } from '../services/mockData';

const STORAGE_KEY = 'societysaathi.session.v1';

type AuthStage = 'loading' | 'signedOut' | 'signedIn';

type StoreValue = {
  stage: AuthStage;
  user: User | null;
  societyName: string;
  signingIn: boolean;
  signInWithOtp: (phone: string, otp: string) => Promise<void>;
  signInWithEmail: (email: string, role: UserRole) => Promise<void>;
  requestOtpForPhone: (phone: string) => Promise<void>;
  switchRole: (role: UserRole) => void;
  signOut: () => void;
  invoices: Invoice[];
  proofs: PaymentProof[];
  expenses: SocietyExpense[];
  tickets: HelpdeskTicket[];
  dashboard: DashboardSummary;
  transactions: RecentTransaction[];
  refreshAll: () => Promise<void>;
  submitProof: (input: {
    invoiceId: string;
    flatNumber: string;
    paidBy: string;
    amount: number;
    utrNumber: string;
    receiptImage: string | null;
    note: string;
  }) => Promise<void>;
  reviewProof: (proofId: string, decision: 'approved' | 'rejected', note: string) => Promise<void>;
  addExpense: (input: { category: string; description: string; amount: number; spentBy: string }) => Promise<void>;
  addTicket: (input: { title: string; category: string; description: string; photoUri: string | null; priority: 'low' | 'medium' | 'high' }) => Promise<void>;
  advanceTicket: (ticketId: string, message: string) => Promise<void>;
};

const StoreContext = createContext<StoreValue | null>(null);

export function useStore(): StoreValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside <StoreProvider>');
  return ctx;
}

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [stage, setStage] = useState<AuthStage>('loading');
  const [user, setUser] = useState<User | null>(null);
  const [signingIn, setSigningIn] = useState(false);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [proofs, setProofs] = useState<PaymentProof[]>([]);
  const [expenses, setExpenses] = useState<SocietyExpense[]>([]);
  const [tickets, setTickets] = useState<HelpdeskTicket[]>([]);
  const [dashboard, setDashboard] = useState<DashboardSummary>({
    totalBilled: 0,
    totalCollected: 0,
    totalPending: 0,
    collectionRate: 0,
    flatCount: 0,
    paidCount: 0,
    pendingCount: 0,
    societyExpenses: 0,
  });
  const [transactions, setTransactions] = useState<RecentTransaction[]>([]);

  const loadUserData = useCallback(async (u: User) => {
    try {
      const [inv, prf, exp, tks, sum, txns] = await Promise.all([
        api.fetchInvoices(u),
        api.fetchPaymentProofs(u),
        u.role === 'admin' ? api.fetchExpenses() : Promise.resolve([]),
        api.fetchTickets(u),
        api.fetchDashboardSummary(u),
        api.fetchRecentTransactions(u),
      ]);
      setInvoices(inv);
      setProofs(prf);
      setExpenses(exp);
      setTickets(tks);
      setDashboard(sum);
      setTransactions(txns);
    } catch {
      // Keep mock-state visible even if one endpoint hiccups.
    }
  }, []);

  useEffect(() => {
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as User;
          setUser(parsed);
          setStage('signedIn');
          void loadUserData(parsed);
          return;
        }
      } catch {
        // fall through to signed out
      }
      setStage('signedOut');
    })();
  }, [loadUserData]);

  const persist = useCallback((u: User | null) => {
    if (u) void AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(u));
    else void AsyncStorage.removeItem(STORAGE_KEY);
  }, []);

  const requestOtpForPhone = useCallback(async (phone: string) => {
    await api.requestOtp(phone);
  }, []);

  const signInWithOtp = useCallback(
    async (phone: string, otp: string) => {
      setSigningIn(true);
      try {
        const result = await api.verifyOtp(phone, otp);
        setUser(result.user);
        setStage('signedIn');
        persist(result.user);
        await loadUserData(result.user);
      } finally {
        setSigningIn(false);
      }
    },
    [loadUserData, persist],
  );

  const signInWithEmail = useCallback(
    async (email: string, role: UserRole) => {
      setSigningIn(true);
      try {
        const result = await api.loginWithEmail(email, role);
        setUser(result.user);
        setStage('signedIn');
        persist(result.user);
        await loadUserData(result.user);
      } finally {
        setSigningIn(false);
      }
    },
    [loadUserData, persist],
  );

  const switchRole = useCallback(
    (role: UserRole) => {
      const fresh = mockUserForRole(role);
      const next: User = user
        ? { ...fresh, email: user.email, role }
        : fresh;
      setUser(next);
      persist(next);
      void loadUserData(next);
    },
    [loadUserData, persist, user],
  );

  const signOut = useCallback(() => {
    setUser(null);
    setStage('signedOut');
    persist(null);
    setInvoices([]);
    setProofs([]);
    setExpenses([]);
    setTickets([]);
  }, [persist]);

  const refreshAll = useCallback(async () => {
    if (!user) return;
    await loadUserData(user);
  }, [loadUserData, user]);

  const submitProof = useCallback(
    async (input: {
      invoiceId: string;
      flatNumber: string;
      paidBy: string;
      amount: number;
      utrNumber: string;
      receiptImage: string | null;
      note: string;
    }) => {
      await api.submitPaymentProof(input);
      await loadUserData(user!);
    },
    [loadUserData, user],
  );

  const reviewProof = useCallback(
    async (proofId: string, decision: 'approved' | 'rejected', note: string) => {
      await api.reviewPaymentProof(proofId, decision, note);
      await loadUserData(user!);
    },
    [loadUserData, user],
  );

  const addExpense = useCallback(
    async (input: { category: string; description: string; amount: number; spentBy: string }) => {
      await api.logExpense({ ...input, spentAt: new Date().toISOString() });
      await loadUserData(user!);
    },
    [loadUserData, user],
  );

  const addTicket = useCallback(
    async (input: { title: string; category: string; description: string; photoUri: string | null; priority: 'low' | 'medium' | 'high' }) => {
      if (!user) return;
      await api.createTicket({
        ...input,
        flatNumber: user.flatNumber,
        raisedBy: user.name,
      });
      await loadUserData(user);
    },
    [loadUserData, user],
  );

  const advanceTicket = useCallback(
    async (ticketId: string, message: string) => {
      if (!user) return;
      const ticket = tickets.find((t) => t.id === ticketId);
      if (!ticket) return;
      const next: Record<HelpdeskTicket['status'], HelpdeskTicket['status']> = {
        open: 'in_progress',
        in_progress: 'resolved',
        resolved: 'open',
      };
      await api.updateTicketStatus(ticketId, next[ticket.status], user.name, message);
      await loadUserData(user);
    },
    [loadUserData, tickets, user],
  );

  const value = useMemo<StoreValue>(
    () => ({
      stage,
      user,
      societyName: SOCIETY_NAME,
      signingIn,
      signInWithOtp,
      signInWithEmail,
      requestOtpForPhone,
      switchRole,
      signOut,
      invoices,
      proofs,
      expenses,
      tickets,
      dashboard,
      transactions,
      refreshAll,
      submitProof,
      reviewProof,
      addExpense,
      addTicket,
      advanceTicket,
    }),
    [
      stage,
      user,
      signingIn,
      signInWithOtp,
      signInWithEmail,
      requestOtpForPhone,
      switchRole,
      signOut,
      invoices,
      proofs,
      expenses,
      tickets,
      dashboard,
      transactions,
      refreshAll,
      submitProof,
      reviewProof,
      addExpense,
      addTicket,
      advanceTicket,
    ],
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}
