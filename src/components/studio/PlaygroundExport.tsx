import { useState } from 'react';
import { IconCopy, IconDownload } from '@tabler/icons-react';
import { StudioDialog } from '@/components/studio/StudioDialog';
import {
  buildCustomDocument,
  buildTemplateDocument,
  serializeThemeCss,
  serializeThemeTokens,
} from '@/lib/playground-export';
import { downloadTextFile } from '@/lib/file';
import previewStyles from '@/styles/playground.css?inline';
import type { PlaygroundSource, PlaygroundState, StudioNotify } from '@/types/studio';

export function PlaygroundExport({
  open,
  onOpenChange,
  state,
  source,
  getPreview,
  onCopy,
  onNotify,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  state: PlaygroundState;
  source: PlaygroundSource;
  getPreview: () => HTMLElement | null;
  onCopy: (text: string, label: string) => void;
  onNotify: StudioNotify;
}) {
  const [format, setFormat] = useState<'css' | 'tokens' | 'html'>('css');
  if (!open) return null;
  const preview = getPreview();
  const content =
    format === 'css'
      ? serializeThemeCss(state)
      : format === 'tokens'
        ? serializeThemeTokens(state)
        : state.template === 'custom'
          ? buildCustomDocument(source, state, state.mode)
          : preview
            ? buildTemplateDocument(preview, state, previewStyles)
            : '';
  const download = () => {
    const filename =
      format === 'css'
        ? 'color-studio-theme.css'
        : format === 'tokens'
          ? 'color-studio.tokens.json'
          : 'color-studio-preview.html';
    const ok = downloadTextFile(
      content,
      filename,
      format === 'tokens' ? 'application/json' : format === 'html' ? 'text/html' : 'text/css',
    );
    onNotify(ok ? `Downloaded ${filename}.` : 'Download is unavailable. Copy the code instead.', {
      type: ok ? 'success' : 'error',
    });
  };
  return (
    <StudioDialog
      open={open}
      onOpenChange={onOpenChange}
      title="Export theme"
      description="Both color themes and your design settings, ready to use."
    >
      <div className="export-format-tabs" aria-label="Theme export format">
        {(['css', 'tokens', 'html'] as const).map((id) => (
          <button
            key={id}
            type="button"
            className="studio-button"
            aria-pressed={format === id}
            data-active={format === id || undefined}
            onClick={() => setFormat(id)}
          >
            {id === 'css' ? 'CSS variables' : id === 'tokens' ? 'DTCG tokens' : 'HTML preview'}
          </button>
        ))}
      </div>
      <p className="studio-caption">
        {format === 'css'
          ? 'Apply data-theme="light" or data-theme="dark" to choose a theme. Includes type, radius and spacing.'
          : format === 'tokens'
            ? 'DTCG 2025.10 color, dimension and font-family tokens. Light and dark are separate groups.'
            : 'A standalone HTML and CSS preview. Keeps authored colors and form values. Demo interactions and vision simulation are excluded.'}
      </p>
      <textarea
        className="studio-code-output pg-export-code"
        aria-label="Theme export code"
        readOnly
        value={content}
      />
      <div className="studio-dialog-actions">
        <button
          type="button"
          className="studio-button"
          disabled={!content}
          onClick={() => onCopy(content, 'Theme export')}
        >
          <IconCopy />
          Copy code
        </button>
        <button
          type="button"
          className="studio-button studio-button-primary"
          disabled={!content}
          onClick={download}
        >
          <IconDownload />
          Download
        </button>
      </div>
    </StudioDialog>
  );
}
