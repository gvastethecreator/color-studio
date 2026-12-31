import { useWords, Language, englishTemplate } from '@/Language';
import { useLayoutEffect, useState } from 'react';
import { useWall, type Output } from '@/hooks/use-wall';
import { code, formats, figma } from '@/lib/exports-extra';
import { modes } from '@/lib/wall';
import { downloadTextFile } from '@/lib/file';
import { buildCustomDocument, buildTemplateDocument } from '@/lib/playground-export';
import preview from '@/styles/preview.css?inline';
import { downloadPixels } from './PicturePane';
import { Sheet } from './Sheet';
import type { ColorFormat } from '@/lib/color-formats';
const labels = {
  Colors: 'Colors',
  'All tones': 'Tones',
  Charts: 'Chart colors',
  Interface: 'Interface colors',
  Pixels: 'Palette',
  Gradient: 'Gradient',
  Page: 'Clean CSS',
};
export function TakeAway() {
  const { term, word } = useWords();

  const {
    s,
    wall,
    what,
    take,
    show,
    panel,
    pixels,
    report,
    edit,
    handleCopy,
    notify,
    live,
    ran,
    side,
  } = useWall();
  const [fmt, set] = useState('CSS'),
    [notation, format] = useState<ColorFormat>('hex'),
    [html, store] = useState('');
  const current = (what === 'Pixels' && !pixels) || (what === 'Page' && !report) ? 'Colors' : what;
  const choices = formats[current].filter(
    (f) => f !== 'HTML' || side === 'App' || side === 'Poster',
  );
  const f = choices.includes(fmt) ? fmt : choices[0]!;
  const text = f === 'HTML' ? html : code(s, wall, current, f, notation, pixels, report);
  const previewText = text === 'Drag across the wall to make a gradient.' ? word(text) : text;
  const name =
    s.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'color-studio';
  const download = f === 'PNG' || f === 'Figma' || f === 'HTML';
  useLayoutEffect(() => {
    if (f === 'HTML') {
      const g = s.playground,
        el = document.querySelector<HTMLElement>('.playground-preview[data-mode="' + g.mode + '"]');
      if (side === 'Poster' || g.template === 'poster') {
        const art = document.querySelector('.stg > .art')?.cloneNode(true) as
          | SVGElement
          | undefined;
        if (art) {
          englishTemplate(art);
          for (const piece of art.querySelectorAll('g'))
            for (const attr of piece.getAttributeNames())
              if (attr.startsWith('data-') || attr === 'tabindex' || attr === 'role')
                piece.removeAttribute(attr);
          store(
            '<!doctype html><html lang="en"><meta charset="utf-8"><title>Color Studio · Poster</title><style>body{margin:0;background:#111}svg{font-family:system-ui,sans-serif;display:block;height:100vh;max-width:100%;margin:auto}</style>' +
              art.outerHTML +
              '</html>',
          );
        }
      } else if (g.template === 'custom')
        store(buildCustomDocument(live ? g.source : ran, g, g.mode));
      else if (el) store(buildTemplateDocument(el, g, preview));
    }
  }, [f, s.playground, live, ran, panel, side]);
  function copy(file = false) {
    if (f === 'Figma') {
      for (const m of modes)
        downloadTextFile(figma(wall, m), name + '.' + m + '.tokens.json', 'application/json');
      notify('Two files. In Figma, import each one as a mode');
    } else if (f === 'PNG' && pixels) {
      downloadPixels(pixels.img, name);
      notify('Two pictures, at 1x and at 8x');
    } else if (file || download) {
      const ext: Record<string, string> = {
        JSON: 'json',
        Tokens: 'tokens.json',
        'Old to new': 'json',
        SVG: 'svg',
        'GPL for Aseprite': 'gpl',
        'HEX list': 'txt',
        HTML: 'html',
      };
      if (!downloadTextFile(text, name + '.' + (ext[f] ?? 'css')))
        notify('File download is unavailable');
    } else void handleCopy(text, labels[current]);
  }
  return (
    <>
      <footer>
        <Language />
        <div className="fm">
          <div>
            {(Object.keys(formats) as Output[])
              .filter((k) =>
                k === 'Pixels' ? pixels && s.wall.pix.on : k === 'Page' ? report : true,
              )
              .map((k) => (
                <button
                  key={k}
                  aria-pressed={current === k}
                  onClick={() => {
                    take(k);
                    set(formats[k][0]!);
                  }}
                >
                  {term(k)}
                </button>
              ))}
          </div>
          <div>
            {choices.map((k) => (
              <button key={k} aria-pressed={f === k} onClick={() => set(k)}>
                {term(k)}
              </button>
            ))}
            {f === 'HTML' && side === 'App' && s.playground.template !== 'poster' && (
              <select
                aria-label={word('HTML theme')}
                value={s.playground.mode}
                onChange={(e) => {
                  const mode = e.target.value as 'light' | 'dark';
                  edit((d) => {
                    d.playground.mode = mode;
                  });
                }}
              >
                <option value="light">{word('Light')}</option>
                <option value="dark">{word('Dark')}</option>
              </select>
            )}
            {['Colors', 'All tones'].includes(current) && (
              <select
                aria-label={word('Color format')}
                value={notation}
                onChange={(e) => format(e.target.value as ColorFormat)}
              >
                {['HEX', 'RGB', 'HSL', 'OKLCH', 'OKLab'].map((k) => (
                  <option key={k} value={k.toLowerCase()}>
                    {term(k)}
                  </option>
                ))}
              </select>
            )}
            {['Colors', 'All tones', 'Interface', 'Charts'].includes(current) && (
              <button
                aria-pressed={s.wall.p3}
                onClick={() =>
                  edit((d) => {
                    d.wall.p3 = !d.wall.p3;
                  })
                }
              >
                P3
              </button>
            )}
            <button className="compact-only" onClick={() => show('Code')}>
              {word('See all')}
            </button>
          </div>
        </div>
        <code className="cd">
          {previewText
            .split('\n')
            .map((x) => x.trim())
            .filter((l) => l && !/^[:@{}.[\]/]/.test(l))
            .join('  ')}
        </code>
        <button className="ln" onClick={() => show('Code')}>
          {word('See all')}
        </button>
        <button
          className="go"
          disabled={!text || (current === 'Gradient' && s.gradient.stops.length < 2)}
          onClick={() => copy()}
        >
          {download ? word('Download file') : word('Copy')}
        </button>
      </footer>
      {panel === 'Code' && (
        <Sheet
          title={term(current) + ' · ' + term(f)}
          actions={
            <>
              <button className="ln" onClick={() => copy(true)}>
                {word('Download file')}
              </button>
              {(!download || f === 'HTML') && (
                <button className="ln" onClick={() => void handleCopy(text, labels[current])}>
                  {word('Copy')}
                </button>
              )}
            </>
          }
        >
          <pre>{previewText}</pre>
          {f === 'Figma' && <pre>{figma(wall, 'dark')}</pre>}
        </Sheet>
      )}
    </>
  );
}
