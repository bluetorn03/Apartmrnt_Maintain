import type { PaymentReminderMessage } from '../types';
import { formatDate, formatINR } from './format';

export function draftReminder(msg: {
  recipientName: string;
  societyName: string;
  flatNumber: string;
  amountDue: number;
  dueDate: string;
  periodLabel: string;
  variant: number;
}): string {
  const due = formatINR(msg.amountDue);
  const date = formatDate(msg.dueDate);
  const first = msg.recipientName.split(' ')[0] || 'Resident';

  switch (msg.variant % 3) {
    case 0:
      return (
        `Hi ${first}, a gentle reminder from ${msg.societyName}. ` +
        `Your ${msg.periodLabel} dues for Flat ${msg.flatNumber} of ${due} were due on ${date}. ` +
        `Kindly clear the payment at your earliest convenience to avoid late charges. ` +
        `Thank you! — Society Office`
      );
    case 1:
      return (
        `Dear ${first}, Flat ${msg.flatNumber} (${msg.societyName}) has a pending ` +
        `${msg.periodLabel} payment of ${due} (due ${date}). ` +
        `Please pay via the SocietySaathi app UPI QR or share your UTR once done. ` +
        `Regards, Accounts Team`
      );
    default:
      return (
        `Reminder: ${msg.periodLabel} dues of ${due} for Flat ${msg.flatNumber} ` +
        `were due on ${date}. ${msg.societyName} requests prompt payment to keep ` +
        `the ledger clean. UPI QR is available in the app under Invoices. Thank you.`
      );
  }
}

export function whatsappShareUrl(phone: string, message: string): string {
  const digits = phone.replace(/\D/g, '');
  const normalized = digits.length === 10 ? `91${digits}` : digits;
  return `https://wa.me/${normalized}?text=${encodeURIComponent(message)}`;
}
