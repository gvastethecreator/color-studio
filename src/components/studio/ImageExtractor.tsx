import { useEffect, useMemo, useRef, useState } from 'react';
import { IconArrowRight, IconPhoto, IconUpload } from '@tabler/icons-react';
import { PaletteStrip } from '@/components/studio/PaletteStrip';
import { extractPalettePixels, readImagePixels } from '@/lib/image-palette';
import { getReadableTextColor } from '@/lib/accessibility';
import { rgbToHex } from '@/lib/color-formats';
import type { StudioNotify } from '@/types/studio';

export function ImageExtractor({
  onUse,
  onCopy,
  onNotify,
}: {
  onUse: (colors: string[], name: string) => void;
  onCopy: (text: string, label: string) => void;
  onNotify: StudioNotify;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const request = useRef(0);
  const [source, setSource] = useState<{
    url: string;
    name: string;
    pixels: Uint8ClampedArray;
    width: number;
    height: number;
  } | null>(null);
  const [count, setCount] = useState(5);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [dragging, setDragging] = useState(false);
  const [picked, setPicked] = useState<string | null>(null);
  const palette = useMemo(
    () => (source ? extractPalettePixels(source.pixels, count) : []),
    [source, count],
  );
  useEffect(
    () => () => {
      request.current += 1;
    },
    [],
  );
  useEffect(
    () => () => {
      if (source) URL.revokeObjectURL(source.url);
    },
    [source],
  );
  const loadFile = async (file: File) => {
    const id = ++request.current;
    setBusy(true);
    setError('');
    setPicked(null);
    try {
      const result = await readImagePixels(file);
      if (id !== request.current) return;
      setSource({ ...result, name: file.name, url: URL.createObjectURL(file) });
    } catch (reason) {
      if (id === request.current)
        setError(reason instanceof Error ? reason.message : 'Unable to read this image.');
    } finally {
      if (id === request.current) setBusy(false);
    }
  };
  return (
    <section className="studio-tool-workspace" aria-labelledby="image-title">
      <div className="studio-artifact-panel image-artifact-panel">
        <header className="studio-tool-header">
          <div>
            <p className="studio-eyebrow">06 / Find color everywhere</p>
            <h2 id="image-title">Image to palette</h2>
            <p>Turn a moment, a mood, or a photograph into a starting point.</p>
          </div>
          <button
            type="button"
            className="studio-button"
            disabled={busy}
            onClick={() => inputRef.current?.click()}
          >
            <IconUpload />
            {source ? 'Change image' : 'Choose image'}
          </button>
        </header>
        <input
          ref={inputRef}
          type="file"
          accept="image/png,image/jpeg,image/webp,image/avif"
          className="sr-only"
          aria-label="Source image"
          onChange={(e) => {
            const file = e.target.files?.[0];
            e.target.value = '';
            if (file) void loadFile(file);
          }}
        />
        <div
          className="image-drop-zone"
          data-dragging={dragging || undefined}
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragging(false);
            const file = e.dataTransfer.files[0];
            if (file) void loadFile(file);
          }}
          aria-busy={busy}
        >
          {source ? (
            <>
              <button
                className="image-pick-surface"
                type="button"
                aria-label="Pick a color from the image"
                onClick={(e) => {
                  const image = e.currentTarget.querySelector('img');
                  if (!image) return;
                  const rect = image.getBoundingClientRect();
                  const canvas = document.createElement('canvas');
                  canvas.width = 1;
                  canvas.height = 1;
                  const context = canvas.getContext('2d', { willReadFrequently: true });
                  if (!context) {
                    onNotify('Image sampling is unavailable in this browser.', { type: 'error' });
                    return;
                  }
                  const x = Math.max(
                    0,
                    Math.min(
                      source.width - 1,
                      Math.floor(
                        (e.detail === 0 ? 0.5 : (e.clientX - rect.left) / rect.width) *
                          source.width,
                      ),
                    ),
                  );
                  const y = Math.max(
                    0,
                    Math.min(
                      source.height - 1,
                      Math.floor(
                        (e.detail === 0 ? 0.5 : (e.clientY - rect.top) / rect.height) *
                          source.height,
                      ),
                    ),
                  );
                  context.drawImage(image, x, y, 1, 1, 0, 0, 1, 1);
                  const pixel = context.getImageData(0, 0, 1, 1).data;
                  if (pixel[3]! < 128) {
                    onNotify('That part of the image is transparent.', { type: 'info' });
                    return;
                  }
                  setPicked(rgbToHex(pixel[0]!, pixel[1]!, pixel[2]!));
                }}
              >
                <img src={source.url} alt={source.name} />
              </button>
              <div className="image-source-caption">
                <span>{source.name}</span>
                <span>
                  {source.width} × {source.height} · Click to sample
                </span>
              </div>
            </>
          ) : (
            <div className="image-empty">
              <span className="image-empty-icon">
                <IconPhoto />
              </span>
              <h3>There is a palette in every picture.</h3>
              <p>Drop an image here and see what stands out.</p>
              <button
                type="button"
                className="studio-button studio-button-primary"
                onClick={() => inputRef.current?.click()}
                disabled={busy}
              >
                <IconUpload />
                Choose an image
              </button>
              <small>PNG, JPEG, WebP, AVIF · Up to 20 MB</small>
            </div>
          )}
          {busy && (
            <div className="image-processing" role="status">
              Finding your colors…
            </div>
          )}
        </div>
        {error && (
          <div className="studio-error-banner" role="alert">
            {error}
          </div>
        )}
        {source && !busy && (
          <div className="image-palette-results">
            <div className="library-section-heading">
              <h3>
                {palette.length} dominant {palette.length === 1 ? 'color' : 'colors'}
              </h3>
              <button
                type="button"
                className="studio-button studio-button-primary"
                disabled={palette.length < 2}
                onClick={() =>
                  onUse(
                    palette.map((color) => color.hex),
                    source.name.replace(/\.[^.]+$/, ''),
                  )
                }
              >
                Edit this palette
                <IconArrowRight />
              </button>
            </div>
            <div className="extracted-colors">
              {palette.map((color) => (
                <button
                  key={color.hex}
                  type="button"
                  style={{ backgroundColor: color.hex, color: getReadableTextColor(color.hex) }}
                  onClick={() => onCopy(color.hex, 'Image color')}
                  aria-label={`Copy extracted ${color.hex}`}
                >
                  <code>{color.hex}</code>
                  <span>{Math.round(color.weight * 100)}%</span>
                </button>
              ))}
            </div>
            {palette.length < 2 && (
              <p className="studio-caption">
                {palette.length === 0
                  ? 'This image has no visible opaque colors.'
                  : 'This image has one distinct color. Choose a more varied image to build a palette.'}
              </p>
            )}
          </div>
        )}
      </div>
      <aside className="studio-inspector" aria-label="Image extraction controls">
        <div className="studio-inspector-heading">
          <div>
            <p className="studio-eyebrow">From image to idea</p>
            <h3>Find your starting point</h3>
          </div>
          <IconPhoto />
        </div>
        <label className="studio-range-field">
          <span>
            Maximum colors<output>{count}</output>
          </span>
          <input
            type="range"
            aria-label="Extraction color count"
            min={2}
            max={12}
            value={count}
            onChange={(e) => setCount(Number(e.target.value))}
          />
        </label>
        <p className="studio-field-hint">
          Similar colors are grouped together. Simple images may have fewer distinct colors.
        </p>
        <div className="studio-inspector-divider" />
        <div className="image-step">
          <span>01</span>
          <div>
            <strong>Start with a picture</strong>
            <p>A landscape, a material, a place you love.</p>
          </div>
        </div>
        <div className="image-step">
          <span>02</span>
          <div>
            <strong>Find what stands out</strong>
            <p>Extract dominant colors or click the image to sample one.</p>
          </div>
        </div>
        <div className="image-step">
          <span>03</span>
          <div>
            <strong>Make it your own</strong>
            <p>Open the colors in the composer, refine them, and try a layout.</p>
          </div>
        </div>
        {picked && (
          <div className="image-picked">
            <span className="studio-label">Sampled color</span>
            <PaletteStrip
              colors={[picked]}
              onSelect={() => onCopy(picked, 'Sampled color')}
              label="Copy sampled color"
            />
          </div>
        )}
        <div className="studio-boundary-note">
          <strong>Your image stays here.</strong>
          <p>
            Images are processed on this device. Save extracted palettes in your library to keep
            them.
          </p>
        </div>
      </aside>
    </section>
  );
}
