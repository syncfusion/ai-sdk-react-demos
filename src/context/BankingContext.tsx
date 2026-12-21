import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';
import { initialAccount, localDateTime, recentDemoTransactions, isInHistoryWindow, recipients, type Account, type Recipient, type Transaction } from '../data/mockBankingData';
import { buildDebit, recipientTransferError, sortTx, validateTransfer, type TransferErrors, type TransferInput } from '../services/bankingService';

interface Banking {
  account: Account; recipients: Recipient[]; transactions: Transaction[];
  transfer: (i: TransferInput) => TransferErrors;
  addContact: (name: string, account: string) => Recipient;
  selectedRecipientId: string;
  selectRecipient: (id: string) => void;
}
const Ctx = createContext<Banking | null>(null);

export function BankingProvider({ children }: { children: ReactNode }) {
  const [account, setAccount] = useState(initialAccount);
  const [transfers, setTransfers] = useState<Transaction[]>([]);
  const today = localDateTime(new Date()).slice(0, 10);
  const transactions = useMemo(() => sortTx([
    ...transfers.filter((tx) => isInHistoryWindow(tx.date, today)),
    ...recentDemoTransactions(today),
  ]), [today, transfers]);
  const [contacts, setContacts] = useState(recipients);
  const [selectedRecipientId, selectRecipient] = useState('new');
  const addContact = useCallback((name: string, acct: string) => {
    const digits = acct.replace(/\s/g, '');
    const c: Recipient = {
      id: `r${Date.now()}`, name, account: acct,
      initials: name.split(/\s+/).map((w) => w[0]).join('').slice(0, 2).toUpperCase(),
      masked: `**** ${digits.slice(-4)}`,
    };
    setContacts((l) => [c, ...l]);
    return c;
  }, []);
  const transfer = useCallback((i: TransferInput) => {
    const errors = validateTransfer(i, account.balance);
    if (Object.keys(errors).length) return errors;
    const recipientError = recipientTransferError(i.account, contacts);
    if (recipientError) return { account: recipientError };
    const tx = buildDebit(i);
    setAccount((a) => ({ ...a, balance: Math.round((a.balance + tx.amount) * 100) / 100 }));
    setTransfers((t) => [tx, ...t]);
    return {};
  }, [account.balance, contacts]);
  const value = useMemo(() => ({ account, recipients: contacts, transactions, transfer, addContact, selectedRecipientId, selectRecipient }), [account, contacts, transactions, transfer, addContact, selectedRecipientId]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
export function useBanking() {
  const c = useContext(Ctx);
  if (!c) throw new Error('useBanking must be used within BankingProvider');
  return c;
}
