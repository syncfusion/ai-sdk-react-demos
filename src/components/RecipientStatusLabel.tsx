import type { RecipientStatus } from '../data/mockBankingData';

const statusClass: Record<RecipientStatus, string> = {
  Ready: 'ready',
  Blocked: 'blocked',
  'Bank unavailable': 'unavailable',
  'Account closed': 'closed',
  'Verification required': 'verification',
};

export function RecipientStatusLabel({ status = 'Ready' }: { status?: RecipientStatus }) {
  return <small className={`recipient-status ${statusClass[status]}`}>{status}</small>;
}
