export type UpiPaymentParams = {
  payeeUpiId: string;
  payeeName: string;
  amount: number;
  note: string;
  referenceId?: string;
};

function sanitize(value: string): string {
  return value.replace(/&/g, 'and').replace(/[?=%]/g, '').trim();
}

export function buildUpiUri(params: UpiPaymentParams): string {
  const qp = new URLSearchParams({
    pa: params.payeeUpiId,
    pn: sanitize(params.payeeName),
    am: params.amount.toFixed(2),
    cu: 'INR',
    tn: sanitize(params.note),
  });
  if (params.referenceId) qp.set('tr', sanitize(params.referenceId));
  return `upi://pay?${qp.toString()}`;
}

export function generateMockUTR(): string {
  const digits = Math.floor(Math.random() * 1_000_000_000_0)
    .toString()
    .padStart(10, '0');
  return `UTR${digits}`;
}
