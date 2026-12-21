import { createContext, useCallback, useContext, useRef, type ReactNode } from 'react';
import { ToastComponent } from '@syncfusion/ej2-react-notifications';

type Kind = 'success' | 'error';
const Ctx = createContext<(msg: string, kind?: Kind) => void>(() => undefined);
export const useToast = () => useContext(Ctx);

export function ToastProvider({ children }: { children: ReactNode }) {
  const ref = useRef<ToastComponent>(null);
  const show = useCallback((content: string, kind: Kind = 'success') => {
    ref.current?.show({ content, cssClass: kind === 'success' ? 'e-toast-success' : 'e-toast-danger', timeOut: 3500 });
  }, []);
  return (
    <Ctx.Provider value={show}>
      {children}
      <ToastComponent ref={ref} position={{ X: 'Center', Y: 'Top' }} showCloseButton={true} target="body" />
    </Ctx.Provider>
  );
}
