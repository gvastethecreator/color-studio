import { useWords } from '@/Language';
import { useLayoutEffect } from 'react';
import { useWall } from '@/hooks/use-wall';
import { test } from '@/lib/wall';
import { VIEWS } from '@/lib/looks';
import { roleLabel } from '@/lib/playground-theme';
import { PARTS, SERIES } from '@/lib/art';
export function Ask() {
  const { term, word, es } = useWords();

  const {
    mobile,
    wall,
    side,
    s,
    problems,
    look,
    fixed,
    peek,
    back,
    dismiss,
    held,
    old,
    compare,
    report,
    handleCopy,
    show,
    edit,
  } = useWall();
  useLayoutEffect(() => {
    const node = document.querySelector<HTMLElement>('.ask');
    if (!node || !mobile) return;
    const measure = () =>
      node.parentElement?.style.setProperty('--ask-height', node.offsetHeight + 'px');
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(node);
    return () => ro.disconnect();
  }, [mobile]);
  function phrase() {
    if (fixed) {
      const { left, cut, list, max, changedRow } = fixed,
        n = list.length;
      return (
        <>
          <span>
            <b>
              {left && !n
                ? word('Nothing could move without touching a locked color.')
                : cut
                  ? es
                    ? 'Listo. Con estos colores se distinguen hasta ' + cut + ' series.'
                    : 'Fixed. Charts go down to ' + cut + ' series, all these colors can carry.'
                  : es
                    ? 'Se ' +
                      (n === 1 ? 'ajustó un color' : 'ajustaron ' + n + ' colores') +
                      ', hasta un ' +
                      max +
                      ' %.'
                    : n + ' color' + (n === 1 ? '' : 's') + ' moved, ' + max + '% at most.'}
            </b>{' '}
            {changedRow
              ? es
                ? 'Cambió la fila ' + changedRow + '. '
                : 'The ' + changedRow + ' row changed. '
              : ''}
            {left
              ? left + (es ? ' por corregir a mano.' : ' still to fix by hand.')
              : !cut && word('The rest stayed exactly as it was.')}
          </span>
          <button
            className="ln"
            data-hold=""
            onPointerDown={(e) => {
              e.currentTarget.setPointerCapture(e.pointerId);
              peek(true);
            }}
            onPointerUp={() => peek(false)}
            onLostPointerCapture={() => peek(false)}
            onKeyDown={(e) => {
              if (['Enter', ' '].includes(e.key)) peek(true);
            }}
            onBlur={() => peek(false)}
            onKeyUp={() => peek(false)}
          >
            {word('Hold to see before')}
          </button>
          <button className="ln" onClick={() => (n || cut ? back() : dismiss())}>
            {word('Take back')}
          </button>
        </>
      );
    }
    if (held) {
      const n = wall.cells.filter((c) => test(wall, held, c.hex, look).ok).length;
      if (held.kind === 'cell') {
        const c = wall.target(held);
        if (c)
          return (
            <>
              <b>
                {(c.fam === 'gray' || !s.wall.names[c.fam]?.trim() ? term(c.name) : c.name).replace(
                  /-(\d+)$/,
                  ' $1',
                )}
              </b>
              <button className="ln cp" onClick={() => handleCopy(c.hex, 'HEX')}>
                {c.hex}
              </button>
              <span>
                {n} {word('tones read as text on it')}
                {look === 'sun' ? (es ? ' al sol' : ' in the sun') : ''}.
              </span>
              <button
                className="ln"
                onClick={() => {
                  edit((d) => {
                    d.contrast.foreground = c.hex;
                  });
                  show('Contrast');
                }}
              >
                {word('Contrast')}
              </button>
            </>
          );
      }
      if (held.kind === 'role')
        return (
          <span>
            <b>{term(roleLabel(held.role))}</b> {word('in')} {term(held.mode)}. {n}{' '}
            {word('tones work here. Pick one.')}
          </span>
        );
      if (held.kind === 'series')
        return (
          <span>
            <b>{term(SERIES[held.index]!)}</b> {word('in the')} {term(held.mode)}
            {es ? '.' : ' ' + word('chart.')} {n} {word('tones stay easy to tell from the others.')}
          </span>
        );
      if (held.kind === 'paint')
        return (
          <span>
            <b>
              {word('Paint')} {held.index + 1}.
            </b>{' '}
            {word('Pick any tone.')}
          </span>
        );
      if (held.kind === 'art') {
        const [k, i] = held.part.split('.');
        return (
          <span>
            <b>{term(PARTS[k as keyof typeof PARTS][Number(i)]![0])}.</b> {word('Pick any tone.')}
          </span>
        );
      }
    }
    if (old)
      return (
        <span>
          {word('Upper part of each tone: now. Lower part: Version')} {(compare ?? 0) + 1}.
        </span>
      );
    if (side === 'Page' && report)
      return word(
        'The wall shows only the tones this page needs. The number is how often it uses each one.',
      );
    if (side === 'Gradient')
      return s.gradient.stops.length
        ? word('Drag across the wall for another one, or press a tone to add it at the end.')
        : word('Drag across the wall. The gradient takes the tones you cross.');
    const first = problems[0];
    if (first && es) {
      const [a, b] = first.indexes;
      const mode = term(first.mode);
      const [one, two] = first.roles.map((r) => term(roleLabel(r)));
      const message =
        first.kind === 'chart'
          ? 'Cuesta distinguir ' +
            term(SERIES[a!]!) +
            ' de ' +
            term(SERIES[b!]!) +
            ' en el gráfico ' +
            mode
          : first.kind === 'rows'
            ? wall.rows[a!]!.tag + ' y ' + wall.rows[b!]!.tag + ' se ven del mismo color'
            : first.kind === 'same'
              ? one + ' y ' + two + ' se ven del mismo color en modo ' + mode
              : (look === 'sun' ? 'Al sol se pierde el contraste de ' : 'Cuesta leer ') +
                term(first.title).toLowerCase() +
                ' en modo ' +
                mode;
      return (
        <span>
          {message}. {problems.length > 1 ? problems.length - 1 + ' más.' : ''}
        </span>
      );
    }
    if (first)
      return (
        <span>
          <b>{first.title}</b>
          {first.text}. {problems.length > 1 ? problems.length - 1 + ' more.' : ''}
        </span>
      );
    if (look === 'sun') return word('Everything still reads outdoors.');
    if (look === 'grayscale')
      return word('Everything reads. Without color, only words and shapes tell things apart.');
    if (look !== 'normal')
      return es
        ? 'Todo se distingue con esta visión.'
        : 'Nothing gets lost for ' +
            VIEWS.find((v) => v.id === look)!.label.toLowerCase() +
            ' people.';
    return mobile
      ? word(
          'Press a tone to see what reads on it. Press a part of the drawing below to change its color.',
        )
      : word(
          'Press a tone to see what reads on it, or drag it onto anything on the right to paint with it.',
        );
  }
  return (
    <div role="status" className="ask">
      {phrase()}
      {(held || fixed || old) && (
        <button className="ln" data-a="drop" onClick={dismiss}>
          {word('Done')}
        </button>
      )}
    </div>
  );
}
