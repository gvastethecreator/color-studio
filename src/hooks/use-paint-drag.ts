import { useRef, type PointerEvent } from 'react';
import { useWall } from './use-wall';
import type { Cell, Target } from '@/lib/wall';
import type { PlaygroundRole, ThemeMode } from '@/types/studio';
export function usePaintDrag() {
  const { wall, side, gradient, give, color } = useWall();
  const drag = useRef<{
    start: Cell;
    x: number;
    y: number;
    path: Cell[];
    ghost?: HTMLElement;
    over?: HTMLElement;
  } | null>(null);
  const block = useRef(false);
  function end() {
    const d = drag.current;
    d?.ghost?.remove();
    d?.over?.removeAttribute('data-to');
    drag.current = null;
  }
  function move(e: PointerEvent) {
    const d = drag.current;
    if (!d || (!d.ghost && Math.hypot(e.clientX - d.x, e.clientY - d.y) < 6)) return;
    if (!d.ghost) {
      d.ghost = document.createElement('div');
      d.ghost.className = 'ghost';
      d.ghost.style.background = color(d.start.hex);
      document.body.append(d.ghost);
    }
    const el = document.elementFromPoint(e.clientX, e.clientY);
    const key = el?.closest<HTMLElement>('[data-cell]')?.dataset.cell,
      c = key && wall.lookup.get(key);
    if (c && d.path.at(-1) !== c && d.path.length < 8) d.path.push(c);
    d.ghost.style.transform = 'translate(' + e.clientX + 'px,' + e.clientY + 'px)';
    d.over?.removeAttribute('data-to');
    d.over = el?.closest<HTMLElement>('[data-target],[data-color-role]') ?? undefined;
    d.over?.setAttribute('data-to', '');
  }
  return {
    onPointerDown(e: PointerEvent) {
      block.current = false;
      if (!e.isPrimary || e.button !== 0 || (e.pointerType === 'touch' && side !== 'Gradient'))
        return;
      const el = (e.target as Element).closest<HTMLElement>('[data-cell]');
      if (!el) return;
      const start = wall.lookup.get(el.dataset.cell!)!;
      el.setPointerCapture(e.pointerId);
      drag.current = { x: e.clientX, y: e.clientY, start, path: [start] };
    },
    onPointerMove: move,
    onPointerCancel: end,
    onLostPointerCapture: end,
    onPointerUp(e: PointerEvent) {
      move(e);
      const d = drag.current;
      end();
      if (!d?.ghost) return;
      block.current = true;
      if (d.over?.dataset.target) give(JSON.parse(d.over.dataset.target) as Target, d.start);
      else if (d.over?.dataset.colorRole)
        give(
          {
            kind: 'role',
            mode: d.over.closest<HTMLElement>('[data-mode]')!.dataset.mode as ThemeMode,
            role: d.over.dataset.colorRole as PlaygroundRole,
          },
          d.start,
        );
      else if (
        d.path.length > 1 &&
        document.elementFromPoint(e.clientX, e.clientY)?.closest('[data-cell]')
      )
        gradient(d.path);
    },
    onClickCapture(e: React.MouseEvent) {
      if (block.current && e.detail) {
        e.stopPropagation();
        block.current = false;
      }
    },
  };
}
