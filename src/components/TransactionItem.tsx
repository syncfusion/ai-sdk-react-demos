import type { Transaction } from '../data/mockBankingData';
import { dateTime, fmtSigned, shortDate } from '../services/bankingService';

export function TransactionItem({ tx, detailed = false }: { tx: Transaction; detailed?: boolean }) {
  const credit = tx.type === 'credit';
  return (
    <div className="tx-row">
      <span className={`tx-icon ${credit ? 'credit' : 'debit'}`}><span className={tx.icon} aria-hidden="true" /></span>
      <div className="tx-main">
        <strong>{tx.name}</strong>
        <small>{tx.description} · {detailed ? dateTime(tx.date) : shortDate(tx.date)}</small>
      </div>
      <div className="tx-side">
        <strong className={credit ? 'amt-credit' : 'amt-debit'}>
          <span className="sr-only">{credit ? 'Credit ' : 'Debit '}</span>{fmtSigned(tx.amount)}
        </strong>
        {detailed && <small className={`status ${tx.status.toLowerCase()}`}>{tx.status}</small>}
      </div>
    </div>
  );
}
