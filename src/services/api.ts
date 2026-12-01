import { API_BASE_URL, API_KEY, REQUEST_TIMEOUT_MS } from '../config';
import type {
  DashboardSummary,
  HelpdeskTicket,
  Invoice,
  LoginResult,
  PaymentProof,
  PaymentReminderMessage,
  RecentTransaction,
  SocietyExpense,
  User,
  UserRole,
} from '../types';
import {
  buildMockDashboard,
  buildMockTransactions,
  invoiceTotal,
  mockExpenses,
  mockInvoices,
  mockProofs,
  mockTickets,
} from './mockData';

/**
 * Typed REST layer for the Hostinger MySQL + Node.js/Express backend.
 * When API_BASE_URL is empty the service transparently falls back to
 * built-in mock data so every screen works without backend setup.
 */
export const isMockMode = API_BASE_URL.trim() === '';

export class ApiError extends Error {
  status: number;
  constructor(message: string, status = 0) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  try {
    const res = await fetch(`${API_BASE_URL}${path}`, {
      ...init,
      signal: controller.signal,
      headers: {
        'Content-Type': 'application/json',
        ...(API_KEY ? { Authorization: `Bearer ${API_KEY}` } : {}),
        ...(init?.headers ?? {}),
      },
    });
    if (!res.ok) {
      throw new ApiError(`Request failed (${res.status})`, res.status);
    }
    return (await res.json()) as T;
  } finally {
    clearTimeout(timer);
  }
}

// ---------------------------------------------------------------------------
// Auth
// ---------------------------------------------------------------------------

export async function requestOtp(phone: string): Promise<{ sent: boolean }> {
  if (isMockMode) return { sent: true };
  return request('/auth/otp', { method: 'POST', body: JSON.stringify({ phone }) });
}

export async function verifyOtp(phone: string, otp: string): Promise<LoginResult> {
  if (isMockMode) {
    if (otp !== '123456') throw new ApiError('Invalid OTP. Use 123456 in demo mode.', 401);
    const role: UserRole = phone.endsWith('1') ? 'admin' : phone.endsWith('4') ? 'tenant' : 'owner';
    const { mockUserForRole } = await import('./mockData');
    return { user: mockUserForRole(role), otpRequired: true };
  }
  return request('/auth/verify', { method: 'POST', body: JSON.stringify({ phone, otp }) });
}

export async function loginWithEmail(email: string, role: UserRole): Promise<LoginResult> {
  if (isMockMode) {
    const { mockUserForRole } = await import('./mockData');
    const user = mockUserForRole(role);
    return { user: { ...user, email }, otpRequired: false };
  }
  return request('/auth/email', { method: 'POST', body: JSON.stringify({ email, role }) });
}

// ---------------------------------------------------------------------------
// Invoices & payments
// ---------------------------------------------------------------------------

export async function fetchInvoices(user: User): Promise<Invoice[]> {
  if (isMockMode) {
    return user.role === 'admin'
      ? mockInvoices
      : mockInvoices.filter((inv) => inv.flatNumber === user.flatNumber);
  }
  return request(`/invoices?flat=${encodeURIComponent(user.flatNumber)}`);
}

export async function fetchInvoiceTotal(inv: Invoice): Promise<number> {
  if (isMockMode) return invoiceTotal(inv);
  return inv.rentAmount + inv.maintenanceAmount + inv.lateFee;
}

export async function submitPaymentProof(
  input: Omit<PaymentProof, 'id' | 'status' | 'submittedAt' | 'reviewedAt' | 'reviewNote'>,
): Promise<PaymentProof> {
  if (isMockMode) {
    const proof: PaymentProof = {
      ...input,
      id: `prf-${Date.now()}`,
      status: 'pending',
      submittedAt: new Date().toISOString(),
      reviewedAt: null,
      reviewNote: null,
    };
    const invoice = mockInvoices.find((i) => i.id === input.invoiceId);
    if (invoice) invoice.status = 'submitted';
    mockProofs.unshift(proof);
    return proof;
  }
  return request('/payment-proofs', { method: 'POST', body: JSON.stringify(input) });
}

export async function fetchPaymentProofs(user: User): Promise<PaymentProof[]> {
  if (isMockMode) {
    return user.role === 'admin' ? mockProofs : mockProofs.filter((p) => p.flatNumber === user.flatNumber);
  }
  return request('/payment-proofs');
}

export async function reviewPaymentProof(
  proofId: string,
  decision: 'approved' | 'rejected',
  reviewNote: string,
): Promise<PaymentProof> {
  if (isMockMode) {
    const proof = mockProofs.find((p) => p.id === proofId);
    if (!proof) throw new ApiError('Proof not found', 404);
    proof.status = decision;
    proof.reviewedAt = new Date().toISOString();
    proof.reviewNote = reviewNote;
    const invoice = mockInvoices.find((i) => i.id === proof.invoiceId);
    if (invoice && decision === 'approved') {
      invoice.status = 'paid';
      invoice.paidAmount = proof.amount;
      invoice.paidAt = new Date().toISOString();
      invoice.utrNumber = proof.utrNumber;
      invoice.paymentMethod = 'UPI';
    }
    return proof;
  }
  return request(`/payment-proofs/${proofId}/review`, {
    method: 'POST',
    body: JSON.stringify({ decision, reviewNote }),
  });
}

// ---------------------------------------------------------------------------
// Admin ledger & expenses
// ---------------------------------------------------------------------------

export async function fetchLedger(user: User): Promise<Invoice[]> {
  if (isMockMode) {
    return user.role === 'admin' ? mockInvoices : mockInvoices.filter((i) => i.flatNumber === user.flatNumber);
  }
  return request('/ledger');
}

export async function fetchExpenses(): Promise<SocietyExpense[]> {
  if (isMockMode) return mockExpenses;
  return request('/expenses');
}

export async function logExpense(input: Omit<SocietyExpense, 'id'>): Promise<SocietyExpense> {
  if (isMockMode) {
    const expense: SocietyExpense = { ...input, id: `exp-${Date.now()}` };
    mockExpenses.unshift(expense);
    return expense;
  }
  return request('/expenses', { method: 'POST', body: JSON.stringify(input) });
}

// ---------------------------------------------------------------------------
// Dashboard & reminders
// ---------------------------------------------------------------------------

export async function fetchDashboardSummary(user: User): Promise<DashboardSummary> {
  if (isMockMode) return buildMockDashboard();
  return request('/dashboard/summary', { method: 'POST', body: JSON.stringify({ role: user.role }) });
}

export async function fetchRecentTransactions(user: User): Promise<RecentTransaction[]> {
  if (isMockMode) return buildMockTransactions().slice(0, 8);
  return request('/dashboard/transactions');
}

export async function fetchOverdueReminders(): Promise<PaymentReminderMessage[]> {
  if (isMockMode) {
    const overdue = mockInvoices.filter(
      (i) => i.status === 'overdue' || i.status === 'submitted' || i.status === 'pending',
    );
    return overdue.map((inv, idx) => ({
      id: `rem-${inv.id}`,
      flatNumber: inv.flatNumber,
      recipientName: inv.tenantName,
      phone: '98765000' + (10 + idx),
      invoiceId: inv.id,
      amountDue: invoiceTotal(inv) - inv.paidAmount,
      dueDate: inv.dueDate,
      draft: '',
    }));
  }
  return request('/reminders/overdue');
}

// ---------------------------------------------------------------------------
// Helpdesk
// ---------------------------------------------------------------------------

export async function fetchTickets(user: User): Promise<HelpdeskTicket[]> {
  if (isMockMode) {
    return user.role === 'admin' ? mockTickets : mockTickets.filter((t) => t.flatNumber === user.flatNumber);
  }
  return request('/tickets?flat=' + encodeURIComponent(user.flatNumber));
}

export async function createTicket(
  input: Pick<HelpdeskTicket, 'title' | 'category' | 'description' | 'photoUri' | 'priority'> & {
    flatNumber: string;
    raisedBy: string;
  },
): Promise<HelpdeskTicket> {
  if (isMockMode) {
    const ticket: HelpdeskTicket = {
      ...input,
      id: `tkt-${Date.now()}`,
      status: 'open',
      createdAt: new Date().toISOString(),
      updates: [{ at: new Date().toISOString(), by: input.raisedBy, message: 'Ticket raised.' }],
    };
    mockTickets.unshift(ticket);
    return ticket;
  }
  return request('/tickets', { method: 'POST', body: JSON.stringify(input) });
}

export async function updateTicketStatus(
  ticketId: string,
  status: HelpdeskTicket['status'],
  by: string,
  message: string,
): Promise<HelpdeskTicket> {
  if (isMockMode) {
    const ticket = mockTickets.find((t) => t.id === ticketId);
    if (!ticket) throw new ApiError('Ticket not found', 404);
    ticket.status = status;
    ticket.updates.push({ at: new Date().toISOString(), by, message });
    return ticket;
  }
  return request(`/tickets/${ticketId}/status`, {
    method: 'POST',
    body: JSON.stringify({ status, by, message }),
  });
}
