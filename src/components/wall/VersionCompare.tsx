import { useWords } from '@/Language';
import { useState, type ReactNode } from 'react';
import { Context, useWall } from '@/hooks/use-wall';
import { vars } from './Controls';
export function VersionCompare({ children }: { children: ReactNode }) {
  const { word } = useWords();

  const ctx = useWall(),
    { old, s, compare, view } = ctx,
    [cut, set] = useState(50);
  const snap = s.playground.snapshots[compare ?? -1];
  return (
    <div className="stg">
      {children}
      {old && snap && (
        <div className="over" style={vars({ '--x': cut + '%' })}>
          <div inert>
            <Context.Provider
              value={{
                ...ctx,
                old: undefined,
                wall: old,
                view: { ...view, playground: { ...view.playground, ...snap.design } },
              }}
            >
              {children}
            </Context.Provider>
          </div>
          <input
            type="range"
            min="0"
            max="100"
            value={cut}
            aria-label={word('Compare versions')}
            onChange={(e) => set(+e.target.value)}
          />
          <b className="t1">{snap.name}</b>
          <b className="t2">{word('Now')}</b>
        </div>
      )}
    </div>
  );
}
