import { useWords } from '@/Language';
import { useRef, useState } from 'react';
import { useWall } from '@/hooks/use-wall';
import { generatePalettes } from '@/lib/color';
import { parseColorInput } from '@/lib/color-input';
import { isRecord } from '@/lib/persist';
import { parsePaletteImport } from '@/lib/palette-workflow';
import { serializeProject } from '@/lib/project-file';
import { downloadTextFile } from '@/lib/file';
import { RestoreWorkspace } from '../studio/RestoreWorkspace';
import { Sheet } from './Sheet';
import { Range } from './Controls';
import { generateCSSVariables, generateTailwind4CSS, generateTokenJson } from '@/lib/exports';
import { COLOR_FORMATS, type ColorFormat } from '@/lib/color-formats';
import { DEFAULT_OVERRIDE } from '@/types/palette';
import { getReadableTextColor } from '@/lib/accessibility';
const starts: [string, string[]][] = [
  ['Sunday morning', ['#F8F3E7', '#D8D9C1', '#8A9A79', '#DBA67B', '#404C42']],
  ['Electric dreams', ['#171C28', '#C2F970', '#7D7DF8', '#E5E2F5', '#F9907B']],
  ['Out of office', ['#F2E5D5', '#F8AF88', '#DB6349', '#4B7675', '#1D4248']],
  ['Soft signal', ['#F8F4FF', '#DCD3F5', '#9A89CA', '#594777', '#272137']],
  ['After the rain', ['#D9E8E7', '#A8C2BB', '#587976', '#E0B27D', '#243F3B']],
  ['Print club', ['#F4EBD8', '#EBA832', '#E94D35', '#384B99', '#292C29']],
  ['Warm welcome', ['#FFF5EB', '#EACBBB', '#C68D7C', '#944C46', '#4D3038']],
  ['Deep end', ['#101B30', '#23436B', '#598DA0', '#ADD5CF', '#E9ECD9']],
];
function Strip({ colors, label, click }: { colors: string[]; label: string; click: () => void }) {
  return (
    <button aria-label={label} onClick={click}>
      {colors.map((hex, i) => (
        <i key={i} style={{ background: hex }} />
      ))}
    </button>
  );
}
// A single swatch is valid on the wall. Preserve the existing file parser for sets.
function importWall(text: string) {
  const single = parseColorInput(text.trim());
  if (single) return [{ name: 'Imported palette', colors: [single.hex] }];
  if (text.length <= 250000 && text.trimStart().startsWith('{')) {
    let doc: unknown;
    try {
      doc = JSON.parse(text);
    } catch {
      return parsePaletteImport(text);
    }
    if (isRecord(doc)) {
      const entries = Array.isArray(doc.palettes) ? doc.palettes : [doc];
      if (
        entries.length <= 200 &&
        entries.some((v) => isRecord(v) && Array.isArray(v.colors) && v.colors.length === 1)
      ) {
        return entries.map((entry) => {
          if (
            isRecord(entry) &&
            Array.isArray(entry.colors) &&
            entry.colors.length === 1 &&
            typeof entry.colors[0] === 'string'
          ) {
            const color = parseColorInput(entry.colors[0]);
            if (color)
              return {
                name:
                  typeof entry.name === 'string' && entry.name.trim()
                    ? entry.name.trim().slice(0, 80)
                    : 'Imported palette',
                colors: [color.hex],
                favorite: entry.favorite === true,
              };
          }
          return parsePaletteImport(JSON.stringify({ palettes: [entry] }))[0]!;
        });
      }
    }
  }
  return parsePaletteImport(text);
}
export function OpenSheet() {
  const { term, word, es } = useWords();

  const {
    s,
    openSet,
    show,
    customPresets,
    presetRegistry,
    settings,
    setSettings,
    handleImportPalettes,
    handleRemoveSaved,
    handleUpdateSaved,
    handleRestoreProject,
    currentDocument,
    notify,
    handleShare,
    handlePaletteScale,
    canRedo,
    back,
  } = useWall();
  const [query, search] = useState(''),
    [favorites, filter] = useState(false),
    [paste, set] = useState(''),
    [error, fail] = useState('');
  const input = useRef<HTMLInputElement>(null);
  function read(text: string) {
    try {
      handleImportPalettes(importWall(text));
      fail('');
      set('');
    } catch (e) {
      fail((e as Error).message);
    }
  }
  const saved = s.library
    .filter(
      (x) =>
        (!favorites || x.favorite) &&
        [x.name, ...x.colors].join(' ').toLowerCase().includes(query.toLowerCase()),
    )
    .sort((a, b) => Number(b.favorite) - Number(a.favorite));
  return (
    <Sheet
      title={word('Open')}
      actions={
        <>
          <button className="ln" onClick={() => input.current?.click()}>
            {word('Import a file')}
          </button>
          <button
            className="ln"
            onClick={() =>
              downloadTextFile(
                serializeProject(currentDocument),
                'color-studio.workspace.json',
                'application/json',
              )
            }
          >
            {word('Download backup')}
          </button>
        </>
      }
    >
      <input
        type="file"
        hidden
        ref={input}
        aria-label={word('Palette file')}
        accept=".css,.json,.txt"
        onChange={async (e) => {
          const f = e.target.files?.[0];
          e.target.value = '';
          if (f) {
            if (f.size > 250000) return fail('Choose a palette file under 250 KB.');
            read(await f.text());
          }
        }}
      />
      {error && <p role="alert">{term(error)}</p>}
      {!!s.library.length && (
        <>
          <h3>{word('Saved here')}</h3>
          <div className="ac">
            {s.library.length > 12 && (
              <input
                placeholder={word('Find one')}
                aria-label={word('Find one')}
                value={query}
                onChange={(e) => search(e.target.value)}
              />
            )}
            <button className="ln" aria-pressed={favorites} onClick={() => filter(!favorites)}>
              {word('Favorites')}
            </button>
            <button
              className="ln"
              onClick={() =>
                downloadTextFile(
                  JSON.stringify({ palettes: s.library }, null, 2),
                  'color-studio-library.json',
                )
              }
            >
              {word('Export library')}
            </button>
          </div>
          <div className="sts">
            {saved.map((x) => (
              <div className="st" key={x.id}>
                <Strip
                  label={(es ? 'Abrir ' : 'Open ') + x.name}
                  colors={x.colors}
                  click={() => openSet(x.colors, x.name)}
                />
                <input
                  aria-label={word('Saved palette name')}
                  maxLength={80}
                  defaultValue={x.name}
                  onBlur={(e) => handleUpdateSaved(x.id, { name: e.target.value.trim() || x.name })}
                />
                <div>
                  <button
                    aria-label={(es ? 'Marcar como favorita ' : 'Favorite ') + x.name}
                    aria-pressed={x.favorite}
                    onClick={() => handleUpdateSaved(x.id, { favorite: !x.favorite })}
                  >
                    {x.favorite ? '★' : '☆'}
                  </button>{' '}
                  <button className="ln" onClick={() => handleRemoveSaved(x.id)}>
                    {word('Remove')}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
      <h3>{word('Starting points')}</h3>
      <div className="sts">
        {starts.map(([name, colors]) => (
          <div key={name} className="st">
            <Strip colors={colors} label={term(name)} click={() => openSet(colors, name)} />
            <div className="start-name">
              {term(name)}
              <button
                className="ln"
                aria-label={(es ? 'Guardar ' : 'Save ') + term(name)}
                onClick={() => read(JSON.stringify({ name, colors }))}
              >
                {word('Save')}
              </button>
            </div>
          </div>
        ))}
      </div>
      <h3>{word('Known scales')}</h3>
      <div className="sts">
        {Object.entries(presetRegistry).map(([id, p]) => {
          const colors = generatePalettes({ ...settings, preset: id }, presetRegistry).map(
            (f) => f.steps[Math.floor(f.steps.length / 2)]!.hex,
          );
          return (
            <div className="st" key={id}>
              <Strip
                colors={colors}
                label={p.name}
                click={() => {
                  if (settings.preset !== id)
                    setSettings({ ...settings, preset: id, overrides: {} });
                  show('Scale');
                }}
              />
              {p.name}
              {customPresets[id] && <small>{word('Custom')}</small>}
            </div>
          );
        })}
      </div>
      <div className="ac tools">
        <RestoreWorkspace
          onRestore={(doc) => {
            handleRestoreProject(doc);
            show(null);
          }}
        />
        <button className="ln" onClick={handleShare}>
          {word('Copy link')}
        </button>
        <button
          className="ln"
          onClick={() => {
            handlePaletteScale();
            show('Scale');
          }}
        >
          {word('Build scales')}
        </button>
        {(['Scale', 'Contrast', 'Mixer', 'Versions'] as const).map((k) => (
          <button className="ln" key={k} onClick={() => show(k)}>
            {term(k)}
          </button>
        ))}
        <button className="ln compact-only" disabled={!canRedo} onClick={() => back(true)}>
          {word('Redo')}
        </button>
      </div>
      <div className="ac">
        <input
          className="paste"
          placeholder={word('Paste colors or JSON')}
          value={paste}
          onChange={(e) => set(e.target.value)}
        />
        <button
          className="ln"
          onClick={() => (paste ? read(paste) : notify('Paste some colors first'))}
        >
          {word('Import colors')}
        </button>
      </div>
    </Sheet>
  );
}
export function Scale() {
  const { word, term } = useWords();

  const {
    settings: t,
    setSettings: set,
    presetRegistry,
    customPresets,
    handleImportPreset,
    handleRemovePreset,
    openSet,
    edit,
    show,
    handleCopy,
    add,
  } = useWall();
  const [index, select] = useState(0),
    [preview, flip] = useState(false),
    [layout, setLayout] = useState('Rows'),
    [fmt, format] = useState('CSS');
  const families = generatePalettes(t, presetRegistry),
    active = families[index] ?? families[0]!,
    a = active.id;
  const familyName = (name: string) => (customPresets[t.preset] ? name : term(name));
  const output = (
    fmt === 'CSS'
      ? generateCSSVariables
      : fmt === 'Tailwind 4'
        ? generateTailwind4CSS
        : generateTokenJson
  )(families);
  const [sample, choose] = useState(0);
  function controls(local: boolean) {
    const values = local ? (t.overrides[a] ?? DEFAULT_OVERRIDE) : t;
    return (
      <div className="pxo">
        {(['hueShift', 'chromaScale', 'lightnessScale'] as const).map((k) => (
          <Range
            key={k}
            label={
              (local ? familyName(active.name) + ' ' : '') +
              {
                hueShift: word('Hue rotation'),
                chromaScale: word('Saturation'),
                lightnessScale: word('Brightness'),
              }[k]
            }
            min={k === 'hueShift' ? -180 : 0}
            max={k === 'hueShift' ? 180 : 2}
            step={k === 'hueShift' ? 1 : 0.01}
            value={values[k]}
            change={(v) =>
              set(
                local
                  ? { ...t, overrides: { ...t.overrides, [a]: { ...values, [k]: v } } }
                  : { ...t, [k]: v },
                `scale:${local ? a : 'global'}:${k}`,
              )
            }
          />
        ))}
      </div>
    );
  }
  const hex = (active.steps[sample] ?? active.steps[0]!).hex;
  return (
    <Sheet
      title={word('Scale')}
      actions={
        <button className="ln" onClick={() => show('Open')}>
          {word('Open')}
        </button>
      }
    >
      <div className="ac">
        <select
          aria-label={word('Preset')}
          value={t.preset}
          onChange={(e) => {
            set({ ...t, preset: e.target.value, overrides: {} });
            select(0);
            choose(0);
          }}
        >
          {Object.entries(presetRegistry).map(([id, p]) => (
            <option key={id} value={id}>
              {p.name}
            </option>
          ))}
        </select>
        <select
          aria-label={word('Scale color format')}
          value={t.colorFormat}
          onChange={(e) => set({ ...t, colorFormat: e.target.value as ColorFormat })}
        >
          {COLOR_FORMATS.map((f) => (
            <option key={f.id} value={f.id}>
              {f.label}
            </option>
          ))}
        </select>
        <label>
          {word('Import custom scale')}{' '}
          <input
            type="file"
            accept=".json"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) void handleImportPreset(f);
            }}
          />
        </label>
        {customPresets[t.preset] && (
          <button className="ln" onClick={() => handleRemovePreset(t.preset)}>
            {word('Remove preset')}
          </button>
        )}
        <button className="ln" onClick={() => set({ ...t, ...DEFAULT_OVERRIDE, overrides: {} })}>
          {word('Reset all')}
        </button>
        <select
          value={layout}
          aria-label={word('Scale layout')}
          onChange={(e) => setLayout(e.target.value)}
        >
          <option value="Rows">{word('Rows')}</option>
          <option value="Columns">{word('Columns')}</option>
          <option value="Compact">{word('Compact')}</option>
        </select>
        <button
          className="ln"
          onClick={() => {
            const overrides = { ...t.overrides };
            delete overrides[a];
            set({ ...t, overrides });
          }}
        >
          {word('Reset')} {familyName(active.name)}
        </button>
        <button className="ln" onClick={() => flip(!preview)}>
          {preview ? word('Grid') : word('Preview')}
        </button>
      </div>
      <div className="scale-controls">
        {controls(false)}
        {controls(true)}
      </div>
      <div className="ac">
        <button
          className="ln"
          onClick={() =>
            openSet(
              active.steps.slice(0, 12).map((q) => q.hex),
              active.name,
            )
          }
        >
          {word('Edit as palette')}
        </button>
        <button className="ln" onClick={() => add([hex])}>
          {word('Add')} {hex}
        </button>
        <button
          className="ln"
          onClick={() => {
            edit((d) => {
              d.contrast.foreground = hex;
            });
            show('Contrast');
          }}
        >
          {word('Test in Contrast')}
        </button>
        <select
          aria-label={word('Scale export')}
          value={fmt}
          onChange={(e) => format(e.target.value)}
        >
          <option>CSS</option>
          <option>Tailwind 4</option>
          <option>JSON</option>
        </select>
        <button className="ln" onClick={() => handleCopy(output, 'Scales')}>
          {word('Copy scales')}
        </button>
        <button
          className="ln"
          onClick={() => downloadTextFile(output, t.preset + (fmt === 'JSON' ? '.json' : '.css'))}
        >
          {word('Download file')}
        </button>
      </div>
      {preview ? (
        <div
          className="scale-demo"
          style={{ background: active.steps[0]!.hex, color: active.steps.at(-1)!.hex }}
        >
          <h2>{word('Feeding Miso')}</h2>
          {word('Day 3 with the sitter')}
          <div style={{ background: hex, color: getReadableTextColor(hex) }}>
            {word('Serve lunch')}
          </div>
        </div>
      ) : (
        <div className="scale-grid" data-layout={layout}>
          {families.map((f, i) => (
            <div className="family" key={f.id}>
              <button
                aria-pressed={a === f.id}
                onClick={() => {
                  select(i);
                  choose(0);
                }}
              >
                {familyName(f.name)}
              </button>
              {f.steps.map((q, stepIndex) => (
                <button
                  key={q.step}
                  style={{ background: q.hex, color: getReadableTextColor(q.hex) }}
                  title={q.css}
                  onClick={(e) => {
                    select(i);
                    choose(stepIndex);
                    if (e.shiftKey) {
                      edit((d) => {
                        d.contrast.foreground = q.hex;
                      });
                      show('Contrast');
                    } else void handleCopy(q.css, 'Color');
                  }}
                >
                  {q.step}
                </button>
              ))}
            </div>
          ))}
        </div>
      )}
    </Sheet>
  );
}
