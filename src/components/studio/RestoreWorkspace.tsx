import { useWords } from '@/Language';
import { useRef, useState } from 'react';
import { IconUpload } from '@/components/Icons';
import { StudioDialog } from '@/components/studio/StudioDialog';
import { PaletteStrip } from '@/components/studio/PaletteStrip';
import { MAX_PROJECT_BYTES, parseProject, type StudioDocument } from '@/lib/project-file';

export function RestoreWorkspace({ onRestore }: { onRestore: (document: StudioDocument) => void }) {
  const { term, word } = useWords();

  const input = useRef<HTMLInputElement>(null);
  const [open, setOpen] = useState(false);
  const [candidate, setCandidate] = useState<StudioDocument | null>(null);
  const [error, setError] = useState('');
  const [reading, setReading] = useState(false);
  return (
    <>
      <button type="button" className="studio-button" onClick={() => setOpen(true)}>
        <IconUpload />
        {word('Restore workspace')}
      </button>
      <StudioDialog
        open={open}
        onOpenChange={setOpen}
        title={word('Restore a workspace')}
        description={word(
          'Bring back a full backup: palette, gradient, scales, playground, settings, and library.',
        )}
      >
        <input
          ref={input}
          type="file"
          accept=".json"
          className="sr-only"
          aria-label={word('Workspace backup file')}
          onChange={async (event) => {
            const file = event.target.files?.[0];
            event.target.value = '';
            if (!file) return;
            setReading(true);
            setError('');
            setCandidate(null);
            try {
              if (file.size > MAX_PROJECT_BYTES)
                throw new Error('Choose a workspace backup smaller than 2 MB.');
              setCandidate(parseProject(await file.text()));
            } catch (reason) {
              setError(reason instanceof Error ? reason.message : 'Unable to read this backup.');
            } finally {
              setReading(false);
            }
          }}
        />
        <button
          type="button"
          className="studio-button"
          disabled={reading}
          onClick={() => input.current?.click()}
        >
          <IconUpload />
          {reading ? word('Reading backup…') : word('Choose backup file')}
        </button>
        {error && (
          <p className="studio-field-error" role="alert">
            {term(error)}
          </p>
        )}
        {candidate && (
          <div className="workspace-restore-preview">
            <PaletteStrip colors={candidate.studio.palette.colors} />
            <strong>{candidate.studio.name}</strong>
            <p>
              {candidate.studio.library.length} {word('saved palettes ·')}{' '}
              {candidate.studio.gradient.stops.length} {word('gradient stops ·')}{' '}
              {Object.keys(candidate.customPresets).length} {word('custom scale presets')}
            </p>
          </div>
        )}
        <p className="studio-caption">
          {word(
            'Restoring replaces your current workspace and library. You can undo the restore while this tab stays open. To add palettes to your library, use Import colors.',
          )}
        </p>
        <div className="studio-dialog-actions">
          <button type="button" className="studio-button" onClick={() => setOpen(false)}>
            {word('Cancel')}
          </button>
          <button
            type="button"
            className="studio-button studio-button-primary"
            disabled={!candidate || reading}
            onClick={() => {
              if (candidate) {
                onRestore(candidate);
                setCandidate(null);
                setOpen(false);
              }
            }}
          >
            {word('Restore this workspace')}
          </button>
        </div>
      </StudioDialog>
    </>
  );
}
