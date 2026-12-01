export type UserRole = 'admin' | 'owner' | 'tenant';

export type User = {
  id: string;
  name: string;
  phone: string;
  email: string;
  role: UserRole;
  flatNumber: string;
  block: string;
};

export type InvoiceKind = 'rent' | 'maintenance' | 'both';

export type InvoiceStatus = 'pending' | 'submitted' | 'paid' | 'overdue';

export type InvoiceLineItem = {
  label: string;
  amount: number;
};

export type Invoice = {
  id: string;
  flatNumber: string;
  block: string;
  ownerName: string;
  tenantName: string;
  kind: InvoiceKind;
  periodLabel: string;
  dueDate: string;
  rentAmount: number;
  maintenanceAmount: number;
  lateFee: number;
  status: InvoiceStatus;
  paidAmount: number;
  paidAt: string | null;
  paymentMethod: string | null;
  utrNumber: string | null;
};

export type PaymentProof = {
  id: string;
  invoiceId: string;
  flatNumber: string;
  paidBy: string;
  amount: number;
  utrNumber: string;
  receiptImage: string | null;
  status: 'pending' | 'approved' | 'rejected';
  note: string;
  submittedAt: string;
  reviewedAt: string | null;
  reviewNote: string | null;
};

export type SocietyExpense = {
  id: string;
  category: string;
  description: string;
  amount: number;
  spentBy: string;
  spentAt: string;
};

export type TicketStatus = 'open' | 'in_progress' | 'resolved';

export type HelpdeskTicket = {
  id: string;
  title: string;
  category: string;
  description: string;
  flatNumber: string;
  raisedBy: string;
  photoUri: string | null;
  status: TicketStatus;
  priority: 'low' | 'medium' | 'high';
  createdAt: string;
  updates: Array<{ at: string; by: string; message: string }>;
};

export type PaymentReminderMessage = {
  id: string;
  flatNumber: string;
  recipientName: string;
  phone: string;
  invoiceId: string;
  amountDue: number;
  dueDate: string;
  draft: string;
};

export type DashboardSummary = {
  totalBilled: number;
  totalCollected: number;
  totalPending: number;
  collectionRate: number;
  flatCount: number;
  paidCount: number;
  pendingCount: number;
  societyExpenses: number;
};

export type RecentTransaction = {
  id: string;
  flatNumber: string;
  amount: number;
  method: string;
  at: string;
  direction: 'in' | 'out';
  label: string;
};

export type LoginResult = {
  user: User;
  otpRequired: boolean;
};
