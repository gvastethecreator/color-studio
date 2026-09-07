import { useRef, useState } from 'react';
import {
  IconArrowUpRight,
  IconBookmark,
  IconDownload,
  IconHeart,
  IconPlus,
  IconSearch,
  IconTrash,
  IconUpload,
} from '@tabler/icons-react';
import { RestoreWorkspace } from '@/components/studio/RestoreWorkspace';
import type { StudioDocument } from '@/lib/project-file';
import { StudioDialog } from '@/components/studio/StudioDialog';
import { PaletteStrip } from '@/components/studio/PaletteStrip';
import { parsePaletteImport } from '@/lib/palette-workflow';
import { downloadTextFile } from '@/lib/file';
import type { SavedPalette, StudioNotify } from '@/types/studio';

const INSPIRATION = [
  { name: 'Sunday morning', colors: ['#F8F3E7', '#D8D9C1', '#8A9A79', '#DBA67B', '#404C42'] },
  { name: 'Electric dreams', colors: ['#171C28', '#C2F970', '#7D7DF8', '#E5E2F5', '#F9907B'] },
  { name: 'Out of office', colors: ['#F2E5D5', '#F8AF88', '#DB6349', '#4B7675', '#1D4248'] },
  { name: 'Soft signal', colors: ['#F8F4FF', '#DCD3F5', '#9A89CA', '#594777', '#272137'] },
  { name: 'After the rain', colors: ['#D9E8E7', '#A8C2BB', '#587976', '#E0B27D', '#243F3B'] },
  { name: 'Print club', colors: ['#F4EBD8', '#EBA832', '#E94D35', '#384B99', '#292C29'] },
  { name: 'Warm welcome', colors: ['#FFF5EB', '#EACBBB', '#C68D7C', '#944C46', '#4D3038'] },
  { name: 'Deep end', colors: ['#101B30', '#23436B', '#598DA0', '#ADD5CF', '#E9ECD9'] },
];

interface LibraryProps {
  library: SavedPalette[];
  onUse: (colors: string[], name: string) => void;
  onSaveCurrent: () => void;
  onUpdate: (id: string, patch: Partial<Pick<SavedPalette, 'name' | 'favorite'>>) => void;
  onRemove: (id: string) => void;
  onImport: (palettes: Array<{ name: string; colors: string[]; favorite?: boolean }>) => void;
  onRestore: (document: StudioDocument) => void;
  onNotify: StudioNotify;
}

export function PaletteLibrary({
  library,
  onUse,
  onSaveCurrent,
  onUpdate,
  onRemove,
  onImport,
  onRestore,
  onNotify,
}: LibraryProps) {
  const [query, setQuery] = useState('');
  const [favorites, setFavorites] = useState(false);
  const [importOpen, setImportOpen] = useState(false);
  const [draft, setDraft] = useState('');
  const [error, setError] = useState('');
  const [reading, setReading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const matches = (item: { name: string; colors: string[] }) =>
    `${item.name} ${item.colors.join(' ')}`.toLowerCase().includes(query.toLowerCase().trim());
  const saved = library.filter((item) => matches(item) && (!favorites || item.favorite));
  const ideas = INSPIRATION.filter(matches);
  const importColors = () => {
    try {
      onImport(parsePaletteImport(draft));
      setDraft('');
      setError('');
      setImportOpen(false);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Unable to import these colors.');
    }
  };
  const exportLibrary = () => {
    const ok = downloadTextFile(
      JSON.stringify({ version: 1, palettes: library }, null, 2),
      'color-studio-library.json',
      'application/json',
    );
    onNotify(ok ? 'Library exported.' : 'Download is unavailable in this browser.', {
      type: ok ? 'success' : 'error',
    });
  };
  return (
    <section className="studio-full-workspace library-workspace" aria-labelledby="library-title">
      <header className="studio-tool-header">
        <div>
          <p className="studio-eyebrow">07 / Keep the good ones</p>
          <h2 id="library-title">Your color library</h2>
          <p>A home for your favorites, discoveries, and future directions.</p>
        </div>
        <div className="studio-header-actions">
          <RestoreWorkspace onRestore={onRestore} />
          <button
            type="button"
            className="studio-button"
            onClick={exportLibrary}
            disabled={!library.length}
          >
            <IconDownload />
            Export library
          </button>
          <button
            type="button"
            className="studio-button studio-button-primary"
            onClick={() => setImportOpen(true)}
          >
            <IconUpload />
            Import colors
          </button>
        </div>
      </header>
      <div className="library-toolbar">
        <label className="studio-search">
          <IconSearch />
          <input
            aria-label="Search palettes"
            placeholder="Search by name or hex…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>
        <button
          type="button"
          className="studio-button"
          aria-pressed={favorites}
          data-active={favorites || undefined}
          onClick={() => setFavorites(!favorites)}
        >
          <IconHeart />
          Favorites
        </button>
        <span>{library.length} / 200 saved</span>
      </div>
      <div className="library-section-heading">
        <h3>
          Saved palettes <span>{saved.length}</span>
        </h3>
        <button type="button" className="studio-button" onClick={onSaveCurrent}>
          <IconPlus />
          Save current palette
        </button>
      </div>
      {saved.length ? (
        <div className="library-grid">
          {saved.map((item) => (
            <article className="library-card" key={item.id}>
              <button
                type="button"
                className="library-card-open"
                aria-label={`Open ${item.name}`}
                onClick={() => onUse(item.colors, item.name)}
              >
                <PaletteStrip colors={item.colors} />
                <span>
                  Open palette
                  <IconArrowUpRight />
                </span>
              </button>
              <div className="library-card-info">
                <input
                  key={`${item.id}-${item.name}`}
                  aria-label={`Rename ${item.name}`}
                  defaultValue={item.name}
                  maxLength={80}
                  onBlur={(e) => {
                    const name = e.target.value.trim() || item.name;
                    if (name !== item.name) onUpdate(item.id, { name });
                    else e.target.value = name;
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') e.currentTarget.blur();
                    if (e.key === 'Escape') {
                      e.currentTarget.value = item.name;
                      e.currentTarget.blur();
                    }
                  }}
                />
                <div>
                  <span>{item.colors.length} colors</span>
                  <button
                    className="studio-icon-button"
                    type="button"
                    aria-label={`${item.favorite ? 'Unfavorite' : 'Favorite'} ${item.name}`}
                    aria-pressed={item.favorite}
                    onClick={() => onUpdate(item.id, { favorite: !item.favorite })}
                  >
                    <IconHeart fill={item.favorite ? 'currentColor' : 'none'} />
                  </button>
                  <button
                    type="button"
                    className="studio-icon-button"
                    aria-label={`Remove ${item.name}`}
                    onClick={() => onRemove(item.id)}
                  >
                    <IconTrash />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="library-empty">
          <IconBookmark />
          <h3>
            {query || favorites ? 'No palettes match yet.' : 'Your next favorite belongs here.'}
          </h3>
          <p>
            {query || favorites
              ? 'Try a different search or turn off the favorites filter.'
              : 'Save the palette you are working on, import your colors, or start with a direction below.'}
          </p>
          {!query && !favorites && (
            <button type="button" className="studio-button" onClick={onSaveCurrent}>
              <IconPlus />
              Save your first palette
            </button>
          )}
        </div>
      )}
      {!favorites && (
        <>
          <div className="library-section-heading">
            <div>
              <p className="studio-eyebrow">A LITTLE INSPIRATION</p>
              <h3>Start with a direction</h3>
            </div>
            <span>Made for exploration</span>
          </div>
          <div className="library-grid">
            {ideas.map((item) => (
              <article className="library-card" key={item.name}>
                <button
                  type="button"
                  className="library-card-open"
                  aria-label={`Open ${item.name}`}
                  onClick={() => onUse(item.colors, item.name)}
                >
                  <PaletteStrip colors={item.colors} />
                  <span>
                    Make it yours
                    <IconArrowUpRight />
                  </span>
                </button>
                <div className="library-card-info">
                  <strong>{item.name}</strong>
                  <div>
                    <span>{item.colors.length} colors</span>
                    <button
                      type="button"
                      className="studio-icon-button"
                      aria-label={`Save ${item.name}`}
                      onClick={() => {
                        try {
                          onImport([item]);
                        } catch (reason) {
                          onNotify(reason instanceof Error ? reason.message : 'Library is full.', {
                            type: 'error',
                          });
                        }
                      }}
                    >
                      <IconPlus />
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </>
      )}
      <StudioDialog
        open={importOpen}
        onOpenChange={setImportOpen}
        title="Bring your colors"
        description="Paste colors, CSS variables, or palette JSON. You can import a full library too."
      >
        <input
          ref={inputRef}
          type="file"
          accept=".json,.txt,.css"
          className="sr-only"
          aria-label="Palette import file"
          onChange={async (e) => {
            const file = e.target.files?.[0];
            if (!file) return;
            e.target.value = '';
            setReading(true);
            setError('');
            try {
              if (file.size > 250_000) throw new Error('Choose a file smaller than 250 KB.');
              setDraft(await file.text());
            } catch (reason) {
              setError(reason instanceof Error ? reason.message : 'Unable to read this file.');
            } finally {
              setReading(false);
            }
          }}
        />
        <button
          type="button"
          className="studio-button"
          onClick={() => inputRef.current?.click()}
          disabled={reading}
        >
          <IconUpload />
          {reading ? 'Reading file…' : 'Choose a file'}
        </button>
        <label className="studio-field">
          <span className="studio-label">Colors or palette data</span>
          <textarea
            className="studio-code-output"
            aria-label="Colors to import"
            placeholder="#C2F970, #171C28, #7D7DF8, #E5E2F5"
            value={draft}
            maxLength={250_000}
            onChange={(e) => {
              setDraft(e.target.value);
              setError('');
            }}
          />
        </label>
        {error && (
          <p className="studio-field-error" role="alert">
            {error}
          </p>
        )}
        <div className="studio-dialog-actions">
          <span className="studio-caption">2–12 colors per palette · 250 KB maximum</span>
          <button
            type="button"
            className="studio-button studio-button-primary"
            disabled={reading || !draft.trim()}
            onClick={importColors}
          >
            <IconPlus />
            Import to library
          </button>
        </div>
      </StudioDialog>
    </section>
  );
}
