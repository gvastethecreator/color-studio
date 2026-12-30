import { useWords, Language } from '@/Language';
import { useWall } from '@/hooks/use-wall';
import { VIEWS } from '@/lib/looks';
import { BrandLogo } from '../BrandLogo';
import { Icon } from './Controls';
export function SeenBy() {
  const { term, word, es } = useWords();

  const {
    s,
    edit,
    update,
    show,
    panel,
    handleThemeToggle,
    handleShare,
    handleSavePalette,
    canRedo,
    canUndo,
    back,
    look,
    checks,
    saveStatus,
    retrySave,
    dismiss,
  } = useWall();
  return (
    <header>
      <BrandLogo />
      <Language />
      <button className="tb" onClick={() => show(panel === 'Open' ? null : 'Open')}>
        {word('Open')}
      </button>
      <input
        className="nm"
        aria-label={word('Name of this set')}
        value={es && s.name === 'Untitled' ? '' : s.name}
        placeholder={es && s.name === 'Untitled' ? word('Untitled') : undefined}
        maxLength={80}
        onChange={(e) => {
          const v = e.target.value;
          edit((d) => {
            d.name = v;
          }, 'name');
        }}
      />
      <div role="group" className="look" aria-label={word('Seen by')}>
        <i>{word('Seen by')}</i>
        {VIEWS.map((v) => {
          const n = checks.get(v.id)!.length;
          return (
            <button
              key={v.id}
              title={term(v.long)}
              aria-label={
                term(v.label) + '. ' + term(v.long) + '. ' + n + (es ? ' problemas' : ' issues')
              }
              aria-pressed={look === v.id}
              onClick={() => {
                dismiss();
                update(
                  (doc) => ({
                    ...doc,
                    studio: {
                      ...doc.studio,
                      wall: { ...doc.studio.wall!, sun: v.id === 'sun' },
                      playground: {
                        ...doc.studio.playground,
                        vision: v.id === 'sun' ? 'normal' : v.id,
                      },
                    },
                  }),
                  { record: false },
                );
              }}
            >
              {term(v.label)}
              {n > 0 && <b>{n}</b>}
            </button>
          );
        })}
      </div>
      <div className="rt">
        <button
          className="ib"
          disabled={!canUndo}
          title={word('Undo (Ctrl Z)')}
          aria-label={word('Undo')}
          onClick={() => back()}
        >
          <Icon d="M9 14 4 9l5-5M4 9h10a6 6 0 0 1 0 12h-3" />
        </button>
        <button
          className="ib"
          data-a="redo"
          disabled={!canRedo}
          title={word('Redo (Ctrl Shift Z)')}
          aria-label={word('Redo')}
          onClick={() => back(true)}
        >
          <Icon d="m15 14 5-5-5-5M20 9H10a6 6 0 0 0 0 12h3" />
        </button>
        <button className="tb" data-a="link" onClick={handleShare}>
          {word('Copy link')}
        </button>
        <button className="tb" onClick={handleSavePalette}>
          {word('Save')}
        </button>
        <button
          className="ib"
          aria-label={word('Dark or light surround')}
          title={word('Dark or light surround')}
          onClick={handleThemeToggle}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" strokeWidth="1.9" />
            <path d="M12 3.5v17a8.5 8.5 0 0 0 0-17" fill="currentColor" />
          </svg>
        </button>
      </div>
      {saveStatus === 'error' && (
        <button className="toast" onClick={retrySave}>
          {word('Not saved · Retry save')}
        </button>
      )}
    </header>
  );
}
