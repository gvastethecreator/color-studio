import { useWords } from '@/Language';
import { useState } from 'react';
import { useWall } from '@/hooks/use-wall';
import { lch } from '@/lib/looks';
import { colorDistance, parseColorInput } from '@/lib/color-input';
import { pasted } from '@/lib/wall';
import { PAGE_MARK } from '@/lib/page-audit';
import { regeneratePalette } from '@/lib/palette-workflow';

const suggestions = [
  ['complementary', 'Opposite'],
  ['analogous', 'Neighbor'],
  ['triadic', 'Third'],
  ['split-complementary', 'Split'],
  ['square', 'Square'],
  ['monochromatic', 'Same hue'],
] as const;
export function AddBar() {
  const { term, word } = useWords();

  const { s, add, go, show, panel, shuffle, notify, analyze, color } = useWall();
  const [value, set] = useState('');
  const have = s.palette.colors,
    seed = have[0]!,
    base = lch(seed);
  const difference = (h: string) => {
    const d = Math.abs(lch(h).h - base.h) % 360;
    return Math.min(d, 360 - d);
  };
  const picked: string[] = [];
  function submit(t: string) {
    if (t.startsWith(PAGE_MARK) || /\{[^}]*:/.test(t)) {
      analyze(t);
      return;
    }
    const single = parseColorInput(t),
      values = single ? [single.hex] : pasted(t);
    if (!values.length) return notify('No colors in that text');
    add(values, single?.mapped);
    set('');
  }
  return (
    <div className="add">
      <input
        className="paste"
        aria-label={word('Add a color')}
        placeholder={word('Add a color')}
        value={value}
        onChange={(e) => set(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter') submit(value);
        }}
        onPaste={(e) => {
          const t = e.clipboardData.getData('text');
          if (t) {
            e.preventDefault();
            submit(t);
          }
        }}
      />
      <button className="ln" onClick={() => go('Page')}>
        {word('Check a page')}
      </button>
      <button className="ln" onClick={() => go('Picture')}>
        {word('Open a picture')}
      </button>
      <div className="sg">
        {suggestions.map(([harmony, label]) => {
          if (have.length === 12) return null;
          const colors = regeneratePalette(
            {
              ...s.palette,
              seed,
              count: 5,
              colors: Array(5).fill(seed),
              locked: Array(5).fill(false),
              chroma: Math.max(0.06, base.c),
            },
            { harmony },
          ).colors;
          const score = (color: string) => {
            const d = difference(color);
            return harmony === 'analogous'
              ? Math.abs(d - 35)
              : harmony === 'monochromatic'
                ? d
                : -d;
          };
          const h = colors
            .filter((c) => [...have, ...picked].every((x) => colorDistance(x, c) > 0.07))
            .sort((x, y) => score(x) - score(y))[0];
          if (!h || (harmony !== 'analogous' && harmony !== 'monochromatic' && difference(h) <= 60))
            return null;
          picked.push(h);
          return (
            <button key={harmony} onClick={() => add([h])}>
              <i style={{ background: color(h) }} />
              {term(label)}
            </button>
          );
        })}
      </div>
      <button className="ln" onClick={shuffle}>
        {word('New colors')} <kbd>{word('Space')}</kbd>
      </button>
      <button
        className="ln"
        onClick={() => show(panel === 'how' ? null : 'how')}
        aria-expanded={panel === 'how'}
      >
        {word('How')}
      </button>
    </div>
  );
}
