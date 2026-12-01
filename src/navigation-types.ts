import type { HelpdeskTicket, Invoice, UserRole } from './types';

export type TabParamList = {
  Home: undefined;
  Invoices: undefined;
  Admin: undefined;
  Help: undefined;
  Profile: undefined;
};

export type RootStackParamList = {
  Login: undefined;
  Main: undefined;
  InvoiceDetail: { invoiceId: string };
  TicketDetail: { ticketId: string };
  AdminVerifications: undefined;
  Reminders: { role?: UserRole };
};

export type InvoiceWithTotal = Invoice & { total: number };
export type TicketWithMeta = HelpdeskTicket;
