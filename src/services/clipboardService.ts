export async function copyText(text: string): Promise<void> {
  if (navigator.clipboard?.writeText) return navigator.clipboard.writeText(text);
  throw new Error('Clipboard API unavailable');
}
export const canShare = () => typeof navigator.share === 'function';
export async function shareText(title: string, text: string): Promise<'shared' | 'copied'> {
  if (canShare()) { await navigator.share({ title, text }); return 'shared'; }
  await copyText(text);
  return 'copied';
}
