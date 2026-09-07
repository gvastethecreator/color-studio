import { useState } from 'react';
import { getContrastRatio } from '@/lib/accessibility';
import { VISION_OPTIONS, simulateVision } from '@/lib/color-vision';
import { PaletteStrip } from '@/components/studio/PaletteStrip';
import type { VisionMode } from '@/types/studio';

export function ContrastMatrix({
  colors,
  onSelect,
}: {
  colors: string[];
  onSelect: (foreground: string, background: string) => void;
}) {
  const [target, setTarget] = useState(4.5);
  const [vision, setVision] = useState<VisionMode>('normal');
  return (
    <article className="contrast-matrix-card">
      <div className="library-section-heading">
        <div>
          <p className="studio-eyebrow">THE WHOLE PICTURE</p>
          <h3>Palette contrast matrix</h3>
        </div>
        <select
          className="studio-select"
          aria-label="Matrix contrast target"
          value={target}
          onChange={(e) => setTarget(Number(e.target.value))}
        >
          <option value={3}>Large text · 3:1</option>
          <option value={4.5}>Normal AA · 4.5:1</option>
          <option value={7}>Normal AAA · 7:1</option>
        </select>
      </div>
      <div className="contrast-matrix-scroll">
        <table className="contrast-matrix">
          <caption>
            Rows are foreground colors. Columns are backgrounds. Select a pair to inspect it.
          </caption>
          <thead>
            <tr>
              <th scope="col">Aa</th>
              {colors.map((color, i) => (
                <th scope="col" key={i}>
                  <span style={{ backgroundColor: color }} title={color} />
                  <small>{i + 1}</small>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {colors.map((foreground, row) => (
              <tr key={row}>
                <th scope="row">
                  <span style={{ backgroundColor: foreground }} title={foreground} />
                  <small>{row + 1}</small>
                </th>
                {colors.map((background, column) => {
                  const ratio = getContrastRatio(foreground, background);
                  return (
                    <td key={column}>
                      <button
                        type="button"
                        disabled={row === column}
                        data-pass={ratio >= target || undefined}
                        style={{ color: foreground, backgroundColor: background }}
                        aria-label={`Inspect color ${row + 1} on color ${column + 1}: ${ratio.toFixed(2)} to 1, ${ratio >= target ? 'pass' : 'fail'}`}
                        onClick={() => onSelect(foreground, background)}
                      >
                        {row === column ? (
                          '—'
                        ) : (
                          <>
                            <strong>Aa</strong>
                            <span>{ratio.toFixed(2)}</span>
                            <small>{ratio >= target ? 'Pass' : 'Fail'}</small>
                          </>
                        )}
                      </button>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="matrix-vision">
        <label className="studio-field">
          <span className="studio-label">Palette vision preview</span>
          <select
            className="studio-select"
            value={vision}
            onChange={(e) => setVision(e.target.value as VisionMode)}
          >
            {VISION_OPTIONS.map((option) => (
              <option key={option.id} value={option.id}>
                {option.label}
              </option>
            ))}
          </select>
        </label>
        <PaletteStrip colors={colors.map((color) => simulateVision(color, vision))} compact />
      </div>
      <p className="studio-caption">
        Vision previews approximate appearance. The matrix always measures the original colors.
      </p>
    </article>
  );
}
