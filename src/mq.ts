import { useEffect, useState } from 'react';
export function useMediaQuery(q: string) {
  const [m, setM] = useState(() => matchMedia(q).matches);
  useEffect(() => {
    const l = matchMedia(q); const on = () => setM(l.matches);
    on(); l.addEventListener('change', on);
    return () => l.removeEventListener('change', on);
  }, [q]);
  return m;
}
