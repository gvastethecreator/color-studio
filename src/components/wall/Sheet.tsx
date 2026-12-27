import { useWords } from '@/Language';
import { useLayoutEffect, useRef, type ReactNode } from 'react';
import { useWall } from '@/hooks/use-wall';
import { Icon } from './Controls';
export function Sheet({
  title,
  actions,
  children,
}: {
  title: string;
  actions?: ReactNode;
  children: ReactNode;
}) {
  const { word } = useWords();

  const { show } = useWall(),
    box = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const prev = document.activeElement;
    box.current?.focus();
    return () => {
      if (prev instanceof HTMLElement) prev.focus();
    };
  }, []);
  return (
    <div
      className="sheet"
      tabIndex={-1}
      ref={box}
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onKeyDown={(e) => {
        if (e.key !== 'Tab') return;
        const all = Array.from(
          box.current!.querySelectorAll<HTMLElement>('input,button,textarea,select'),
        ).filter((el) => el.offsetWidth && !el.matches(':disabled'));
        if (e.shiftKey && [box.current, all[0]].includes(document.activeElement as HTMLElement)) {
          e.preventDefault();
          all.at(-1)?.focus();
        } else if (!e.shiftKey && document.activeElement === all.at(-1)) {
          e.preventDefault();
          all[0]?.focus();
        }
      }}
    >
      <div className="sb">
        <h2>{title}</h2>
        {actions}
        <button className="ib" aria-label={word('Close')} onClick={() => show(null)}>
          <Icon d="M5 5l14 14M19 5 5 19" />
        </button>
      </div>
      {children}
    </div>
  );
}
