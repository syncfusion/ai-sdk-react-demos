import { useState } from 'react';
import { ButtonComponent } from '@syncfusion/ej2-react-buttons';
import { Avatar } from '../components/Nav';
import { TransactionItem } from '../components/TransactionItem';
import { useBanking } from '../context/BankingContext';
import { fmt } from '../services/bankingService';
import type { PageId } from '../hooks';

export function HomePage({ onNavigate }: { onNavigate: (id: PageId) => void }) {
  const { account, transactions } = useBanking();
  const [hidden, setHidden] = useState(false);
  const actions: { id: PageId; label: string; icon: string }[] = [
    { id: 'send', label: 'Send', icon: 'e-export' }, { id: 'receive', label: 'Receive', icon: 'e-import' }, { id: 'history', label: 'History', icon: 'e-clock' },
  ];
  return (
    <div className="page">
      <section className="welcome">
        <Avatar initials="AM" size="lg" />
        <div><small className="muted">Personal Account</small><h1>Hello, Alex</h1></div>
      </section>
      <div className="home-grid">
        <div className="stack">
          <section className="balance-card" aria-label="Account balance">
            <div className="bc-top">
              <span className="bc-label">Available Balance</span>
            </div>
            <div className="bc-amount">
              <strong aria-live="polite">{hidden ? '$ ••••••' : fmt(account.balance)}</strong>
              <button type="button" className="icon-btn light" aria-label={hidden ? 'Show balance' : 'Hide balance'} aria-pressed={hidden} onClick={() => setHidden((h) => !h)}>
                <span className={`e-icons ${hidden ? 'e-eye-slash' : 'e-eye'}`} aria-hidden="true" />
              </button>
            </div>
            <div className="bc-bottom">
              <span><span className="e-icons e-credit-card" aria-hidden="true" /> {account.masked}</span>
              <span className="active-status"><i aria-hidden="true" />{account.status}</span>
            </div>
          </section>
          <section aria-label="Quick actions" className="quick-actions">
            {actions.map((a) => (
              <button key={a.id} type="button" className="quick-action" onClick={() => onNavigate(a.id)}>
                <span className={`e-icons ${a.icon}`} aria-hidden="true" /><span>{a.label}</span>
              </button>
            ))}
          </section>
        </div>
        <section className="card" aria-labelledby="recent-h">
          <div className="card-head"><h2 id="recent-h">Recent Transactions</h2>
            <ButtonComponent cssClass="e-flat e-primary" onClick={() => onNavigate('history')}>See All</ButtonComponent></div>
          <div className="tx-list">{transactions.slice(0, 4).map((t) => <TransactionItem key={t.id} tx={t} />)}</div>
        </section>
      </div>
    </div>
  );
}
