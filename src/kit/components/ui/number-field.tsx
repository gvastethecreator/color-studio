"use client";
import "./number-field.css";
import * as React from "react";
import { useGesture, type GestureProps } from "@/kit/hooks/use-gesture";
import { plain, readNumber, snap } from "@/kit/lib/number";

/** Pixels to drag the label for each step. */
const PIXELS = 4;

export type NumberFieldProps = GestureProps<number> &
  Omit<React.ComponentProps<"div">, "children" | "defaultValue" | "onChange"> & {
    label?: React.ReactNode;
    min?: number;
    max?: number;
    step?: number;
    /** Goes right after the number: "px", "%". */
    unit?: string;
    /** How it is written while nobody types: "1,35". It has to read back as the same number. */
    formatValue?: (value: number) => string;
    disabled?: boolean;
    name?: string;
    increaseLabel?: string;
    decreaseLabel?: string;
  };

/** An exact number: type it, use the arrows, or drag its label sideways. */
export function NumberField({
  label,
  value,
  onValueChange,
  onValueCommit,
  min = -Infinity,
  max = Infinity,
  step = 1,
  unit,
  formatValue,
  disabled,
  name,
  id,
  increaseLabel = "Increase",
  decreaseLabel = "Decrease",
  className,
  "aria-label": ariaLabel,
  "aria-describedby": describedBy,
  "aria-invalid": invalid,
  ...props
}: NumberFieldProps) {
  const own = React.useId();
  const inputId = id ?? own;
  const gesture = useGesture({ value, onValueChange, onValueCommit });
  const [text, setText] = React.useState<string | null>(null);
  const drag = React.useRef<{ x: number; from: number } | null>(null);
  const dragged = React.useRef(false);
  const now = gesture.value;
  const shown = formatValue ? formatValue(now) : plain(now, step);

  const typed = () => {
    const read = text === null ? null : readNumber(text);
    return read === null ? now : snap(read, min, max, step);
  };
  const by = (steps: number) => {
    gesture.move(snap(typed() + steps * step, min, max, step));
    setText(null);
  };
  const settle = () => {
    // Not touched: a value between two steps stays as it is.
    if (text !== null && text !== shown) gesture.move(typed());
    setText(null);
    gesture.end();
  };
  const release = () => {
    if (!drag.current) return;
    drag.current = null;
    gesture.end();
  };

  return (
    <div
      {...props}
      data-slot="number-field"
      data-disabled={disabled || undefined}
      className={className}
    >
      {label !== null && label !== undefined && (
        <label
          data-slot="number-field-label"
          htmlFor={inputId}
          onPointerDown={(event) => {
            if (disabled || event.button !== 0) return;
            event.currentTarget.setPointerCapture(event.pointerId);
            drag.current = { x: event.clientX, from: typed() };
            dragged.current = false;
          }}
          onPointerMove={(event) => {
            if (!drag.current) return;
            const steps = Math.trunc((event.clientX - drag.current.x) / PIXELS);
            if (steps === 0 && !dragged.current) return;
            dragged.current = true;
            setText(null);
            gesture.move(snap(drag.current.from + steps * step, min, max, step));
          }}
          onPointerUp={release}
          onLostPointerCapture={release}
          // Only stops the label from passing on the click at the end of a drag. A plain click still focuses the field.
          onClickCapture={(event) => {
            if (event.detail > 0 && dragged.current) event.preventDefault();
          }}
        >
          {label}
        </label>
      )}
      <div data-slot="number-field-control">
        <input
          id={inputId}
          name={name}
          role="spinbutton"
          inputMode={min < 0 ? undefined : step % 1 ? "decimal" : "numeric"}
          autoComplete="off"
          spellCheck={false}
          aria-label={ariaLabel}
          aria-describedby={describedBy}
          aria-invalid={invalid}
          aria-valuenow={now}
          aria-valuemin={Number.isFinite(min) ? min : undefined}
          aria-valuemax={Number.isFinite(max) ? max : undefined}
          aria-valuetext={unit ? `${shown} ${unit}` : formatValue && shown}
          disabled={disabled}
          value={text ?? shown}
          onFocus={(event) => event.currentTarget.select()}
          onChange={(event) => {
            const next = event.currentTarget.value;
            setText(next);
            // What can be kept as it is shows at once. The rest waits for Enter.
            const read = readNumber(next);
            if (read !== null && snap(read, min, max, step) === read) gesture.move(read);
          }}
          onBlur={settle}
          onKeyDown={(event) => {
            if (event.key === "ArrowUp" || event.key === "ArrowDown") {
              event.preventDefault();
              by((event.key === "ArrowUp" ? 1 : -1) * (event.shiftKey ? 10 : 1));
            } else if (event.key === "Enter") settle();
            else if (event.key === "Escape" && (text !== null || gesture.active)) {
              event.stopPropagation();
              setText(null);
              gesture.cancel();
            }
          }}
          onKeyUp={(event) => {
            if (event.key.startsWith("Arrow")) gesture.end();
          }}
        />
        {unit && (
          <span data-slot="number-field-unit" aria-hidden="true">
            {unit}
          </span>
        )}
        <span data-slot="number-field-steps">
          {([1, -1] as const).map((way) => (
            <button
              key={way}
              type="button"
              // The arrow keys do this from the field.
              tabIndex={-1}
              data-way={way > 0 ? "up" : "down"}
              aria-label={way > 0 ? increaseLabel : decreaseLabel}
              aria-controls={inputId}
              disabled={disabled || (way > 0 ? now >= max : now <= min)}
              onPointerDown={(event) => event.preventDefault()}
              onClick={() => {
                by(way);
                gesture.end();
              }}
            />
          ))}
        </span>
      </div>
    </div>
  );
}
