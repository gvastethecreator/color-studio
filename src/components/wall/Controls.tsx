import { NumberField } from '@/kit/components/ui/number-field';
import { useWords } from '@/Language';
import { useState, type CSSProperties } from 'react';
import { parseColorInput } from '@/lib/color-input';
import { useWall } from '@/hooks/use-wall';
export const vars = (x: Record<string, string | number>) => x as CSSProperties;
export function Icon({ d }: { d: string }) {
  return (
    <svg
      aria-hidden="true"
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={d} />
    </svg>
  );
}
export function Range({
  label,
  value,
  min,
  max,
  step = 1,
  unit = '',
  track,
  change,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  unit?: string;
  track?: string;
  change: (n: number) => void;
}) {
  return (
    <label>
      <span>{label}</span>
      <span className="measurement">
        {+value.toFixed(3)}
        {unit}
      </span>
      <input
        type="range"
        aria-label={label}
        style={track ? vars({ '--t': track }) : undefined}
        value={value}
        min={min}
        max={max}
        step={step}
        onChange={(e) => change(+e.target.value)}
      />
    </label>
  );
}
export function Amount({
  label,
  value,
  max = 100,
  change,
}: {
  label: string;
  value: number;
  max?: number;
  change: (value: number) => void;
}) {
  const { es } = useWords();
  return (
    <NumberField
      aria-label={label}
      min={0}
      max={max}
      value={value}
      increaseLabel={es ? 'Aumentar' : 'Increase'}
      decreaseLabel={es ? 'Disminuir' : 'Decrease'}
      onValueChange={change}
    />
  );
}
export function ColorInput({
  label,
  value,
  change,
}: {
  label: string;
  value: string;
  change: (hex: string) => void;
}) {
  const { es } = useWords();

  const { notify } = useWall(),
    [draft, set] = useState<string | null>(null);
  return (
    <div className="fl">
      <span>{label}</span>
      <input
        type="color"
        aria-label={es ? 'Selector de color de ' + label : label + ' color picker'}
        value={value}
        onChange={(e) => {
          set(null);
          change(e.target.value.toUpperCase());
        }}
      />
      <input
        aria-label={label}
        value={draft ?? value}
        onChange={(e) => set(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter') e.currentTarget.blur();
          if (e.key === 'Escape') {
            e.stopPropagation();
            set(null);
          }
        }}
        onBlur={() => {
          if (draft === null) return;
          const c = parseColorInput(draft);
          if (!c) return notify('Write HEX, RGB, HSL, OKLab or OKLCH');
          change(c.hex);
          set(null);
          if (c.mapped) notify('The original only exists on wide screens');
        }}
      />
    </div>
  );
}
