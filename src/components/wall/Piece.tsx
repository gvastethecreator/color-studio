import { useWords } from '@/Language';
import type { ReactNode } from 'react';
import { useWall } from '@/hooks/use-wall';
import { PARTS } from '@/lib/art';
export function Piece({ part, children }: { part: string; children: ReactNode }) {
  const { term } = useWords();

  const { wall, held, choose, color } = useWall(),
    [a, i] = part.split('.'),
    target = { kind: 'art', part } as const;
  return (
    <g
      role="button"
      tabIndex={0}
      aria-label={term(PARTS[a as keyof typeof PARTS][Number(i)]![0])}
      data-target={JSON.stringify(target)}
      data-me={(held?.kind === 'art' && held.part === part) || undefined}
      fill={color(wall.art(part).hex)}
      onClick={() => choose(target)}
      onKeyDown={(e) => {
        if (['Enter', ' '].includes(e.key)) {
          e.preventDefault();
          choose(target, true);
        }
      }}
    >
      {children}
    </g>
  );
}
