import { useMemo, useState } from 'react';
import { ChipListComponent, ChipsDirective, ChipDirective } from '@syncfusion/ej2-react-buttons';
import { TextBoxComponent } from '@syncfusion/ej2-react-inputs';
import { TransactionItem } from '../components/TransactionItem';
import { useBanking } from '../context/BankingContext';
import { dayKey, dayLabel, fmt, fmtSigned, summarize } from '../services/bankingService';

type Filter = 'All' | 'Credit' | 'Debit';

export function TransactionHistoryPage() {
  const { transactions } = useBanking();
  const [q, setQ] = useState('');
  const [filter, setFilter] = useState<Filter>('All');
  const totals = useMemo(() => summarize(transactions), [transactions]);
  const groups = useMemo(() => {
    const s = q.trim().toLowerCase();
    const list = transactions.filter((t) =>
      (filter === 'All' || t.type === filter.toLowerCase()) &&
      (!s || [t.name, t.description, fmtSigned(t.amount), String(Math.abs(t.amount))].some((x) => x.toLowerCase().includes(s))));
    const m = new Map<string, typeof list>();
    list.forEach((t) => m.set(dayKey(t.date), [...(m.get(dayKey(t.date)) ?? []), t]));
    return [...m.entries()];
  }, [transactions, q, filter]);

  return (
    <div className="page">
      <div className="page-title"><h1>Transaction History</h1><p className="muted">Inflows and outflows for the last 30 days.</p></div>
      <div className="history-col">
        <aside className="stack history-controls">
          <label htmlFor="search" className="sr-only">Search transactions</label>
          <TextBoxComponent id="search" type="search" placeholder="Search by merchant, note, or amount..." value={q} input={(a: { value?: string }) => setQ(a.value ?? '')} showClearButton={true} />
          <ChipListComponent id="filters" cssClass="filter-chips" selection="Single" selectedChips={[0]} aria-label="Filter transactions"
            click={(a: { text?: string }) => { if (a.text) setFilter(a.text as Filter); }}>
            <ChipsDirective>
              {(['All', 'Credit', 'Debit'] as Filter[]).map((f) => <ChipDirective key={f} text={f} />)}
            </ChipsDirective>
          </ChipListComponent>
          <div className="summary">
            <div className="card"><small className="muted">Total Inflow</small><strong className="amt-credit">{fmt(totals.inflow)}</strong></div>
            <div className="card"><small className="muted">Total Outflow</small><strong className="amt-debit">{fmt(totals.outflow)}</strong></div>
          </div>
        </aside>
        <div className="groups" aria-live="polite" tabIndex={0} role="region" aria-label="Transactions">
          {groups.length === 0 && <p className="card muted empty">No transactions match your search.</p>}
          {groups.map(([day, items]) => (
            <section key={day}>
              <h2 className="group-h">{dayLabel(items[0].date)}</h2>
              <div className="card tx-list">{items.map((t) => <TransactionItem key={t.id} tx={t} detailed />)}</div>
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}
