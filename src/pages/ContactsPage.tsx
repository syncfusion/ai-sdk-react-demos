import { useState } from 'react';
import { ButtonComponent } from '@syncfusion/ej2-react-buttons';
import { AddContactDialog } from '../components/AddContactDialog';
import { Avatar } from '../components/Nav';
import { RecipientStatusLabel } from '../components/RecipientStatusLabel';
import { useBanking } from '../context/BankingContext';
import { useToast } from '../context/ToastContext';

export function ContactsPage({ onSend }: { onSend: () => void }) {
  const { recipients, addContact, selectRecipient } = useBanking();
  const toast = useToast();
  const [adding, setAdding] = useState(false);
  return (
    <div className="page">
      <div className="page-title head-row">
        <div><h1>Contacts</h1><p className="muted">{recipients.length} saved contacts. Pick one to send money.</p></div>
        <ButtonComponent isPrimary={true} iconCss="e-icons e-plus" onClick={() => setAdding(true)}>New Contact</ButtonComponent>
      </div>
      <ul className="card contact-list" tabIndex={0} aria-label="Saved contacts">
        {recipients.map((r) => (
          <li key={r.id} className="contact-row">
            <Avatar initials={r.initials} />
            <div className="contact-info"><strong>{r.name}</strong><small className="muted">{r.masked}</small><RecipientStatusLabel status={r.status} /></div>
            <ButtonComponent cssClass="e-outline e-small" aria-label={`Send money to ${r.name}`} onClick={() => { selectRecipient(r.id); onSend(); }}>Send</ButtonComponent>
          </li>
        ))}
      </ul>
      <AddContactDialog open={adding} onClose={() => setAdding(false)} onSave={(n, a) => { const c = addContact(n, a); setAdding(false); toast(`${c.name} added to contacts`); }} />
    </div>
  );
}
