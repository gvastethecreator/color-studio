import { useWords } from '@/Language';
import type { Ref, ReactNode } from 'react';
import { FONT_FAMILIES, roleCssName, roleLabel } from '@/lib/playground-theme';
import { useWall } from '@/hooks/use-wall';
import { ComponentPreview, type RoleBinding } from './ComponentPreview';
import { vars } from '../wall/Controls';
import type {
  PlaygroundDesign,
  PlaygroundRole,
  PlaygroundTemplate,
  ThemeMode,
} from '@/types/studio';
export function PlaygroundPreview({
  design,
  mode,
  template,
  inspecting,
  selectedRole,
  onInspect,
  rootRef,
}: {
  design: PlaygroundDesign;
  mode: ThemeMode;
  template: Exclude<PlaygroundTemplate, 'custom'>;
  inspecting: boolean;
  selectedRole: PlaygroundRole;
  onInspect: (role: PlaygroundRole) => void;
  rootRef?: Ref<HTMLDivElement>;
}) {
  const { term, word } = useWords();

  const { problems, held } = useWall();
  const gallery = template === 'components';
  const style = vars({
    ...Object.fromEntries(
      Object.entries(design.themes[mode]).map(([k, h]) => ['--preview-' + roleCssName(k), h]),
    ),
    '--preview-font': design.font === 'sans' ? 'var(--ui,system-ui)' : FONT_FAMILIES[design.font],
    '--preview-type-scale': design.fontScale / 100,
    '--preview-radius': design.radius + 'px',
    '--preview-space': design.density === 'compact' ? 0.8 : 1,
  });
  const bindRole: RoleBinding = (role) => ({
    'data-color-role': role,
    'data-role-selected':
      (inspecting && selectedRole === role && held?.kind === 'role' && held.mode === mode) ||
      undefined,
    tabIndex: inspecting ? 0 : undefined,
  });
  const bind = (role: PlaygroundRole) => ({
    ...bindRole(role),
    'data-role': role,
    'data-lost':
      problems.some(
        (p) =>
          p.mode === mode && (p.roles[0] === role || (p.kind === 'same' && p.roles.includes(role))),
      ) || undefined,
  });
  const inspect = (el: EventTarget) => {
    const id =
      el instanceof Element && el.closest<HTMLElement>('[data-color-role]')?.dataset.colorRole;
    if (id) onInspect(id as PlaygroundRole);
  };
  const part = (r: PlaygroundRole, text: ReactNode, cls = '') => (
    <button
      className={'pt ' + cls}
      {...bind(r)}
      aria-label={term(roleLabel(r)) + ', ' + term(mode)}
    >
      {text}
    </button>
  );
  return (
    <div
      className={gallery ? 'playground-preview' : 'playground-preview scr'}
      ref={rootRef}
      data-mode={mode}
      style={style}
      data-inspecting={inspecting || undefined}
      {...bind('background')}
      onClickCapture={(e) => {
        if (inspecting) {
          e.stopPropagation();
          e.preventDefault();
          inspect(e.target);
        }
      }}
      onKeyDownCapture={(e) => {
        if (inspecting && [' ', 'Enter'].includes(e.key)) {
          e.stopPropagation();
          e.preventDefault();
          inspect(e.target);
        }
      }}
    >
      {gallery ? (
        <ComponentPreview bindRole={bindRole} />
      ) : template === 'editorial' ? (
        <>
          {part('primary', word('Repairs'), 'kick')}
          {part('text', word('The last shop that still mends umbrellas'), 'h big')}
          {part('muted', word('By Inés Vidal, 6 min'), 'sub')}
          {part(
            'text',
            word(
              'The bench is older than the street lights. On dry weeks nobody comes in, so Marta sharpens scissors for the florist next door.',
            ),
            'tx',
          )}
          <div className="li sel" {...bind('secondary')}>
            {part('onSecondary', word('“It only ever needs one good rib.”'), 'qt')}
          </div>
          {part('text', word('Then it rains, and the queue goes around the corner.'), 'tx')}
          {part('accent', <span {...bind('onAccent')}>{word('Photo story')}</span>, 'badge')}
          {part('primary', word('Read the rest'), 'a')}
        </>
      ) : (
        <>
          <div className="top">
            {part('text', word('Feeding Miso'), 'h')}
            {part('accent', <span {...bind('onAccent')}>{word('Very hungry')}</span>, 'badge')}
          </div>
          {part('muted', word('Day 3 with the sitter'), 'sub')}
          <div className="list">
            {[
              ['13:00', 'Tuna, warm', '40 g'],
              ['18:00', 'Dry food', '30 g'],
              ['22:00', 'One treat', '5 g'],
            ].map(([time, meal, weight], i) => (
              <div
                key={time}
                {...bind(i ? 'surface' : 'secondary')}
                className={i ? 'li' : 'li sel'}
              >
                {part(
                  i ? 'text' : 'onSecondary',
                  <>
                    <b>{time}</b>
                    <span>{term(meal!)}</span>
                    <b>{weight}</b>
                  </>,
                  'ln3',
                )}
              </div>
            ))}
          </div>
          {part('warning', word('The water bowl is almost empty'), 'note')}
          <div className="fld">
            {part('muted', word('Note for the family'), 'lb')}
            <div className="inp" {...bind('border')}>
              {part('text', word('Asleep in the sink again'))}
            </div>
            {part('danger', word('The pill is still on the plate'), 'er')}
          </div>
          {part('success', word('Litter changed at 9:15'), 'note ok')}
          <button className="cta" {...bind('primary')}>
            <span className="pt">{word('Serve lunch')}</span>
          </button>
          {part('primary', word('Call the vet'), 'a')}
        </>
      )}
    </div>
  );
}
