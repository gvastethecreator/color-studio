import { createContext, useContext, useMemo, useState, useEffect } from 'react';
import { useStudioSession } from './use-studio-session';
import {
  buildWall,
  migrate,
  replacePalette,
  test,
  type Target,
  type Studio,
  type Cell,
} from '@/lib/wall';
import { issues, see, VIEWS, type Look } from '@/lib/looks';
import { fixAll } from '@/lib/fix';
import { randomizePalette } from '@/lib/palette-workflow';
import { createStopId } from '@/lib/gradient';
import { wide } from '@/lib/wide-gamut';
import { audit, readPage, sortPage, type Page } from '@/lib/page-audit';
import { paintWith } from '@/lib/limited-palette';
import type { PaletteSize } from '@/types/studio';
import { useMediaQuery } from './use-media-query';

export const tabs = [
  'App',
  'Charts',
  'Poster',
  'Scene',
  'Mix',
  'Gradient',
  'Picture',
  'Page',
] as const;
export type Tab = (typeof tabs)[number];
export type Output =
  | 'Colors'
  | 'Interface'
  | 'Charts'
  | 'All tones'
  | 'Gradient'
  | 'Page'
  | 'Pixels';
export type Panel =
  | 'how'
  | 'tune'
  | 'Open'
  | 'Code'
  | 'Scale'
  | 'Contrast'
  | 'Mixer'
  | 'Stop'
  | 'Versions'
  | 'Roles'
  | null;
export function useController() {
  const session = useStudioSession(),
    s = session.studio as Studio;
  const [side, setSide] = useState<Tab>('App'),
    [what, take] = useState<Output>('Colors');
  const [held, hold] = useState<Target | null>(null),
    [editor, editRow] = useState<number | null>(null);
  const [panel, show] = useState<Panel>(null),
    [options, configure] = useState(false);
  const [compare, setCompare] = useState<number | null>(null),
    [fixed, setFixed] = useState<ReturnType<typeof fixAll> | null>(null),
    [before, peek] = useState(false);
  const [page, setPage] = useState<Page>(),
    [visited, visit] = useState(false),
    [input, type] = useState('');
  const [photo, setPhoto] = useState<HTMLCanvasElement>();
  const [live, setLive] = useState(true),
    [ran, run] = useState(s.playground.source);
  const [pixels, setPixels] = useState<ReturnType<typeof paintWith>>();
  const mobile = useMediaQuery('(max-width: 860px)');
  const view = before && fixed ? fixed.before : s;
  const wall = useMemo(() => buildWall(view), [view]);
  const look: Look = s.wall.sun ? 'sun' : s.playground.vision;
  const checks = useMemo(() => new Map(VIEWS.map((v) => [v.id, issues(wall, v.id)])), [wall]);
  const problems = checks.get(look)!;
  const report = useMemo(() => page && audit(page, wall.cells), [page, wall]);
  const snap = compare !== null ? s.playground.snapshots[compare] : undefined;
  const old = useMemo(() => {
    if (!snap) return;
    const base = {
      ...s,
      palette: snap.palette ?? s.palette,
      wall: snap.wall,
      playground: { ...s.playground, ...snap.design },
    };
    return buildWall(migrate(base));
  }, [snap, s]);
  function color(h: string) {
    return look !== 'normal' ? see(h, look) : s.wall.p3 ? wide(h).css || h : h;
  }
  function dismiss() {
    hold(null);
    setFixed(null);
    peek(false);
    setCompare(null);
    editRow(null);
    show(null);
  }
  function go(t: Tab) {
    dismiss();
    configure(false);
    setSide(t);
    if (t === 'Page') visit(true);
    take(
      t === 'Charts' || t === 'Gradient'
        ? t
        : t === 'Page' && page
          ? 'Page'
          : t === 'Picture' && s.wall.pix.on
            ? 'Pixels'
            : 'Colors',
    );
  }
  function edit(fn: (draft: Studio) => void, group?: string) {
    setFixed(null);
    peek(false);
    session.setStudio(
      (prev) => {
        const draft = structuredClone(prev) as Studio;
        fn(draft);
        return draft;
      },
      { group },
    );
  }
  function openSet(colors: string[], name = s.name) {
    go('App');
    session.handleUsePalette(colors, name);
  }
  function shuffle() {
    dismiss();
    edit((d) => {
      d.palette = randomizePalette(d.palette);
      d.wall.nudge = [];
    });
  }
  function add(colors: string[], wide = false) {
    const list = colors.slice(0, 12 - s.palette.count);
    if (!list.length) {
      session.notify('12 colors is the limit');
      return;
    }
    dismiss();
    edit((d) => {
      d.palette.colors.push(...list);
      d.palette.locked.push(...list.map(() => false));
      d.palette.count = d.palette.colors.length as PaletteSize;
      d.wall.names.push(...list.map(() => ''));
    });
    session.notify(
      (list.length === 1 ? list[0] + ' added' : list.length + ' colors added') +
        (wide ? '. The original only exists on wide screens' : ''),
    );
  }
  function gradient(cells: Cell[], append = false) {
    go('Gradient');
    if (append && s.gradient.stops.length >= 8) {
      session.notify('8 stops is the limit');
      return;
    }
    const newStops = cells
      .slice(0, 8)
      .map((c) => ({ id: createStopId(), position: 0, color: c.hex }));
    edit((d) => {
      const stops = [...(append ? d.gradient.stops : []), ...newStops];
      d.wall.stops = [
        ...(append ? d.gradient.stops.map((_, i) => d.wall.stops[i] ?? null) : []),
        ...cells.slice(0, 8).map((c) => c.at),
      ];
      d.gradient.stops = stops.map((x, i) => ({
        ...x,
        position: Math.round((100 * i) / Math.max(1, stops.length - 1)),
      }));
      d.gradient.selectedStopId = stops.at(-1)?.id ?? '';
    });
  }
  function choose(t: Target, keyboard = false) {
    editRow(null);
    setFixed(null);
    hold(t);
    if (keyboard)
      requestAnimationFrame(() =>
        document
          .querySelector<HTMLButtonElement>('.cells [data-me],.cells [tabindex="0"]')
          ?.focus(),
      );
  }
  function give(t: Target, c: Cell) {
    const ok = test(wall, t, c.hex, look).ok;
    edit((d) => {
      if (t.kind === 'role') d.wall.map[t.mode][t.role] = c.at;
      if (t.kind === 'art') d.wall.art[t.part] = c.at;
      if (t.kind === 'series') d.wall.chart[t.mode][t.index] = c.at;
      if (t.kind === 'paint') d.wall.mix.corners[t.index] = c.at;
    });
    hold(null);
    session.notify(
      ok
        ? c.name.replace(/-(\d+)$/, ' $1') + ' is on it'
        : t.kind === 'series'
          ? 'Somebody will mix that one up'
          : 'That one is hard to read here',
    );
  }
  function pick(c: Cell) {
    if (held && held.kind !== 'cell') give(held, c);
    else if (side === 'Gradient') gradient([c], true);
    else if (held?.key === c.key) hold(null);
    else choose({ kind: 'cell', key: c.key });
  }
  function fix() {
    const result = fixAll(s, look);
    dismiss();
    setFixed(result);
    if (result.list.length || result.cut) session.setStudio(result.next);
  }
  function back(redo = false) {
    dismiss();
    if (side === 'Page') {
      setSide('App');
      take('Colors');
    }
    if (redo) session.redo();
    else session.undo();
  }
  function analyze(text: string, shot?: Page['uses']) {
    try {
      const raw = shot ? { uses: shot, pairs: [] } : readPage(text);
      if (!raw.uses.length)
        return session.notify(text ? 'No colors in that text' : 'Paste some CSS first');
      const { groups, rows } = sortPage(raw.uses);
      if (!rows.length) return session.notify('That page only has grays');
      const own = replacePalette(s, rows, s.name === 'Untitled' ? 'From a page' : s.name);
      setPage({ ...raw, groups, mine: s, own });
      go('Page');
      take('Page');
      session.setStudio(own);
      session.notify(raw.uses.length + ' colors read');
    } catch {
      session.notify('Could not read this page. Check the pasted text.');
    }
  }
  function openPhoto(canvas: HTMLCanvasElement) {
    setPhoto(canvas);
    go('Picture');
  }
  useEffect(() => {
    function keys(e: KeyboardEvent) {
      if (e.defaultPrevented || document.querySelector('.studio-dialog')) return;
      if (e.key === 'Escape') {
        if (panel) show(null);
        else if (held) hold(null);
        else if (editor !== null) editRow(null);
        else if (compare !== null) setCompare(null);
        else if (options) configure(false);
        else dismiss();
        return;
      }
      const target = e.target instanceof Element ? e.target : null;
      if (target?.closest('input:not([type=range]),textarea,select,[contenteditable]')) return;
      if (e.ctrlKey || e.metaKey) {
        const k = e.key.toLowerCase();
        if (k === 's') {
          e.preventDefault();
          session.handleSavePalette();
        } else if (k === 'z' || k === 'y') {
          e.preventDefault();
          back(k === 'y' || e.shiftKey);
        }
        return;
      }
      if (e.altKey || panel) return;
      if (e.code === 'Space' && !target?.closest('button,a,input,[role=button]')) {
        e.preventDefault();
        shuffle();
      }
      if (/^[1-7]$/.test(e.key)) {
        const n = Number(e.key);
        go(n === 2 ? 'Gradient' : n === 6 ? 'Picture' : 'App');
        if (n === 3) show('Scale');
        if (n === 4) show('Contrast');
        if (n === 7) show('Open');
      }
    }
    window.addEventListener('keydown', keys);
    return () => window.removeEventListener('keydown', keys);
  });
  return {
    ...session,
    s,
    view,
    wall,
    look,
    checks,
    problems,
    mobile,
    side,
    go,
    what,
    take,
    held,
    hold,
    choose,
    pick,
    give,
    editor,
    editRow,
    edit,
    show,
    panel,
    options,
    configure,
    compare,
    setCompare,
    old,
    fixed,
    peek,
    fix,
    back,
    dismiss,
    shuffle,
    add,
    openSet,
    gradient,
    color,
    photo,
    openPhoto,
    pixels,
    setPixels,
    page,
    setPage,
    report,
    analyze,
    input,
    type,
    visited,
    live,
    setLive,
    ran,
    run,
  };
}
export const Context = createContext<ReturnType<typeof useController> | null>(null);
export const useWall = () => useContext(Context)!;
