import { Toast } from '@base-ui/react/toast';
import type { ReactNode } from 'react';
export const toastManager = Toast.createToastManager();
function Notices() {
  const { toasts } = Toast.useToastManager();
  return (
    <Toast.Portal>
      <Toast.Viewport>
        {toasts.slice(0, 1).map((t) => (
          <Toast.Root className="toast" key={t.id} toast={t}>
            <Toast.Description />
            {t.actionProps && <Toast.Action className="ln" />}
          </Toast.Root>
        ))}
      </Toast.Viewport>
    </Toast.Portal>
  );
}
export function ToastProvider({ children }: { children: ReactNode }) {
  return (
    <Toast.Provider toastManager={toastManager} timeout={2200}>
      {children}
      <Notices />
    </Toast.Provider>
  );
}
