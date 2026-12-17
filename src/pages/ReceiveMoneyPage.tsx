import { ButtonComponent } from '@syncfusion/ej2-react-buttons';
import { QRCodeGeneratorComponent } from '@syncfusion/ej2-react-barcode-generator';
import { useBanking } from '../context/BankingContext';
import { useToast } from '../context/ToastContext';
import { copyText, shareText } from '../services/clipboardService';

export function ReceiveMoneyPage() {
  const { account } = useBanking();
  const toast = useToast();
  const rows: [string, string][] = [
    ['Account Holder', account.holder], ['Account Number', account.number], ['Bank Name', account.bank],
    ['Routing Number', account.routing], ['IFSC', account.ifsc], ['Account Type', account.type],
  ];
  const all = rows.map(([k, v]) => `${k}: ${v}`).join('\n');
  const copy = async (label: string, text: string) => {
    try { await copyText(text); toast(`${label} copied to clipboard`); } catch { toast('Unable to copy. Please copy manually.', 'error'); }
  };
  const share = async () => {
    try { const r = await shareText('Anchor account details', all); toast(r === 'shared' ? 'Details shared' : 'Sharing unavailable. Details copied instead.'); }
    catch (e) { if ((e as Error).name !== 'AbortError') toast('Unable to share or copy details.', 'error'); }
  };
  return (
    <div className="page">
      <div className="page-title"><h1>Receive Money</h1><p className="muted">Share your details or scan QR code to receive payments.</p></div>
      <section className="card receive-card" aria-labelledby="bank-h">
        <div className="receive-qr">
          <QRCodeGeneratorComponent id="qr" width="280px" height="280px" value={`ANCHOR-DEMO|${account.holder}|${account.number.replace(/ /g, '')}|${account.routing}|${account.ifsc}`} displayText={{ visibility: false }} />
          <p>Scan to pay <strong>{account.holder}</strong> instantly</p>
        </div>
        <div className="receive-info">
          <h2 id="bank-h" className="section-h">Bank Account Information</h2>
          <dl className="details">
            {rows.map(([k, v]) => (
              <div key={k} className="detail-row">
                <div><dt>{k}</dt><dd>{v}</dd></div>
                <button type="button" className="icon-btn" aria-label={`Copy ${k}`} onClick={() => copy(k, v)}><span className="e-icons e-copy" aria-hidden="true" /></button>
              </div>
            ))}
          </dl>
          <div className="actions">
            <ButtonComponent isPrimary={true} iconCss="e-icons e-export" onClick={share}>Share Details</ButtonComponent>
            <ButtonComponent cssClass="e-outline" iconCss="e-icons e-copy" onClick={() => copy('Account details', all)}>Copy Account Details</ButtonComponent>
          </div>
        </div>
      </section>
    </div>
  );
}
