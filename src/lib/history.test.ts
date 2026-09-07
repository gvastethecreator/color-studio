import { createHistory, reduceHistory, type HistoryState } from '@/lib/history';

it('coalesces a gesture, supports undo and redo, and discards an abandoned branch', () => {
  let state = createHistory(0);
  const edit = (value: number, now: number) => {
    state = reduceHistory(state, {
      type: 'update',
      update: () => value,
      record: true,
      group: 'drag',
      now,
    });
  };
  edit(1, 100);
  edit(2, 200);
  expect(state.past).toEqual([0]);
  state = reduceHistory(state, { type: 'undo' });
  expect(state.present).toBe(0);
  state = reduceHistory(state, { type: 'redo' });
  expect(state.present).toBe(2);
  state = reduceHistory(state, { type: 'undo' });
  edit(3, 1000);
  expect(state.future).toEqual([]);
  expect(reduceHistory(state, { type: 'redo' }).present).toBe(3);
});

it('keeps navigation changes when restoring content and bounds retained edits', () => {
  let state: HistoryState<{ color: number; view: string }> = createHistory({
    color: 0,
    view: 'palette',
  });
  for (let i = 1; i <= 80; i++)
    state = reduceHistory(state, {
      type: 'update',
      update: (doc) => ({ ...doc, color: i }),
      record: true,
      group: null,
      now: i,
    });
  state = reduceHistory(state, {
    type: 'update',
    update: (doc) => ({ ...doc, view: 'library' }),
    record: false,
    group: null,
    now: 100,
  });
  expect(state.past).toHaveLength(60);
  state = reduceHistory(state, { type: 'undo' });
  expect(state.present).toEqual({ color: 79, view: 'library' });
});
