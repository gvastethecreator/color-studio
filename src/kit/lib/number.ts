export const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

/** The nearest step, counted from `min`, without the tail that adding decimals leaves. */
export function snap(value: number, min: number, max: number, step: number) {
  const origin = Number.isFinite(min) ? min : 0;
  return clamp(Number((Math.round((value - origin) / step) * step + origin).toFixed(6)), min, max);
}

/** Whether it goes to both sides of a zero that one of its steps lands on. */
export const isBipolar = (min: number, max: number, step: number) =>
  min < 0 && max > 0 && snap(0, min, max, step) === 0;

/** Zero holds a little when a pointer goes over it. Not for keys: they could not leave it. */
export function pull(value: number, min: number, max: number, step: number) {
  if (!isBipolar(min, max, step)) return value;
  const reach = Math.max(step / 2, Math.min((max - min) * 0.0075, step * 2));
  return Math.abs(value) <= reach + step / 1000 ? 0 : value;
}

/** As many decimals as the step has. */
export const plain = (value: number, step: number) =>
  value.toFixed(Math.min(6, (String(step).split(".")[1] ?? "").length));

/** Reads what someone types: "1,5", "50 %", "-3°". Null if there is no number in it. */
export function readNumber(text: string): number | null {
  const found = /-?\d*[.,]?\d+/.exec(text.replace("−", "-"));
  return found ? Number(found[0].replace(",", ".")) : null;
}
