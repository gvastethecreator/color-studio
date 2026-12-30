import { useWords } from '@/Language';
import { useRef } from 'react';
import { useWall } from '@/hooks/use-wall';
import { READER } from '@/lib/page-audit';
import { extract, openImage } from './PicturePane';
import bakery from './bakery.txt?raw';
import type { Studio } from '@/lib/wall';
export function PagePane() {
  const { word, es } = useWords();

  const { input, type, analyze, handleCopy, notify, page, setPage, report, edit, take, s, color } =
      useWall(),
    file = useRef<HTMLInputElement>(null);
  if (!page || !report)
    return (
      <div className="pg em">
        <p className="se">
          {word('Paste the CSS of a page. You get back the few colors it really needs.')}
        </p>
        <textarea
          aria-label={word('Page CSS')}
          placeholder=".card { color: #6d6d74; background: #fafafa }"
          value={input}
          onChange={(e) => type(e.target.value)}
        />
        <div className="ac">
          <button className="bt" onClick={() => analyze(input)}>
            {word('Check it')}
          </button>
          <button className="ln" onClick={() => analyze(bakery)}>
            {word('Try an example')}
          </button>
          <button className="ln" onClick={() => file.current?.click()}>
            {word('From a screenshot')}
          </button>
          <input
            type="file"
            hidden
            ref={file}
            aria-label={word('Screenshot')}
            accept="image/*"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f)
                void openImage(f)
                  .then((c) =>
                    analyze(
                      '',
                      extract(c, 12).map((q) => ({
                        hex: q.hex,
                        n: Math.max(1, Math.round(q.weight * 100)),
                      })),
                    ),
                  )
                  .catch((err) => notify(err.message));
              e.target.value = '';
            }}
          />
        </div>
        <h3>{word('From a page that is open')}</h3>
        <ol>
          <li>{word('Open the page and press F12, then Console.')}</li>
          <li>
            <button className="ln" onClick={() => handleCopy(READER, 'Reader')}>
              {word('Copy this reader')}
            </button>{' '}
            {word('and paste it there. Nothing leaves your computer.')}
          </li>
          <li>{word('Come back and paste what it copied here.')}</li>
        </ol>
      </div>
    );
  function apply(t: Studio) {
    edit((d) => {
      d.palette = t.palette;
      d.wall = t.wall;
      d.name = t.name;
    });
  }
  const mine = s.palette.colors.join() === page.mine.palette.colors.join();
  return (
    <div className="pg">
      <p className="big">
        <b>{page.uses.length}</b> {word('colors in use.')} <b>{report.counts.size}</b>{' '}
        {word('do the same work.')}
      </p>
      <div className="ac">
        <div className="sw">
          <button aria-pressed={!mine} onClick={() => apply(page.own)}>
            {word('Its own colors')}
          </button>
          <button aria-pressed={mine} onClick={() => apply(page.mine)}>
            {word('My wall')}
          </button>
        </div>
        <button
          className="ln"
          onClick={() => {
            setPage(undefined);
            type('');
            take('Colors');
          }}
        >
          {word('Another page')}
        </button>
      </div>
      {!!page.pairs.length && (
        <h3>
          {report.fixes.length
            ? report.fixes.length +
              (es
                ? ' textos difíciles de leer. Acá están corregidos'
                : ' texts are hard to read. Fixed here')
            : word('Every text reads')}
        </h3>
      )}
      {report.fixes.map((f, i) => (
        <div className="pr" key={i}>
          <code>{f.sel}</code>
          <span style={{ background: color(f.bg), color: color(f.fg) }}>
            Aa <b>{f.r0.toFixed(1)}</b>
          </span>
          →
          <span style={{ background: color(f.bg1), color: color(f.hex) }}>
            Aa <b>{f.r1.toFixed(1)}</b>
          </span>
        </div>
      ))}
      <h3>{word('What becomes what')}</h3>
      {report.groups.map((g) => (
        <div className="mg" key={g.hex}>
          <div>
            {g.all.map((u) => (
              <i key={u.hex} style={{ background: color(u.hex) }} title={u.hex} />
            ))}
          </div>
          →<i style={{ background: color(g.to.hex) }} />
          <b>{g.to.name}</b>
        </div>
      ))}
    </div>
  );
}
