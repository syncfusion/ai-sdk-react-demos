import { localDateTime, type Recipient, type RecipientStatus, type Transaction } from '../data/mockBankingData';

export const fmt = (n: number) => n.toLocaleString('en-US', { style: 'currency', currency: 'USD' });
export const fmtSigned = (n: number) => (n < 0 ? '-' : '+') + fmt(Math.abs(n));
export const sortTx = (t: Transaction[]) => [...t].sort((a, b) => b.date.localeCompare(a.date));
export const dayKey = (d: string) => d.slice(0, 10);
export const dayLabel = (d: string) => new Date(d).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
export const dateTime = (d: string) => new Date(d).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });
export const shortDate = (d: string) => new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

export const summarize = (t: Transaction[]) => {
  const cents = (f: (x: Transaction) => boolean) => t.filter(f).reduce((s, x) => s + Math.round(Math.abs(x.amount) * 100), 0) / 100;
  return { inflow: cents((x) => x.type === 'credit'), outflow: cents((x) => x.type === 'debit') };
};

export interface TransferInput { account: string; name: string; amount: number | null; note: string; }
export type TransferErrors = Partial<Record<'account' | 'name' | 'amount', string>>;

export function validateTransfer(i: TransferInput, balance: number): TransferErrors {
  const e: TransferErrors = {};
  const acct = i.account.trim();
  if (!acct) e.account = 'Account or mobile number is required.';
  else if (!/^[\d\s*+-]{7,24}$/.test(acct)) e.account = 'Enter a valid account or mobile number.';
  if (!i.name.trim()) e.name = 'Recipient name is required.';
  if (i.amount === null || i.amount === undefined || Number.isNaN(i.amount)) e.amount = 'Amount is required.';
  else if (i.amount <= 0) e.amount = 'Amount must be greater than $0.00.';
  else if (Math.round(i.amount * 100) > Math.round(balance * 100)) e.amount = 'Amount exceeds your available balance.';
  return e;
}

const recipientErrors: Record<Exclude<RecipientStatus, 'Ready'>, string> = {
  Blocked: 'This recipient is blocked. No money was sent.',
  'Bank unavailable': 'The recipient’s bank is temporarily unavailable. Try again later.',
  'Account closed': 'The recipient’s account is closed. Ask for updated bank details.',
  'Verification required': 'Verify this recipient’s bank details before sending money.',
};

export function recipientTransferError(account: string, recipients: Recipient[]) {
  const normalize = (value: string) => value.replace(/[\s()-]/g, '').toLowerCase();
  const recipient = recipients.find((r) => r.status && r.status !== 'Ready' && normalize(r.account) === normalize(account));
  return recipient?.status && recipient.status !== 'Ready' ? recipientErrors[recipient.status] : undefined;
}

export function buildDebit(i: TransferInput): Transaction {
  return {
    id: `t${Date.now()}`, name: i.name.trim(), description: i.note.trim() || 'Money transfer',
    amount: -Math.round((i.amount ?? 0) * 100) / 100, type: 'debit', date: localDateTime(new Date()),
    status: 'Settled', icon: 'e-icons e-export',
  };
}
