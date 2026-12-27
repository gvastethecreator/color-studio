import { useWords } from '@/Language';
import { useState, useEffect, useMemo, useRef } from 'react';
import { useWall } from '@/hooks/use-wall';
import { extractPalettePixels } from '@/lib/image-palette';
import { rgbToHex } from '@/lib/color-formats';
import { paintWith } from '@/lib/limited-palette';
import { see } from '@/lib/looks';
import fruit from './fruit.svg';
import { Range } from './Controls';
export async function openImage(file?: File) {
  if (file && !['image/png', 'image/jpeg', 'image/webp', 'image/avif'].includes(file.type))
    throw Error('Choose a PNG, JPEG, WebP, or AVIF image.');
  if (file && file.size > 20 * 1024 * 1024) throw Error('Choose an image smaller than 20 MB.');
  const img = new Image();
  img.src = file ? URL.createObjectURL(file) : fruit;
  try {
    await img.decode();
    return resize(img, Math.min(1, 900 / Math.max(img.width, img.height)) * img.width);
  } catch {
    throw Error('This image could not be opened. Try another file.');
  } finally {
    if (file) URL.revokeObjectURL(img.src);
  }
}
function resize(img: HTMLCanvasElement | HTMLImageElement, w: number) {
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(w));
  c.height = Math.max(1, Math.min(2048, Math.round((w * img.height) / img.width)));
  c.getContext('2d')!.drawImage(img, 0, 0, c.width, c.height);
  return c;
}
function data(c: HTMLCanvasElement) {
  return c.getContext('2d')!.getImageData(0, 0, c.width, c.height);
}
export function extract(c: HTMLCanvasElement, n: number) {
  return extractPalettePixels(
    data(resize(c, (160 * c.width) / Math.max(c.height, c.width))).data,
    n,
  );
}
export function downloadPixels(img: ImageData, name: string) {
  const source = document.createElement('canvas');
  source.width = img.width;
  source.height = img.height;
  source.getContext('2d')!.putImageData(img, 0, 0);
  for (const scale of [1, 8]) {
    const c = document.createElement('canvas');
    c.width = source.width * scale;
    c.height = source.height * scale;
    const ctx = c.getContext('2d')!;
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(source, 0, 0, c.width, c.height);
    const a = document.createElement('a');
    a.href = c.toDataURL();
    a.download = name + '-' + scale + 'x.png';
    a.click();
  }
}
export function PicturePane() {
  const { term, word, es } = useWords();

  const { photo, openPhoto, notify, wall, edit, s, look, take, add, openSet, setPixels, color } =
      useWall(),
    p = s.wall.pix;
  const [count, set] = useState(6),
    ref = useRef<HTMLCanvasElement>(null),
    input = useRef<HTMLInputElement>(null),
    [sample, aim] = useState([0, 0]);
  useEffect(() => {
    let active = true;
    if (!photo)
      void openImage()
        .then((c) => {
          if (active) openPhoto(c);
        })
        .catch(() => notify('The picture could not be opened.'));
    return () => {
      active = false;
    };
  }, [photo]);
  const colors = useMemo(() => (photo ? extract(photo, count) : []), [photo, count]);
  const px = useMemo(
    () =>
      photo && p.on ? paintWith(data(resize(photo, p.size)), wall.cells, p.n, p.dither) : undefined,
    [photo, p, wall],
  );
  useEffect(() => {
    setPixels(px);
  }, [px, setPixels]);
  useEffect(() => {
    if (!ref.current || !photo) return;
    const canvas = ref.current,
      im = px?.img ?? data(photo);
    canvas.width = im.width;
    canvas.height = im.height;
    const ctx = canvas.getContext('2d')!;
    ctx.putImageData(im, 0, 0);
    if (look !== 'normal') {
      const out = data(canvas),
        d = out.data;
      for (let i = 0; i < d.length; i += 4) {
        const h = see(rgbToHex(d[i]!, d[i + 1]!, d[i + 2]!), look);
        d[i] = parseInt(h.slice(1, 3), 16);
        d[i + 1] = parseInt(h.slice(3, 5), 16);
        d[i + 2] = parseInt(h.slice(5), 16);
      }
      ctx.putImageData(out, 0, 0);
    }
  }, [px, photo, look]);
  function pick(x: number, y: number) {
    if (!photo || p.on) return;
    const d = photo.getContext('2d')!.getImageData(x, y, 1, 1).data;
    if (d[3]) add([rgbToHex(d[0]!, d[1]!, d[2]!)]);
  }
  return (
    <div className="ph" data-px={p.on || undefined}>
      <canvas
        ref={ref}
        tabIndex={p.on ? -1 : 0}
        aria-label={word('Sample a pixel with arrows and Enter')}
        onKeyDown={(e) => {
          if (!photo) return;
          const [x, y] = sample as [number, number];
          if (e.key === 'Enter') pick(x, y);
          if (e.key.startsWith('Arrow')) {
            e.preventDefault();
            const a = Math.max(
                0,
                Math.min(
                  photo.width - 1,
                  x + Number(e.key === 'ArrowRight') - Number(e.key === 'ArrowLeft'),
                ),
              ),
              b = Math.max(
                0,
                Math.min(
                  photo.height - 1,
                  y + Number(e.key === 'ArrowDown') - Number(e.key === 'ArrowUp'),
                ),
              );
            aim([a, b]);
            notify('Pixel ' + a + ', ' + b);
          }
        }}
        onClick={(e) => {
          if (!photo) return;
          const r = e.currentTarget.getBoundingClientRect(),
            k = Math.min(r.width / photo.width, r.height / photo.height);
          pick(
            (e.clientX - r.x - r.width / 2) / k + photo.width / 2,
            (e.clientY - r.y - r.height / 2) / k + photo.height / 2,
          );
        }}
      />
      {p.on ? (
        <div className="pxo">
          <Range
            label={word('Colors of your wall')}
            min={2}
            max={32}
            value={p.n}
            change={(n) =>
              edit((d) => {
                d.wall.pix.n = n;
              }, 'pixels')
            }
          />
          <Range
            label={word('Pixels across')}
            min={32}
            max={256}
            value={p.size}
            change={(n) =>
              edit((d) => {
                d.wall.pix.size = n;
              }, 'width')
            }
          />
        </div>
      ) : (
        <div className="fd">
          {colors.map((c) => (
            <button
              key={c.hex}
              style={{ background: color(c.hex) }}
              title={c.hex + ' · ' + Math.round(c.weight * 100) + '%'}
              aria-label={(es ? 'Agregar ' : 'Add ') + c.hex}
              onClick={() => add([c.hex])}
            />
          ))}
        </div>
      )}
      <div className="ac">
        <div className="sw">
          {['As it is', 'Painted with the wall'].map((v, i) => (
            <button
              key={v}
              aria-pressed={!!i === p.on}
              onClick={() => {
                edit((d) => {
                  d.wall.pix.on = !!i;
                });
                take(i ? 'Pixels' : 'Colors');
              }}
            >
              {term(v)}
            </button>
          ))}
        </div>
        {p.on ? (
          <button
            className="ln"
            onClick={() =>
              edit((d) => {
                d.wall.pix.dither = !p.dither;
              })
            }
          >
            {p.dither ? word('Dotted') : word('Flat')}
          </button>
        ) : (
          <>
            <label className="fl">
              {word('Colors')} {count}
              <input
                type="range"
                min={2}
                max={12}
                value={count}
                onChange={(e) => set(+e.target.value)}
              />
            </label>
            <button
              className="ln"
              disabled={!colors.length}
              onClick={() =>
                openSet(
                  colors.map((c) => c.hex),
                  'From a picture',
                )
              }
            >
              {word('Start again with these')}
            </button>
          </>
        )}
        <input
          hidden
          type="file"
          aria-label={word('Picture file')}
          ref={input}
          accept="image/png,image/jpeg,image/webp,image/avif"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file)
              void openImage(file)
                .then(openPhoto)
                .catch((error) => notify(error.message));
            e.target.value = '';
          }}
        />
        <button className="ln" onClick={() => input.current?.click()}>
          {word('Choose image')}
        </button>
      </div>
    </div>
  );
}
