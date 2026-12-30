import { useWords } from '@/Language';
import { useLayoutEffect, useMemo, useRef, useState, type RefObject } from 'react';
import { PlaygroundPreview } from '@/components/studio/PlaygroundPreview';
import { buildCustomDocument } from '@/lib/playground-export';
import { PREVIEW_WIDTHS } from '@/lib/playground-theme';
import type {
  PlaygroundDesign,
  PlaygroundRole,
  PlaygroundSource,
  PlaygroundState,
  ThemeMode,
} from '@/types/studio';

export function PlaygroundCanvas({
  state,
  design = state,
  mode = state.mode,
  title,
  source,
  inspecting,
  selectedRole,
  onInspect,
  onActivate,
  reference = false,
  exportRef,
}: {
  state: PlaygroundState;
  design?: PlaygroundDesign;
  mode?: ThemeMode;
  title: string;
  source: PlaygroundSource;
  inspecting: boolean;
  selectedRole: PlaygroundRole;
  onInspect: (role: PlaygroundRole) => void;
  onActivate?: () => void;
  reference?: boolean;
  exportRef?: RefObject<HTMLDivElement | null>;
}) {
  const { term, word, es } = useWords();

  const viewportRef = useRef<HTMLDivElement>(null);
  const paperRef = useRef<HTMLDivElement>(null);
  const [available, setAvailable] = useState(640);
  const [height, setHeight] = useState(850);
  const width =
    state.viewport === 'fit' ? Math.max(280, available) : PREVIEW_WIDTHS[state.viewport];
  const scale = Math.min(1, available / width);
  useLayoutEffect(() => {
    const viewport = viewportRef.current;
    const paper = paperRef.current;
    if (!viewport || !paper) return;
    const measure = () => {
      if (viewport.clientWidth) setAvailable(viewport.clientWidth);
      if (paper.offsetHeight) setHeight(paper.offsetHeight);
    };
    const observer = new ResizeObserver(measure);
    observer.observe(viewport);
    observer.observe(paper);
    measure();
    return () => observer.disconnect();
  }, [state.template]);
  const document = useMemo(
    () =>
      state.template === 'custom' ? buildCustomDocument(source, design, mode, state.vision) : '',
    [source, design, mode, state.vision, state.template],
  );
  return (
    <section className="pg-board" data-reference={reference || undefined} aria-label={term(title)}>
      <header className="pg-board-heading">
        <div>
          <span className="pg-board-dot" data-mode={mode} />
          <strong>{term(title)}</strong>
        </div>
        <span>
          {Math.round(width)}px <i>·</i> {Math.round(scale * 100)}%
        </span>
        {onActivate && (
          <button type="button" onClick={onActivate}>
            {word('Edit')} {term(mode)}
          </button>
        )}
      </header>
      <div className="pg-board-viewport" ref={viewportRef}>
        <div
          className="pg-board-footprint"
          style={{
            width: width * scale,
            height: state.viewport === 'fit' ? 'auto' : height * scale,
          }}
        >
          <div
            ref={paperRef}
            className="pg-board-paper"
            style={{ width, transform: `scale(${scale})` }}
          >
            {state.template === 'custom' ? (
              <iframe
                title={es ? 'HTML propio · ' + term(title) : `${title} custom HTML`}
                className="pg-custom-frame"
                sandbox=""
                referrerPolicy="no-referrer"
                srcDoc={document}
                style={{ height: state.viewport === 'mobile' ? 844 : 820 }}
              />
            ) : (
              <PlaygroundPreview
                rootRef={exportRef}
                design={design}
                mode={mode}
                template={state.template}
                inspecting={!reference && inspecting}
                selectedRole={selectedRole}
                onInspect={onInspect}
              />
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
