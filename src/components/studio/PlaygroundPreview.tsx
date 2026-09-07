import { useState, type CSSProperties } from 'react';
import {
  IconArrowUpRight,
  IconCheck,
  IconChevronDown,
  IconCirclePlus,
  IconLayoutDashboard,
  IconSearch,
} from '@tabler/icons-react';
import { getReadableTextColor } from '@/lib/accessibility';
import { simulateVision } from '@/lib/color-vision';
import type { PlaygroundState, ThemeRoles } from '@/types/studio';

export function PlaygroundPreview({ state }: { state: PlaygroundState }) {
  const [tab, setTab] = useState('Overview');
  const [tasks, setTasks] = useState([false, true, false]);
  const [projects, setProjects] = useState(12);
  const [query, setQuery] = useState('');
  const roles = Object.fromEntries(
    Object.entries(state.roles).map(([role, color]) => [role, simulateVision(color, state.vision)]),
  ) as ThemeRoles;
  const style = {
    ...Object.fromEntries(
      Object.entries(roles).map(([role, color]) => [`--preview-${role}`, color]),
    ),
    '--preview-on-primary': simulateVision(getReadableTextColor(state.roles.primary), state.vision),
    '--preview-radius': `${state.radius}px`,
  } as CSSProperties;
  return (
    <div
      className={`playground-preview preview-${state.template}`}
      style={style}
      aria-label={`${state.template} color preview`}
    >
      {state.template === 'interface' ? (
        <>
          <div className="preview-app-nav">
            <strong>
              <IconLayoutDashboard />
              forma<span>Workspace</span>
            </strong>
            <span className="preview-avatar">JD</span>
          </div>
          <div className="preview-app-content">
            <div className="preview-greeting">
              <div>
                <span className="preview-kicker">YOUR SPACE TO CREATE</span>
                <h3>
                  Good things
                  <br />
                  take shape.
                </h3>
                <p>A fresh perspective for your next big idea.</p>
              </div>
              <button
                className="preview-primary-button"
                type="button"
                onClick={() => setProjects((n) => n + 1)}
              >
                New project
                <IconCirclePlus />
              </button>
            </div>
            <div className="preview-tabs">
              {['Overview', 'Activity', 'Members'].map((name) => (
                <button
                  type="button"
                  key={name}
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
                  <article>
                    <span>Active projects</span>
                    <strong>
                      {projects}
                      <span>↗ 3 this week</span>
                    </strong>
                  </article>
                  <article>
                    <span>Team focus</span>
                    <strong>
                      86<span>points / 100</span>
                    </strong>
                  </article>
                  <article>
                    <span>Ideas in motion</span>
                    <strong>
                      24<span>and counting</span>
                    </strong>
                  </article>
                </div>
                <div className="preview-content-grid">
                  <article className="preview-panel">
                    <div className="preview-panel-heading">
                      <strong>Creative momentum</strong>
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
                            style={{
                              height: `${height}%`,
                              backgroundColor:
                                i === 5 ? roles.primary : i % 2 ? roles.secondary : roles.accent,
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
                  <article className="preview-panel">
                    <strong>Make space for ideas</strong>
                    <p>Your next project starts with a little curiosity.</p>
                    <div className="preview-orbit" aria-hidden="true">
                      <i />
                      <i />
                      <i />
                    </div>
                    <button
                      type="button"
                      className="preview-text-button"
                      onClick={() => setTab('Activity')}
                    >
                      Explore activity
                      <IconArrowUpRight />
                    </button>
                  </article>
                </div>
              </>
            ) : tab === 'Activity' ? (
              <div className="preview-panel preview-activity">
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
                <p>{tasks.filter(Boolean).length} of 3 tasks complete</p>
              </div>
            ) : (
              <div className="preview-panel preview-members">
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
                      <span className="preview-avatar">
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
                ) && <p>No teammates match that name.</p>}
              </div>
            )}
          </div>
          <div className="preview-app-footer">
            <span>Made of good ideas.</span>
            <span>Sample workspace · Try the controls</span>
          </div>
        </>
      ) : state.template === 'editorial' ? (
        <>
          <div className="preview-editorial-nav">
            <strong>somewhere.</strong>
            <span>DESIGN & EVERYDAY THINGS</span>
            <span>Issue 024 ↗</span>
          </div>
          <div className="preview-editorial-hero">
            <span className="preview-kicker">ON FINDING YOUR OWN WAY</span>
            <h3>
              A different
              <br />
              <em>point of view.</em>
            </h3>
            <p>
              Good design begins with paying attention. To the places we go, the things we notice,
              and the colors we carry with us.
            </p>
            <div className="preview-editorial-art" aria-hidden="true">
              <i />
              <i />
              <i />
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
          <div className="preview-poster-top">
            <span>STUDIO EXPERIMENTS</span>
            <span>VOL. 001</span>
          </div>
          <div className="preview-poster-body">
            <h3>
              MAKE
              <br />
              ROOM
              <br />
              FOR
              <br />
              <em>COLOR.</em>
            </h3>
            <div className="preview-poster-art" aria-hidden="true">
              <i />
              <i />
              <i />
              <i />
            </div>
          </div>
          <div className="preview-poster-bottom">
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
