import { useWords } from '@/Language';
import { useEffect } from 'react';
import { ToastProvider } from './components/ui/toast';
import { useController, Context, tabs, useWall } from './hooks/use-wall';
import { SeenBy } from './components/wall/SeenBy';
import { Ask } from './components/wall/Ask';
import { Wall } from './components/wall/Wall';
import { AddBar } from './components/wall/AddBar';
import { HowPanel } from './components/wall/HowPanel';
import { TunePanel } from './components/wall/TunePanel';
import { FixBar } from './components/wall/FixBar';
import { VersionCompare } from './components/wall/VersionCompare';
import { AppPane, Options } from './components/wall/AppPane';
import { ChartsPane } from './components/wall/ChartsPane';
import { Poster } from './components/wall/Poster';
import { Scene } from './components/wall/Scene';
import { MixPane } from './components/wall/MixPane';
import { GradientPane } from './components/wall/GradientPane';
import { PicturePane, openImage } from './components/wall/PicturePane';
import { PagePane } from './components/wall/PagePane';
import { TakeAway } from './components/wall/TakeAway';
import { OpenSheet, Scale } from './components/wall/OpenSheet';
import { More } from './components/wall/More';
import { modes, pasted } from './lib/wall';
import { parseColorInput } from './lib/color-input';
import { PAGE_MARK } from './lib/page-audit';

const panes = {
  App: AppPane,
  Charts: ChartsPane,
  Poster,
  Scene,
  Mix: MixPane,
  Gradient: GradientPane,
  Picture: PicturePane,
  Page: PagePane,
};
function Studio() {
  const { term, word } = useWords();

  const { s, side, go, panel, visited, options, update, openPhoto, notify, add, analyze, show } =
    useWall();
  const Pane = panes[side];
  function image(f: File) {
    void openImage(f)
      .then(openPhoto)
      .catch((e) => notify(e.message));
  }
  useEffect(() => {
    function paste(e: ClipboardEvent) {
      if (
        e.defaultPrevented ||
        (e.target instanceof HTMLElement &&
          e.target.closest('input,textarea,select,[contenteditable]'))
      )
        return;
      const file = e.clipboardData?.files[0];
      if (file) {
        image(file);
        return;
      }
      const t = e.clipboardData?.getData('text') ?? '';
      if (t.startsWith(PAGE_MARK) || /\{[^}]*:/.test(t)) return analyze(t);
      const one = parseColorInput(t),
        colors = one ? [one.hex] : pasted(t);
      if (colors.length) add(colors, one?.mapped);
      else notify('No colors in that text');
    }
    window.addEventListener('paste', paste);
    return () => window.removeEventListener('paste', paste);
  });
  return (
    <div
      id="app"
      data-side={side.toLowerCase()}
      onDragOver={(e) => e.preventDefault()}
      onDrop={(e) => {
        e.preventDefault();
        const f = e.dataTransfer.files[0];
        if (f) image(f);
      }}
      onPointerDown={(e) => {
        if (
          (panel === 'tune' || panel === 'how') &&
          !(e.target as Element).closest('.pop,.add,.tn,.site-language')
        )
          show(null);
      }}
    >
      <SeenBy />
      <Ask />
      <Wall />
      <AddBar />
      <main className="view">
        <nav className="vt">
          {tabs
            .filter((t) => t !== 'Page' || visited)
            .map((t) => (
              <button key={t} data-side={t} aria-pressed={side === t} onClick={() => go(t)}>
                {term(t)}
              </button>
            ))}
        </nav>
        {side === 'App' && options && <Options />}
        {(side === 'App' || side === 'Charts') && (
          <div className="mob">
            {modes.map((mode) => (
              <button
                key={mode}
                aria-pressed={s.playground.mode === mode}
                onClick={() =>
                  update(
                    (doc) => ({
                      ...doc,
                      studio: { ...doc.studio, playground: { ...doc.studio.playground, mode } },
                    }),
                    { record: false },
                  )
                }
              >
                {mode === 'light' ? word('Light') : word('Dark')}
              </button>
            ))}
          </div>
        )}
        <VersionCompare>
          <Pane />
        </VersionCompare>
        {!['Gradient', 'Mix'].includes(side) && <FixBar />}
      </main>
      <TakeAway />
      {panel === 'how' && <HowPanel />}
      {panel === 'tune' && <TunePanel />}
      {panel === 'Open' && <OpenSheet />}
      {panel === 'Scale' && <Scale />}
      <More />
    </div>
  );
}
export default function App() {
  const value = useController();
  return (
    <ToastProvider>
      <Context.Provider value={value}>
        <Studio />
      </Context.Provider>
    </ToastProvider>
  );
}
