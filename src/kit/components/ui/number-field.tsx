"use client";
import "./number-field.css";
import * as React from "react";
import { useGesture, type GestureProps } from "@/kit/hooks/use-gesture";
import { useLatest } from "@/kit/hooks/use-latest";
import { clamp, plain, readNumber, snap } from "@/kit/lib/number";

/** Pixels to drag the label for each step. */
const PIXELS = 4;
/** A button held down waits, and then goes on by itself. In milliseconds. */
const WAIT = 380;
const REPEAT = 55;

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

/** An exact number: type it, use the arrows, hold a button down, or drag its label sideways. */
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
  style,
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
  const stop = React.useRef<(() => void) | null>(null);
  React.useEffect(() => () => stop.current?.(), []);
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

  // The field does not have the focus while its name is dragged, so nobody else hears the key.
  const dragging = gesture.active;
  const cancel = useLatest(gesture.cancel);
  React.useEffect(() => {
    if (!dragging) return;
    const press = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || !drag.current) return;
      event.stopPropagation();
      drag.current = null;
      cancel.current();
    };
    window.addEventListener("keydown", press, true);
    return () => window.removeEventListener("keydown", press, true);
  }, [dragging, cancel]);

  const next = useLatest(by);
  /** One step now, and more while it stays down. All of them are one change. */
  const hold = (way: number) => {
    stop.current?.();
    by(way);
    const listeners = new AbortController();
    let timer = window.setTimeout(function again() {
      next.current(way);
      timer = window.setTimeout(again, REPEAT);
    }, WAIT);
    stop.current = () => {
      stop.current = null;
      window.clearTimeout(timer);
      listeners.abort();
      gesture.end();
    };
    // On the window: at its end the button is off and hears nothing.
    for (const end of ["pointerup", "pointercancel", "blur"])
      window.addEventListener(end, () => stop.current?.(), { signal: listeners.signal });
  };

  return (
    <div
      {...props}
      data-slot="number-field"
      data-moving={gesture.active || undefined}
      data-disabled={disabled || undefined}
      className={className}
      style={
        Number.isFinite(max - min)
          ? ({
              ...style,
              "--part": clamp((now - min) / (max - min || 1), 0, 1),
            } as React.CSSProperties)
          : style
      }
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
      <div
        data-slot="number-field-control"
        onPointerDown={(event) => {
          // All of the box is the field.
          if (event.target !== event.currentTarget || disabled) return;
          event.preventDefault();
          event.currentTarget.querySelector("input")?.focus();
        }}
      >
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
              onPointerDown={(event) => {
                event.preventDefault();
                if (event.button === 0) hold(way);
              }}
              onClick={(event) => {
                // The press already did it. Only a click without one, like the one of an assistant, comes with zero.
                if (event.detail > 0) return;
                by(way);
                gesture.end();
              }}
            >
              <svg viewBox="0 0 9 6" aria-hidden="true">
                <path d={way > 0 ? "M1.5 4.5l3-3 3 3" : "M1.5 1.5l3 3 3-3"} />
              </svg>
            </button>
          ))}
        </span>
      </div>
    </div>
  );
}
