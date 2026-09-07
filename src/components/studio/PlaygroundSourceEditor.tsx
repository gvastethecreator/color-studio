import { useMemo, useState, type KeyboardEvent } from 'react';
import { IconPlayerPause, IconPlayerPlay, IconRefresh, IconX } from '@tabler/icons-react';
import { PLAYGROUND_STARTER, SOURCE_LIMIT } from '@/data/playground-starter';
import { prepareCustomMarkup } from '@/lib/playground-export';
import type { PlaygroundSource } from '@/types/studio';

export function PlaygroundSourceEditor({
  source,
  onChange,
  live,
  onLiveChange,
  onRun,
  onClose,
}: {
  source: PlaygroundSource;
  onChange: (source: PlaygroundSource, discrete?: boolean) => void;
  live: boolean;
  onLiveChange: (live: boolean) => void;
  onRun: () => void;
  onClose: () => void;
}) {
  const [language, setLanguage] = useState<'html' | 'css'>('html');
  const omitted = useMemo(() => prepareCustomMarkup(source.html).omitted, [source.html]);
  const value = source[language];
  const tab = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Escape') {
      event.currentTarget.blur();
      return;
    }
    if ((event.ctrlKey || event.metaKey) && event.key === 'Enter') {
      event.preventDefault();
      onRun();
      return;
    }
    if (event.key !== 'Tab' || event.shiftKey) return;
    event.preventDefault();
    const input = event.currentTarget;
    const start = input.selectionStart;
    const next = value.slice(0, start) + '  ' + value.slice(input.selectionEnd);
    if (next.length > SOURCE_LIMIT) return;
    onChange({ ...source, [language]: next });
    requestAnimationFrame(() => input.setSelectionRange(start + 2, start + 2));
  };
  return (
    <section className="pg-source" aria-label="Custom playground code">
      <header>
        <div className="studio-segmented" aria-label="Code language">
          {(['html', 'css'] as const).map((id) => (
            <button
              key={id}
              type="button"
              aria-pressed={language === id}
              data-active={language === id || undefined}
              onClick={() => setLanguage(id)}
            >
              {id.toUpperCase()}
            </button>
          ))}
        </div>
        <div className="pg-source-actions">
          <button
            type="button"
            className="studio-icon-button"
            aria-label={live ? 'Pause live preview' : 'Resume live preview'}
            onClick={() => onLiveChange(!live)}
          >
            {live ? <IconPlayerPause /> : <IconPlayerPlay />}
          </button>
          <button type="button" className="studio-button" onClick={onRun}>
            <IconPlayerPlay />
            Run
          </button>
          <button
            type="button"
            className="studio-icon-button"
            aria-label="Reset custom code to starter"
            onClick={() => onChange({ ...PLAYGROUND_STARTER }, true)}
          >
            <IconRefresh />
          </button>
          <button
            type="button"
            className="studio-icon-button"
            aria-label="Close code editor"
            onClick={onClose}
          >
            <IconX />
          </button>
        </div>
      </header>
      <div className="pg-source-input">
        <textarea
          aria-label={`Custom ${language.toUpperCase()}`}
          autoCapitalize="off"
          autoComplete="off"
          spellCheck={false}
          maxLength={SOURCE_LIMIT}
          value={value}
          onKeyDown={tab}
          onChange={(event) => onChange({ ...source, [language]: event.target.value })}
        />
      </div>
      <footer>
        <span data-live={live || undefined}>
          {live ? 'Live' : 'Paused'} · {value.split('\n').length} lines
        </span>
        <span>
          {value.length.toLocaleString()} / {SOURCE_LIMIT.toLocaleString()}
        </span>
      </footer>
      <p className="pg-source-help">
        Use <code>var(--color-primary)</code>, <code>var(--radius)</code> and your other theme
        tokens. Tab inserts spaces; Escape leaves the editor.
      </p>
      {omitted > 0 && (
        <p className="pg-source-notice" role="status">
          {omitted} unsupported{' '}
          {omitted === 1 ? 'element or attribute is' : 'elements or attributes are'} omitted from
          the preview. Scripts, navigation and remote assets are disabled. Your source stays intact.
        </p>
      )}
    </section>
  );
}
