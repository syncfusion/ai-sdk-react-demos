import { useState } from 'react';
import { ButtonComponent } from '@syncfusion/ej2-react-buttons';
import { TextBoxComponent, NumericTextBoxComponent } from '@syncfusion/ej2-react-inputs';
import { DialogComponent } from '@syncfusion/ej2-react-popups';
import { AddContactDialog } from '../components/AddContactDialog';
import { Avatar } from '../components/Nav';
import { RecipientStatusLabel } from '../components/RecipientStatusLabel';
import { useBanking } from '../context/BankingContext';
import { useToast } from '../context/ToastContext';
import { fmt, validateTransfer, type TransferErrors } from '../services/bankingService';

export function SendMoneyPage({ onDone }: { onDone: () => void }) {
  const { account, recipients, transfer, addContact, selectedRecipientId, selectRecipient } = useBanking();
  const toast = useToast();
  const sel = selectedRecipientId;
  const init = recipients.find((x) => x.id === sel);
  const [acct, setAcct] = useState(init?.account ?? '');
  const [name, setName] = useState(init?.name ?? '');
  const [adding, setAdding] = useState(false);
  const [amount, setAmount] = useState<number | null>(null);
  const [note, setNote] = useState('');
  const [errors, setErrors] = useState<TransferErrors>({});
  const [confirm, setConfirm] = useState(false);
  

  const pick = (id: string, found = recipients.find((x) => x.id === id)) => {
    selectRecipient(id); setErrors({});
    const r = found;
    setAcct(r ? r.account : ''); setName(r ? r.name : '');
  };
  const input = { account: acct, name, amount, note };
  const setAmt = (v: number | null) => setAmount(v);
  const onContinue = () => {
    const e = validateTransfer(input, account.balance);
    setErrors(e);
    if (!Object.keys(e).length) setConfirm(true);
  };
  const onConfirm = () => {
    const e = transfer(input);
    setConfirm(false);
    if (Object.keys(e).length) { setErrors(e); toast(e.account ?? 'Transfer failed. Please review the form.', 'error'); return; }
    toast(`${fmt(amount ?? 0)} sent to ${name.trim()}`);
    onDone();
  };
  const buttons = [
    { buttonModel: { content: 'Confirm Transfer', isPrimary: true }, click: onConfirm },
    { buttonModel: { content: 'Cancel' }, click: () => setConfirm(false) },
  ];

  return (
    <div className="page">
      <div className="page-title"><h1>Send Money</h1><p className="muted">Transfer funds instantly to any account.</p></div>
      <div className="two-col">
        <section aria-labelledby="rr-h" className="recipients-wrap">
          <h2 id="rr-h" className="section-h">Recent Recipients</h2>
          <div className="recipients" role="radiogroup" aria-labelledby="rr-h">
            <button type="button" className="recipient" onClick={() => setAdding(true)}>
              <span className="avatar avatar-lg dashed"><span className="e-icons e-plus" aria-hidden="true" /></span><strong>New Contact</strong><small>Add details</small>
            </button>
            {recipients.map((r) => (
              <button key={r.id} type="button" role="radio" aria-checked={sel === r.id} className={`recipient${sel === r.id ? ' active' : ''}`} onClick={() => pick(r.id)}>
                <Avatar initials={r.initials} size="lg" /><strong>{r.name}</strong><RecipientStatusLabel status={r.status} /><small>{r.masked}</small>
              </button>
            ))}
          </div>
        </section>
        <form className="card form" noValidate onSubmit={(e) => { e.preventDefault(); onContinue(); }}>
          <div className="field">
            <label htmlFor="acct">Recipient Account or Mobile Number</label>
            <TextBoxComponent id="acct" placeholder="Enter account or mobile number" value={acct} input={(a: { value?: string }) => setAcct(a.value ?? '')} htmlAttributes={{ 'aria-describedby': 'acct-err', 'aria-invalid': String(!!errors.account), inputmode: 'text' }} />
            <span id="acct-err" className="err" role="alert">{errors.account}</span>
          </div>
          <div className="field">
            <label htmlFor="rname">Recipient Full Name</label>
            <TextBoxComponent id="rname" placeholder="Enter full name" value={name} input={(a: { value?: string }) => setName(a.value ?? '')} htmlAttributes={{ 'aria-describedby': 'name-err', 'aria-invalid': String(!!errors.name) }} />
            <span id="name-err" className="err" role="alert">{errors.name}</span>
          </div>
          <div className="field">
            <label htmlFor="amount">Transfer Amount</label>
            <NumericTextBoxComponent id="amount" format="c2" currency="USD" min={0} step={1} decimals={2} validateDecimalOnType={true} placeholder="$0.00" value={amount as number} change={(a: { value?: number | null }) => setAmount(a.value ?? null)} htmlAttributes={{ 'aria-describedby': 'amt-err', 'aria-invalid': String(!!errors.amount) }} />
            <div className="amt-meta">
              <small className="muted">Available balance: {fmt(account.balance)}</small>
              <span className="shortcuts">
                <ButtonComponent type="button" cssClass="e-small e-outline" onClick={() => setAmt(Math.min(Math.round(((amount ?? 0) + 100) * 100) / 100, account.balance))}>+$100</ButtonComponent>
                <ButtonComponent type="button" cssClass="e-small e-outline" onClick={() => setAmt(account.balance)}>MAX</ButtonComponent>
              </span>
            </div>
            <span id="amt-err" className="err" role="alert">{errors.amount}</span>
          </div>
          <div className="field">
            <label htmlFor="note">Note / Description (optional)</label>
            <TextBoxComponent id="note" placeholder="What's this for?" value={note} input={(a: { value?: string }) => setNote(a.value ?? '')} />
          </div>
          <p className="security"><span className="e-icons e-lock" aria-hidden="true" /> Transfers are encrypted and protected. This is a demo; no real money moves.</p>
          <ButtonComponent type="submit" isPrimary={true} cssClass="e-block btn-lg">Continue</ButtonComponent>
        </form>
      </div>
      <AddContactDialog open={adding} onClose={() => setAdding(false)} onSave={(n, a) => { const c = addContact(n, a); pick(c.id, c); setAdding(false); toast(`${c.name} added to contacts`); }} />
      <DialogComponent header="Confirm Transfer" visible={confirm} isModal={true} showCloseIcon={true} width="min(400px, 92vw)" target="body" close={() => setConfirm(false)} buttons={buttons}>
        <dl className="confirm-list">
          <dt>To</dt><dd>{name.trim()}</dd>
          <dt>Account</dt><dd>{acct.trim()}</dd>
          <dt>Amount</dt><dd><strong>{fmt(amount ?? 0)}</strong></dd>
          {note.trim() && (<><dt>Note</dt><dd>{note.trim()}</dd></>)}
        </dl>
      </DialogComponent>
    </div>
  );
}
