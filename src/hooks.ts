import { useCallback, useEffect, useState } from 'react';

export type PageId = 'home' | 'send' | 'receive' | 'history' | 'contacts';
export const pages: { id: PageId; path: string; label: string; short: string; icon: string }[] = [
  { id: 'home', path: '/', label: 'Home', short: 'Home', icon: 'e-icons e-home' },
  { id: 'send', path: '/send', label: 'Send Money', short: 'Send', icon: 'e-icons e-export' },
  { id: 'receive', path: '/receive', label: 'Receive Money', short: 'Receive', icon: 'e-icons e-import' },
  { id: 'contacts', path: '/contacts', label: 'Contacts', short: 'Contacts', icon: 'e-icons e-user' },
  { id: 'history', path: '/history', label: 'Transaction History', short: 'History', icon: 'e-icons e-clock' },
];
const find = (p: string) => pages.find((x) => x.path === p) ?? pages[0];

export function useRoute() {
  const [page, setPage] = useState(() => find(location.pathname.replace(/\/$/, '') || '/'));
  useEffect(() => {
    const on = () => setPage(find(location.pathname.replace(/\/$/, '') || '/'));
    addEventListener('popstate', on);
    return () => removeEventListener('popstate', on);
  }, []);
  const navigate = useCallback((id: PageId) => {
    const p = pages.find((x) => x.id === id) ?? pages[0];
    if (location.pathname !== p.path) history.pushState(null, '', p.path);
    setPage(p);
    window.scrollTo(0, 0);
  }, []);
  return { page, navigate };
}
