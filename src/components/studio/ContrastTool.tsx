import { useMemo } from 'react';
import {
  IconArrowsExchange,
  IconCheck,
  IconCopy,
  IconDropletHalf2,
  IconX,
} from '@tabler/icons-react';
import { ColorField } from '@/components/studio/ColorField';
import { ContrastMatrix } from '@/components/studio/ContrastMatrix';
import { PaletteStrip } from '@/components/studio/PaletteStrip';
import { NumberField, NumberFieldGroup, NumberFieldInput } from '@/components/ui/number-field';
import { getContrastRatio, getReadableTextColor } from '@/lib/accessibility';
import { mixHexColors } from '@/lib/studio-color';
import { suggestContrastColor } from '@/lib/contrast-suggestions';
import type { ContrastStudioState, MixerStudioState } from '@/types/studio';

interface ContrastToolProps {
  contrast: ContrastStudioState;
  mixer: MixerStudioState;
  onContrastChange: (state: ContrastStudioState) => void;
  onMixerChange: (state: MixerStudioState) => void;
  onCopy: (text: string, label: string) => void;
  paletteColors: string[];
}

function ResultBadge({ label, pass }: { label: string; pass: boolean }) {
  return (
    <span className="contrast-result" data-pass={pass || undefined}>
      {pass ? <IconCheck aria-hidden="true" /> : <IconX aria-hidden="true" />}
      {label}
    </span>
  );
}

export function ContrastTool({
  contrast,
  mixer,
  onContrastChange,
  onMixerChange,
  onCopy,
  paletteColors,
}: ContrastToolProps) {
  const ratio = getContrastRatio(contrast.foreground, contrast.background);
  const ratioLabel = `${ratio.toFixed(2)}:1`;
  const mixed = mixHexColors(mixer.start, mixer.end, mixer.amount, mixer.space);
  const mixCss = `color-mix(in ${mixer.space}, ${mixer.start} ${100 - mixer.amount}%, ${mixer.end} ${mixer.amount}%)`;
  const suggestion = useMemo(
    () => suggestContrastColor(contrast.foreground, contrast.background),
    [contrast.foreground, contrast.background],
  );

  return (
    <section className="studio-tool-workspace" aria-labelledby="contrast-title">
      <div className="studio-artifact-panel contrast-artifact-panel">
        <header className="studio-tool-header">
          <div>
            <p className="studio-eyebrow">04 / Clarity is a color decision</p>
            <h2 id="contrast-title">Contrast + Mix</h2>
            <p>Find pairs that read well. Make your palette work for more people.</p>
          </div>
          <span
            className="contrast-ratio-pill"
            data-pass={ratio >= 4.5 || undefined}
            data-partial={ratio >= 3 && ratio < 4.5 ? '' : undefined}
            title={
              ratio >= 7
                ? 'Passes AAA for normal text.'
                : ratio >= 4.5
                  ? 'Passes AA for normal text.'
                  : ratio >= 3
                    ? 'Passes AA for large text only.'
                    : 'Below WCAG text thresholds.'
            }
          >
            {ratioLabel}
          </span>
        </header>

        <div className="contrast-preview-grid">
          <article
            className="contrast-preview-card"
            style={{ backgroundColor: contrast.background, color: contrast.foreground }}
          >
            <p className="studio-eyebrow">Live preview</p>
            <strong>Color should clarify, never hide.</strong>
            <p>
              This paragraph uses the exact foreground and background pair selected in the
              inspector.
            </p>
            <span
              className="contrast-preview-control"
              aria-hidden="true"
              style={{ borderColor: contrast.foreground, color: contrast.foreground }}
            >
              Interface control
            </span>
          </article>

          <article className="contrast-score-card">
            <div className="contrast-score-main">
              <span>Contrast ratio</span>
              <strong>{ratioLabel}</strong>
            </div>
            <div className="contrast-results-grid">
              <ResultBadge label="Normal AA" pass={ratio >= 4.5} />
              <ResultBadge label="Normal AAA" pass={ratio >= 7} />
              <ResultBadge label="Large AA" pass={ratio >= 3} />
              <ResultBadge label="Large AAA" pass={ratio >= 4.5} />
            </div>
            <p className="studio-caption">
              WCAG 2.2 text thresholds. UI component boundaries require separate 3:1 evaluation.
            </p>
          </article>
        </div>

        <article className="mixer-card" aria-labelledby="mixer-title">
          <div className="mixer-heading">
            <div>
              <p className="studio-eyebrow">Color mixer</p>
              <h3 id="mixer-title">A measured middle</h3>
            </div>
            <label className="mixer-space">
              Mix in
              <select
                className="studio-select"
                aria-label="Mix color space"
                value={mixer.space}
                onChange={(event) =>
                  onMixerChange({
                    ...mixer,
                    space: event.target.value as MixerStudioState['space'],
                  })
                }
              >
                <option value="srgb">sRGB</option>
                <option value="oklab">OKLab</option>
                <option value="oklch">OKLCH</option>
              </select>
            </label>
          </div>

          <div
            className="mixer-field"
            style={{ '--mix-start': mixer.start, '--mix-end': mixer.end } as React.CSSProperties}
          >
            <div
              className="mixer-color mixer-color-start"
              style={{ backgroundColor: mixer.start, color: getReadableTextColor(mixer.start) }}
            >
              <span>{mixer.start}</span>
            </div>
            <div
              className="mixer-color mixer-color-result"
              style={{ backgroundColor: mixed, color: getReadableTextColor(mixed) }}
            >
              <span>{mixed}</span>
            </div>
            <div
              className="mixer-color mixer-color-end"
              style={{ backgroundColor: mixer.end, color: getReadableTextColor(mixer.end) }}
            >
              <span>{mixer.end}</span>
            </div>
          </div>

          <div className="studio-range-field mixer-range">
            <span>
              <span>Mix amount</span>
              <NumberField
                className="w-auto flex-row items-center gap-0"
                value={mixer.amount}
                min={0}
                max={100}
                onValueChange={(value) => {
                  if (typeof value === 'number') {
                    onMixerChange({ ...mixer, amount: value });
                  }
                }}
              >
                <NumberFieldGroup className="h-6 w-[4.25rem] border-border/60 bg-transparent">
                  <NumberFieldInput
                    aria-label="Mix amount in percent"
                    className="font-mono text-[10.5px] text-foreground h-full py-0 leading-6.5 text-center"
                  />
                </NumberFieldGroup>
              </NumberField>
            </span>
            <input
              id="mix-amount"
              type="range"
              aria-label="Mix amount"
              min="0"
              max="100"
              step="1"
              value={mixer.amount}
              onChange={(event) => onMixerChange({ ...mixer, amount: Number(event.target.value) })}
            />
          </div>

          <div className="studio-inline-actions">
            <button
              type="button"
              className="studio-button"
              onClick={() => onCopy(mixed, 'Mixed HEX color')}
            >
              <IconCopy aria-hidden="true" />
              Copy {mixed}
            </button>
            <button
              type="button"
              className="studio-button"
              onClick={() => onCopy(mixCss, 'Color-mix CSS')}
            >
              <IconDropletHalf2 aria-hidden="true" />
              Copy mix CSS
            </button>
            <button
              type="button"
              className="studio-button"
              onClick={() => onContrastChange({ ...contrast, foreground: mixed })}
            >
              Use as foreground
            </button>
            <button
              type="button"
              className="studio-button"
              onClick={() => onContrastChange({ ...contrast, background: mixed })}
            >
              Use as background
            </button>
          </div>
        </article>
        <ContrastMatrix
          colors={paletteColors}
          onSelect={(foreground, background) => onContrastChange({ foreground, background })}
        />
      </div>

      <aside className="studio-inspector" aria-label="Contrast and mix controls">
        <div className="studio-inspector-heading">
          <div>
            <p className="studio-eyebrow">Pair</p>
            <h3>Foreground test</h3>
          </div>
          <span className="contrast-mini-score">{ratioLabel}</span>
        </div>

        <ColorField
          id="contrast-foreground"
          label="Foreground"
          value={contrast.foreground}
          onChange={(foreground) => onContrastChange({ ...contrast, foreground })}
        />
        <ColorField
          id="contrast-background"
          label="Background"
          value={contrast.background}
          onChange={(background) => onContrastChange({ ...contrast, background })}
        />
        <button
          type="button"
          className="studio-button studio-button-wide"
          onClick={() =>
            onContrastChange({
              foreground: contrast.background,
              background: contrast.foreground,
            })
          }
        >
          <IconArrowsExchange aria-hidden="true" />
          Swap pair
        </button>
        {ratio < 4.5 && suggestion && (
          <div className="contrast-suggestion">
            <strong>A more readable option</strong>
            <p>Adjust foreground lightness to reach normal-text AA.</p>
            <button
              type="button"
              className="studio-button studio-button-wide"
              onClick={() => onContrastChange({ ...contrast, foreground: suggestion })}
            >
              <span className="gradient-stop-chip" style={{ backgroundColor: suggestion }} />
              Use {suggestion}
              <span>{getContrastRatio(suggestion, contrast.background).toFixed(2)}:1</span>
            </button>
          </div>
        )}
        <div className="studio-field">
          <span className="studio-label">Use as foreground</span>
          <PaletteStrip
            colors={paletteColors}
            compact
            label="Set foreground"
            onSelect={(foreground) => onContrastChange({ ...contrast, foreground })}
          />
        </div>
        <div className="studio-field">
          <span className="studio-label">Use as background</span>
          <PaletteStrip
            colors={paletteColors}
            compact
            label="Set background"
            onSelect={(background) => onContrastChange({ ...contrast, background })}
          />
        </div>

        <div className="studio-inspector-divider" />

        <div className="studio-selection-title">
          <span>Mix endpoints</span>
          <strong>{mixed}</strong>
        </div>
        <ColorField
          id="mixer-start"
          label="Start"
          value={mixer.start}
          onChange={(start) => onMixerChange({ ...mixer, start })}
        />
        <ColorField
          id="mixer-end"
          label="End"
          value={mixer.end}
          onChange={(end) => onMixerChange({ ...mixer, end })}
        />

        <div className="studio-boundary-note">
          <strong>Truthful interpolation</strong>
          <p>
            The result and CSS use your selected color space. HEX exports fit sRGB by reducing
            chroma when needed; browser gamut mapping can differ.
          </p>
        </div>
      </aside>
    </section>
  );
}
