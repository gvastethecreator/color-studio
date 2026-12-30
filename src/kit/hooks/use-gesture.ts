import * as React from "react";
import { useLatest } from "@/kit/hooks/use-latest";

export interface GestureProps<Value> {
  value: Value;
  /** Every value while it moves. */
  onValueChange?: (value: Value) => void;
  /** Once, when it ends: the one step to undo. */
  onValueCommit?: (value: Value) => void;
}

/**
 * A drag, or a key held down: many values and one commit. `value` is the one to draw, so a host that only listens to
 * the commit still sees the control move. `cancel` puts back the value it started from.
 */
export function useGesture<Value>(
  { value, onValueChange, onValueCommit }: GestureProps<Value>,
  same: (left: Value, right: Value) => boolean = Object.is,
) {
  const latest = useLatest({ value, onValueChange, onValueCommit, same });
  const moving = React.useRef<{ from: Value; value: Value } | null>(null);
  const [draft, setDraft] = React.useState<{ value: Value } | null>(null);
  const [actions] = React.useState(() => {
    const finish = () => {
      const was = moving.current;
      moving.current = null;
      setDraft(null);
      return was && !latest.current.same(was.from, was.value) ? was : null;
    };
    return {
      // Arrow functions, so that a control can pass them on as they are.
      move: (next: Value) => {
        const { value: current, onValueChange: change, same: equal } = latest.current;
        const at = moving.current ?? { from: current, value: current };
        if (equal(next, at.value)) return;
        moving.current = { from: at.from, value: next };
        setDraft({ value: next });
        change?.(next);
      },
      end: () => {
        const was = finish();
        if (was) latest.current.onValueCommit?.(was.value);
      },
      /** Whether there was something to put back. */
      cancel: () => {
        const was = finish();
        if (was) latest.current.onValueChange?.(was.from);
        return was !== null;
      },
    };
  });
  return { ...actions, value: draft ? draft.value : value, active: draft !== null };
}
