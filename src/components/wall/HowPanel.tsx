import { useWords } from '@/Language';
import { useWall } from '@/hooks/use-wall';
import { regeneratePalette } from '@/lib/palette-workflow';
import { HARMONY_OPTIONS } from '@/lib/studio-color';
import { reorder } from '@/lib/wall';
import type { HarmonyId, PaletteComposerState, PaletteSize } from '@/types/studio';
import { Range } from './Controls';
export function HowPanel() {
  const { term, word } = useWords();

  const { s, wall, show, edit } = useWall(),
    p = s.palette,
    min = Math.max(1, p.locked.lastIndexOf(true) + 1);
  function apply(patch: Partial<PaletteComposerState>) {
    edit((d) => {
      const first = d.palette.colors[0]!;
      if (patch.count && patch.count < d.palette.count)
        reorder(
          d,
          d.palette.colors.slice(0, patch.count).map((_, i) => i),
        );
      d.palette = regeneratePalette(d.palette, { ...patch, seed: first });
      d.palette.colors[0] = first;
      d.wall.names = d.palette.colors.map((_, i) => d.wall.names[i] ?? '');
      d.wall.nudge = [];
    }, Object.keys(patch)[0]);
  }
  return (
    <div className="pop how">
      <h2>{word('New colors')}</h2>
      <div className="se">
        <select
          aria-label={word('Harmony')}
          value={p.harmony}
          onChange={(e) => apply({ harmony: e.target.value as HarmonyId })}
        >
          {HARMONY_OPTIONS.map((o) => (
            <option key={o.id} value={o.id}>
              {term(o.label)}
            </option>
          ))}
        </select>{' '}
        {word('of')} {wall.rows[0]!.tag},{' '}
        <select
          aria-label={word('Color count')}
          value={p.count}
          onChange={(e) => apply({ count: +e.target.value as PaletteSize })}
        >
          {Array.from({ length: 12 }, (_, i) => (
            <option key={i} disabled={i + 1 < min}>
              {i + 1}
            </option>
          ))}
        </select>{' '}
        {word('in all')}
      </div>
      <p className="ds">
        {term(HARMONY_OPTIONS.find((o) => p.harmony === o.id)?.shortDescription ?? '')}
      </p>
      <Range
        label={word('Chroma')}
        min={0.04}
        max={0.29}
        value={p.chroma}
        step={0.01}
        change={(chroma) => apply({ chroma })}
      />
      <Range
        label={word('Lightness')}
        min={0.35}
        max={0.85}
        value={p.lightness}
        step={0.01}
        change={(lightness) => apply({ lightness })}
      />
      <div className="ac">
        <button className="ln" onClick={() => show(null)}>
          {word('Done')}
        </button>
        <button className="ln" onClick={() => apply({})}>
          {word('Generate')}
        </button>
      </div>
    </div>
  );
}
