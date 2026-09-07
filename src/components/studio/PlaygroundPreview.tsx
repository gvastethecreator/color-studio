import { useState, type CSSProperties, type Ref } from 'react';
import {
  IconArrowUpRight,
  IconCheck,
  IconChevronDown,
  IconCirclePlus,
  IconLayoutDashboard,
  IconSearch,
} from '@tabler/icons-react';
import { FONT_FAMILIES, roleCssName } from '@/lib/playground-theme';
import { ComponentPreview, type RoleBinding } from '@/components/studio/ComponentPreview';
import { simulateVision } from '@/lib/color-vision';
import type {
  PlaygroundDesign,
  PlaygroundRole,
  PlaygroundRoles,
  PlaygroundTemplate,
  ThemeMode,
  VisionMode,
} from '@/types/studio';

export function PlaygroundPreview({
  design,
  mode,
  template,
  vision,
  inspecting = false,
  selectedRole,
  onInspect,
  rootRef,
}: {
  design: PlaygroundDesign;
  mode: ThemeMode;
  template: Exclude<PlaygroundTemplate, 'custom'>;
  vision: VisionMode;
  inspecting?: boolean;
  selectedRole?: PlaygroundRole;
  onInspect?: (role: PlaygroundRole) => void;
  rootRef?: Ref<HTMLDivElement>;
}) {
  const [tab, setTab] = useState('Overview');
  const [tasks, setTasks] = useState([false, true, false]);
  const [projects, setProjects] = useState(12);
  const [query, setQuery] = useState('');
  const roles = Object.fromEntries(
    Object.entries(design.themes[mode]).map(([role, color]) => [
      role,
      simulateVision(color, vision),
    ]),
  ) as PlaygroundRoles;
  const style = {
    ...Object.fromEntries(
      Object.entries(roles).map(([role, color]) => [`--preview-${roleCssName(role)}`, color]),
    ),
    '--preview-radius': `${design.radius}px`,
    '--preview-font': FONT_FAMILIES[design.font],
    '--preview-type-scale': design.fontScale / 100,
    '--preview-space': design.density === 'compact' ? 0.8 : 1,
  } as CSSProperties;
  const bindRole: RoleBinding = (role) => ({
    'data-color-role': role,
    'data-role-selected': inspecting && selectedRole === role ? true : undefined,
    tabIndex: inspecting ? 0 : undefined,
  });
  const inspectTarget = (target: EventTarget) => {
    const element =
      target instanceof Element ? target.closest<HTMLElement>('[data-color-role]') : null;
    if (element?.dataset.colorRole) onInspect?.(element.dataset.colorRole as PlaygroundRole);
  };
  return (
    <div
      className={`playground-preview preview-${template}`}
      style={style}
      ref={rootRef}
      data-mode={mode}
      data-font={design.font}
      data-inspecting={inspecting || undefined}
      {...bindRole(template === 'poster' ? 'primary' : 'background')}
      onClickCapture={(event) => {
        if (inspecting) {
          event.preventDefault();
          event.stopPropagation();
          inspectTarget(event.target);
        }
      }}
      onKeyDownCapture={(event) => {
        if (inspecting && (event.key === 'Enter' || event.key === ' ')) {
          event.preventDefault();
          event.stopPropagation();
          inspectTarget(event.target);
        }
      }}
      aria-label={`${template} color preview`}
    >
      {template === 'components' ? (
        <ComponentPreview bindRole={bindRole} />
      ) : template === 'interface' ? (
        <>
          <div className="preview-app-nav" {...bindRole('surface')}>
            <strong {...bindRole('text')}>
              <IconLayoutDashboard />
              forma<span>Workspace</span>
            </strong>
            <span className="preview-avatar" {...bindRole('primary')}>
              JD
            </span>
          </div>
          <div className="preview-app-content" {...bindRole('background')}>
            <div className="preview-greeting">
              <div>
                <span className="preview-kicker" {...bindRole('muted')}>
                  YOUR SPACE TO CREATE
                </span>
                <h3 {...bindRole('text')}>
                  Good things <br />
                  take shape.
                </h3>
                <p {...bindRole('muted')}>A fresh perspective for your next big idea.</p>
              </div>
              <button
                className="preview-primary-button"
                {...bindRole('primary')}
                type="button"
                onClick={() => setProjects((n) => n + 1)}
              >
                <span {...bindRole('onPrimary')}>New project</span>
                <IconCirclePlus />
              </button>
            </div>
            <div className="preview-tabs">
              {['Overview', 'Activity', 'Members'].map((name) => (
                <button
                  type="button"
                  key={name}
                  {...bindRole('text')}
                  aria-pressed={tab === name}
                  data-active={tab === name || undefined}
                  onClick={() => setTab(name)}
                >
                  {name}
                </button>
              ))}
            </div>
            {tab === 'Overview' ? (
              <>
                <div className="preview-stats">
                  <article {...bindRole('surface')}>
                    <span>Active projects</span>
                    <strong {...bindRole('text')}>
                      {projects}
                      <span>↗ 3 this week</span>
                    </strong>
                  </article>
                  <article {...bindRole('surface')}>
                    <span>Team focus</span>
                    <strong {...bindRole('text')}>
                      86<span>points / 100</span>
                    </strong>
                  </article>
                  <article {...bindRole('surface')}>
                    <span>Ideas in motion</span>
                    <strong {...bindRole('text')}>
                      24<span>and counting</span>
                    </strong>
                  </article>
                </div>
                <div className="preview-content-grid">
                  <article className="preview-panel" {...bindRole('surface')}>
                    <div className="preview-panel-heading">
                      <strong {...bindRole('text')}>Creative momentum</strong>
                      <span>
                        This week
                        <IconChevronDown />
                      </span>
                    </div>
                    <div
                      className="preview-chart"
                      role="img"
                      aria-label="Sample weekly activity chart"
                    >
                      {[38, 64, 46, 83, 58, 94, 73].map((height, i) => (
                        <div key={i}>
                          <span
                            {...bindRole(i === 5 ? 'primary' : i % 2 ? 'secondary' : 'accent')}
                            style={{
                              height: `${height}%`,
                              backgroundColor: `var(--preview-${i === 5 ? 'primary' : i % 2 ? 'secondary' : 'accent'})`,
                            }}
                          />
                          <small>{['M', 'T', 'W', 'T', 'F', 'S', 'S'][i]}</small>
                        </div>
                      ))}
                    </div>
                    <span className="preview-chart-caption">
                      Little steps. Noticeable progress.
                    </span>
                  </article>
                  <article className="preview-panel" {...bindRole('surface')}>
                    <strong {...bindRole('text')}>Make space for ideas</strong>
                    <p {...bindRole('muted')}>Your next project starts with a little curiosity.</p>
                    <div className="preview-orbit" aria-label="Theme color shapes">
                      <i {...bindRole('secondary')} />
                      <i {...bindRole('primary')} />
                      <i {...bindRole('accent')} />
                    </div>
                    <button
                      type="button"
                      className="preview-text-button"
                      {...bindRole('text')}
                      onClick={() => setTab('Activity')}
                    >
                      Explore activity
                      <IconArrowUpRight />
                    </button>
                  </article>
                </div>
              </>
            ) : tab === 'Activity' ? (
              <div className="preview-panel preview-activity" {...bindRole('surface')}>
                <strong>Small steps, real progress</strong>
                {['Gather inspiration', 'Build the color system', 'Share the first direction'].map(
                  (name, index) => (
                    <label key={name}>
                      <input
                        type="checkbox"
                        checked={tasks[index]}
                        onChange={(e) =>
                          setTasks((previous) =>
                            previous.map((done, i) => (i === index ? e.target.checked : done)),
                          )
                        }
                      />
                      <span>{name}</span>
                      {tasks[index] && <IconCheck />}
                    </label>
                  ),
                )}
                <p {...bindRole('muted')}>{tasks.filter(Boolean).length} of 3 tasks complete</p>
              </div>
            ) : (
              <div className="preview-panel preview-members" {...bindRole('surface')}>
                <label>
                  <IconSearch />
                  <input
                    aria-label="Search preview members"
                    placeholder="Find a teammate…"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                  />
                </label>
                {['Jamie Davis', 'Alex Morgan', 'Sam Rivera']
                  .filter((name) => name.toLowerCase().includes(query.toLowerCase()))
                  .map((name) => (
                    <div key={name}>
                      <span className="preview-avatar" {...bindRole('primary')}>
                        {name
                          .split(' ')
                          .map((s) => s[0])
                          .join('')}
                      </span>
                      <strong>{name}</strong>
                      <span>Designer</span>
                    </div>
                  ))}
                {!['Jamie Davis', 'Alex Morgan', 'Sam Rivera'].some((name) =>
                  name.toLowerCase().includes(query.toLowerCase()),
                ) && <p {...bindRole('muted')}>No teammates match that name.</p>}
              </div>
            )}
          </div>
          <div className="preview-app-footer" {...bindRole('muted')}>
            <span>Made of good ideas.</span>
            <span>Sample workspace · Try the controls</span>
          </div>
        </>
      ) : template === 'editorial' ? (
        <>
          <div className="preview-editorial-nav" {...bindRole('text')}>
            <strong>somewhere.</strong>
            <span>DESIGN & EVERYDAY THINGS</span>
            <span>Issue 024 ↗</span>
          </div>
          <div className="preview-editorial-hero">
            <span className="preview-kicker" {...bindRole('muted')}>
              ON FINDING YOUR OWN WAY
            </span>
            <h3 {...bindRole('text')}>
              A different
              <br />
              <em>point of view.</em>
            </h3>
            <p {...bindRole('muted')}>
              Good design begins with paying attention. To the places we go, the things we notice,
              and the colors we carry with us.
            </p>
            <div
              className="preview-editorial-art"
              {...bindRole('secondary')}
              aria-label="Theme color composition"
            >
              <i {...bindRole('primary')} />
              <i {...bindRole('accent')} />
              <i {...bindRole('surface')} />
            </div>
            <div className="preview-editorial-caption">
              <span>OBSERVATIONS / 07</span>
              <span>Everyday, in a new light.</span>
            </div>
          </div>
          <div className="preview-editorial-bottom">
            <strong>01 — A slower kind of inspiration</strong>
            <span>There is something to be found in looking a little closer.</span>
            <IconArrowUpRight />
          </div>
        </>
      ) : (
        <>
          <div className="preview-poster-top" {...bindRole('onPrimary')}>
            <span>STUDIO EXPERIMENTS</span>
            <span>VOL. 001</span>
          </div>
          <div className="preview-poster-body">
            <h3 {...bindRole('onPrimary')}>
              MAKE
              <br />
              ROOM
              <br />
              FOR
              <br />
              <em>COLOR.</em>
            </h3>
            <div
              className="preview-poster-art"
              {...bindRole('primary')}
              aria-label="Theme color shapes"
            >
              <i {...bindRole('accent')} />
              <i {...bindRole('secondary')} />
              <i {...bindRole('secondary')} />
              <i {...bindRole('surface')} />
            </div>
          </div>
          <div className="preview-poster-bottom" {...bindRole('onPrimary')}>
            <span>
              New perspectives.
              <br />
              Endless possibilities.
            </span>
            <span>
              THE EVERYDAY
              <br />
              DESIGN CLUB ↗
            </span>
          </div>
        </>
      )}
    </div>
  );
}
