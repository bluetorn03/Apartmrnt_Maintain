import type {
  DashboardSummary,
  HelpdeskTicket,
  Invoice,
  PaymentProof,
  PaymentReminderMessage,
  RecentTransaction,
  SocietyExpense,
  User,
  UserRole,
} from '../types';

export const SOCIETY_NAME = 'Green Meadows Residency';

const CURRENT_PERIOD = 'December 2026';

type MockPerson = {
  name: string;
  flatNumber: string;
  block: string;
  role: UserRole;
  phone: string;
};

const PEOPLE: MockPerson[] = [
  { name: 'Rajesh Kumar', flatNumber: 'A-101', block: 'A', role: 'admin', phone: '9876500001' },
  { name: 'Priya Sharma', flatNumber: 'A-102', block: 'A', role: 'owner', phone: '9876500002' },
  { name: 'Amit Verma', flatNumber: 'B-201', block: 'B', role: 'owner', phone: '9876500003' },
  { name: 'Sunita Rao', flatNumber: 'B-202', block: 'B', role: 'tenant', phone: '9876500004' },
  { name: 'Vikram Singh', flatNumber: 'C-301', block: 'C', role: 'tenant', phone: '9876500005' },
];

function isoDaysFromNow(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString();
}

function isoHoursAgo(hours: number): string {
  const d = new Date();
  d.setHours(d.getHours() - hours);
  return d.toISOString();
}

export function mockUserForRole(role: UserRole): User {
  const person = PEOPLE.find((p) => p.role === role) ?? PEOPLE[0];
  return {
    id: `usr-${role}`,
    name: person.name,
    phone: person.phone,
    email: `${person.name.split(' ')[0].toLowerCase()}@greencircle.in`,
    role,
    flatNumber: person.flatNumber,
    block: person.block,
  };
}

const invoices: Invoice[] = [
  {
    id: 'inv-101',
    flatNumber: 'A-101',
    block: 'A',
    ownerName: 'Rajesh Kumar',
    tenantName: 'Rajesh Kumar',
    kind: 'both',
    periodLabel: CURRENT_PERIOD,
    dueDate: isoDaysFromNow(9),
    rentAmount: 0,
    maintenanceAmount: 4200,
    lateFee: 0,
    status: 'paid',
    paidAmount: 4200,
    paidAt: isoHoursAgo(52),
    paymentMethod: 'UPI',
    utrNumber: 'UTR4821093341',
  },
  {
    id: 'inv-102',
    flatNumber: 'A-102',
    block: 'A',
    ownerName: 'Priya Sharma',
    tenantName: 'Priya Sharma',
    kind: 'maintenance',
    periodLabel: CURRENT_PERIOD,
    dueDate: isoDaysFromNow(5),
    rentAmount: 0,
    maintenanceAmount: 4200,
    lateFee: 0,
    status: 'pending',
    paidAmount: 0,
    paidAt: null,
    paymentMethod: null,
    utrNumber: null,
  },
  {
    id: 'inv-103',
    flatNumber: 'B-201',
    block: 'B',
    ownerName: 'Amit Verma',
    tenantName: 'Amit Verma',
    kind: 'both',
    periodLabel: CURRENT_PERIOD,
    dueDate: isoDaysFromNow(-4),
    rentAmount: 18500,
    maintenanceAmount: 3800,
    lateFee: 250,
    status: 'overdue',
    paidAmount: 0,
    paidAt: null,
    paymentMethod: null,
    utrNumber: null,
  },
  {
    id: 'inv-104',
    flatNumber: 'B-202',
    block: 'B',
    ownerName: 'Deepak Nair',
    tenantName: 'Sunita Rao',
    kind: 'both',
    periodLabel: CURRENT_PERIOD,
    dueDate: isoDaysFromNow(2),
    rentAmount: 16000,
    maintenanceAmount: 3800,
    lateFee: 0,
    status: 'submitted',
    paidAmount: 0,
    paidAt: null,
    paymentMethod: 'UPI',
    utrNumber: 'UTR7739012245',
  },
  {
    id: 'inv-105',
    flatNumber: 'C-301',
    block: 'C',
    ownerName: 'Kavita Joshi',
    tenantName: 'Vikram Singh',
    kind: 'both',
    periodLabel: CURRENT_PERIOD,
    dueDate: isoDaysFromNow(12),
    rentAmount: 14500,
    maintenanceAmount: 3500,
    lateFee: 0,
    status: 'pending',
    paidAmount: 0,
    paidAt: null,
    paymentMethod: null,
    utrNumber: null,
  },
];

const proofs: PaymentProof[] = [
  {
    id: 'prf-201',
    invoiceId: 'inv-104',
    flatNumber: 'B-202',
    paidBy: 'Sunita Rao',
    amount: 19800,
    utrNumber: 'UTR7739012245',
    receiptImage: null,
    status: 'pending',
    note: 'Paid via GPay, sharing receipt from gallery.',
    submittedAt: isoHoursAgo(6),
    reviewedAt: null,
    reviewNote: null,
  },
  {
    id: 'prf-202',
    invoiceId: 'inv-101',
    flatNumber: 'A-101',
    paidBy: 'Rajesh Kumar',
    amount: 4200,
    utrNumber: 'UTR4821093341',
    receiptImage: null,
    status: 'approved',
    note: 'Paid full maintenance for December.',
    submittedAt: isoHoursAgo(50),
    reviewedAt: isoHoursAgo(46),
    reviewNote: 'Matched in ledger.',
  },
];

const expenses: SocietyExpense[] = [
  {
    id: 'exp-301',
    category: 'Housekeeping',
    description: 'December housekeeping staff salaries',
    amount: 24500,
    spentBy: 'Society Office',
    spentAt: isoHoursAgo(30),
  },
  {
    id: 'exp-302',
    category: 'Electricity',
    description: 'Common area electricity (Nov bill)',
    amount: 18600,
    spentBy: 'Society Office',
    spentAt: isoHoursAgo(70),
  },
  {
    id: 'exp-303',
    category: 'Repairs',
    description: 'Basement water pump motor repair',
    amount: 6200,
    spentBy: 'Rajesh Kumar',
    spentAt: isoHoursAgo(120),
  },
];

const tickets: HelpdeskTicket[] = [
  {
    id: 'tkt-401',
    title: 'Bathroom tap leaking',
    category: 'Plumbing',
    description: 'Master bathroom tap drips continuously, water pooling near the drain.',
    flatNumber: 'B-202',
    raisedBy: 'Sunita Rao',
    photoUri: null,
    status: 'in_progress',
    priority: 'medium',
    createdAt: isoHoursAgo(20),
    updates: [
      { at: isoHoursAgo(20), by: 'Sunita Rao', message: 'Ticket raised with photo.' },
      { at: isoHoursAgo(14), by: 'Society Office', message: 'Plumber assigned, visiting tomorrow 10 AM.' },
    ],
  },
  {
    id: 'tkt-402',
    title: 'Lift making noise',
    category: 'Lift',
    description: 'Lift B jerks slightly between 3rd and 4th floor with a grinding sound.',
    flatNumber: 'A-101',
    raisedBy: 'Rajesh Kumar',
    photoUri: null,
    status: 'open',
    priority: 'high',
    createdAt: isoHoursAgo(5),
    updates: [{ at: isoHoursAgo(5), by: 'Rajesh Kumar', message: 'Ticket raised.' }],
  },
  {
    id: 'tkt-403',
    title: 'Corridor light not working',
    category: 'Electrical',
    description: 'Third floor corridor tube light is out since last night.',
    flatNumber: 'C-301',
    raisedBy: 'Vikram Singh',
    photoUri: null,
    status: 'resolved',
    priority: 'low',
    createdAt: isoHoursAgo(96),
    updates: [
      { at: isoHoursAgo(96), by: 'Vikram Singh', message: 'Ticket raised.' },
      { at: isoHoursAgo(80), by: 'Society Office', message: 'Tube light replaced.' },
    ],
  },
];

function invoiceTotal(inv: Invoice): number {
  return inv.rentAmount + inv.maintenanceAmount + inv.lateFee;
}

export function buildMockDashboard(): DashboardSummary {
  const billed = invoices.reduce((sum, inv) => sum + invoiceTotal(inv), 0);
  const collected = invoices.reduce((sum, inv) => sum + inv.paidAmount, 0);
  const pending = billed - collected;
  const paidCount = invoices.filter((i) => i.status === 'paid').length;
  const expenseTotal = expenses.reduce((sum, e) => sum + e.amount, 0);
  return {
    totalBilled: billed,
    totalCollected: collected,
    totalPending: pending,
    collectionRate: billed === 0 ? 0 : Math.round((collected / billed) * 100),
    flatCount: invoices.length,
    paidCount,
    pendingCount: invoices.length - paidCount,
    societyExpenses: expenseTotal,
  };
}

export function buildMockTransactions(): RecentTransaction[] {
  const txns: RecentTransaction[] = invoices
    .filter((inv) => inv.paidAt)
    .map((inv) => ({
      id: `txn-${inv.id}`,
      flatNumber: inv.flatNumber,
      amount: inv.paidAmount,
      method: inv.paymentMethod ?? 'UPI',
      at: inv.paidAt ?? new Date().toISOString(),
      direction: 'in' as const,
      label: `${inv.periodLabel} dues`,
    }));
  for (const exp of expenses) {
    txns.push({
      id: `txn-${exp.id}`,
      flatNumber: '—',
      amount: exp.amount,
      method: exp.category,
      at: exp.spentAt,
      direction: 'out',
      label: exp.description,
    });
  }
  return txns.sort((a, b) => new Date(b.at).getTime() - new Date(a.at).getTime());
}

export const mockInvoices = invoices;
export const mockProofs = proofs;
export const mockExpenses = expenses;
export const mockTickets = tickets;
export { invoiceTotal, PEOPLE, CURRENT_PERIOD };
