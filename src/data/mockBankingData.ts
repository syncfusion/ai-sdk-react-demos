export type TxType = 'credit' | 'debit';
export interface Account { holder: string; number: string; masked: string; balance: number; status: 'Active'; bank: string; routing: string; ifsc: string; type: string; }
export type RecipientStatus = "Ready" | "Blocked" | "Bank unavailable" | "Account closed" | "Verification required";
export interface Recipient { status?: RecipientStatus; id: string; name: string; initials: string; account: string; masked: string; }
export interface Transaction { id: string; name: string; description: string; amount: number; type: TxType; date: string; status: 'Settled' | 'Pending'; icon: string; }

export const initialAccount: Account = {
  holder: 'Alex Morgan', number: '4582 9910 3821 7740', masked: '**** 4582', balance: 72650, status: 'Active',
  bank: 'Anchor Precision Bank', routing: '021000089', ifsc: 'ANC0098241', type: 'Personal Checking',
};
export const recipients: Recipient[] = [
  { id: 'r1', name: 'Sarah J.', initials: 'SJ', account: '5521 8830 1142 9087', masked: '**** 9087' },
  { id: 'r2', status: 'Blocked', name: 'David C.', initials: 'DC', account: '7730 2291 6405 3312', masked: '**** 3312' },
  { id: 'r3', status: 'Bank unavailable', name: 'Emma W.', initials: 'EW', account: '6104 7788 2093 5541', masked: '**** 5541' },
  ...([
    ['Michael S.', '3310 4472 9981 2046'], ['Olivia B.', '8842 1096 7753 1180', 'Account closed'], ['Liam K.', '2297 6630 4415 7721', 'Verification required'],
    ['Sophia R.', '9012 3345 6678 4093'], ['Noah P.', '4471 8820 1936 5527', 'Blocked'], ['Ava T.', '1186 5509 3347 8812', 'Bank unavailable'],
    ['Ethan H.', '6623 9014 8820 3305'], ['Mia L.', '7745 2208 1163 9940'], ['Lucas M.', '5098 3371 6642 2718'],
    ['Isabella D.', '3829 7714 0095 6603'], ['James F.', '2210 9946 5583 7074'], ['Charlotte G.', '8167 4402 3319 1259'],
  ] as [string, string, RecipientStatus?][]).map(([name, account, status], i): Recipient => ({
    id: `r${i + 4}`, name, account, status,
    initials: name.split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase(),
    masked: `**** ${account.slice(-4)}`,
  })),
];
// Demo data only. Dates are local-time ISO strings.
const transactionExamples: Omit<Transaction, "id" | "date">[] = [
  { name: 'Whole Foods Market', description: 'Groceries', amount: -84.2, type: 'debit', status: 'Settled', icon: 'e-icons e-folder' },
  { name: 'Uber Technologies', description: 'Ride share', amount: -24.5, type: 'debit', status: 'Pending', icon: 'e-icons e-location' },
  { name: 'ACME Corp', description: 'Payroll Direct Deposit', amount: 3450, type: 'credit', status: 'Settled', icon: 'e-icons e-import' },
  { name: 'Coffee Roasters', description: 'Coffee', amount: -6.75, type: 'debit', status: 'Settled', icon: 'e-icons e-bookmark' },
  { name: 'Michael S.', description: 'Transfer from Michael S.', amount: 120, type: 'credit', status: 'Settled', icon: 'e-icons e-user' },
  { name: 'Netflix Digital', description: 'Netflix Subscription', amount: -19.99, type: 'debit', status: 'Settled', icon: 'e-icons e-play' },
  { name: 'Shell Gasoline', description: 'Fuel', amount: -45, type: 'debit', status: 'Settled', icon: 'e-icons e-chart-bar' },
];

export function localDateTime(date: Date) {
  return new Date(date.getTime() - date.getTimezoneOffset() * 60_000).toISOString().slice(0, 19);
}

export function recentDemoTransactions(today: string): Transaction[] {
  const start = new Date(`${today}T00:00:00`);
  return Array.from({ length: 30 }, (_, daysAgo) => {
    const example = transactionExamples[daysAgo % transactionExamples.length];
    const date = new Date(start);
    date.setDate(date.getDate() - daysAgo);
    date.setHours(daysAgo === 0 ? 0 : 9 + daysAgo % 8, daysAgo === 0 ? 0 : (daysAgo * 13) % 60);
    return { ...example, id: `demo-${daysAgo}`, date: localDateTime(date) };
  });
}

export function isInHistoryWindow(date: string, today: string) {
  const start = new Date(`${today}T00:00:00`);
  start.setDate(start.getDate() - 29);
  const day = date.slice(0, 10);
  return day >= localDateTime(start).slice(0, 10) && day <= today;
}
