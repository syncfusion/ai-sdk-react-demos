import { useEffect, useState } from 'react';
import { TextBoxComponent } from '@syncfusion/ej2-react-inputs';
import { DialogComponent } from '@syncfusion/ej2-react-popups';

interface Props { open: boolean; onClose: () => void; onSave: (name: string, account: string) => void; }

export function AddContactDialog({ open, onClose, onSave }: Props) {
  const [name, setName] = useState('');
  const [acct, setAcct] = useState('');
  const [errs, setErrs] = useState<{ name?: string; acct?: string }>({});
  useEffect(() => { if (open) { setName(''); setAcct(''); setErrs({}); } }, [open]);
  const save = () => {
    const e: { name?: string; acct?: string } = {};
    if (!name.trim()) e.name = 'Enter the contact name.';
    if (acct.replace(/\D/g, '').length < 8) e.acct = 'Enter a valid account or mobile number (8+ digits).';
    setErrs(e);
    if (!e.name && !e.acct) onSave(name.trim(), acct.trim());
  };
  return (
    <DialogComponent header="New Contact" visible={open} isModal={true} showCloseIcon={true} width="min(400px, 92vw)" target="body" close={onClose}
      buttons={[{ buttonModel: { content: 'Save Contact', isPrimary: true }, click: save }, { buttonModel: { content: 'Cancel' }, click: onClose }]}>
      <div className="field">
        <label htmlFor="nc-name">Full Name</label>
        <TextBoxComponent id="nc-name" placeholder="Enter full name" value={name} input={(a: { value?: string }) => setName(a.value ?? '')} htmlAttributes={{ 'aria-describedby': 'nc-name-err', 'aria-invalid': String(!!errs.name) }} />
        <span id="nc-name-err" className="err" role="alert">{errs.name}</span>
      </div>
      <div className="field">
        <label htmlFor="nc-acct">Account or Mobile Number</label>
        <TextBoxComponent id="nc-acct" placeholder="Enter account or mobile number" value={acct} input={(a: { value?: string }) => setAcct(a.value ?? '')} htmlAttributes={{ 'aria-describedby': 'nc-acct-err', 'aria-invalid': String(!!errs.acct) }} />
        <span id="nc-acct-err" className="err" role="alert">{errs.acct}</span>
      </div>
    </DialogComponent>
  );
}
