import { useId, useState } from 'react';
import { IconArrowRight, IconCheck, IconAlertTriangle, IconCircleX } from '@tabler/icons-react';
import type { PlaygroundRole } from '@/types/studio';

export type RoleBinding = (role: PlaygroundRole) => {
  'data-color-role': PlaygroundRole;
  'data-role-selected': true | undefined;
  tabIndex: 0 | undefined;
};

export function ComponentPreview({ bindRole }: { bindRole: RoleBinding }) {
  const errorId = useId();
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [joined, setJoined] = useState(false);
  const [annual, setAnnual] = useState(false);
  const [notifications, setNotifications] = useState(true);
  const valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  return (
    <div className="preview-component-content">
      <header>
        <p className="preview-kicker" {...bindRole('muted')}>
          THE EVERYDAY SYSTEM / 01
        </p>
        <h3 {...bindRole('text')}>
          Small details.
          <br />A complete language.
        </h3>
        <p {...bindRole('muted')}>
          Put every token to work. Type, click, focus, and try the states.
        </p>
      </header>
      <div className="component-columns">
        <section className="component-card" {...bindRole('surface')}>
          <span className="component-caption" {...bindRole('muted')}>
            ACTION & EMPHASIS
          </span>
          <h4 {...bindRole('text')}>A clear next step.</h4>
          <div className="component-actions">
            <button
              type="button"
              className="component-primary"
              {...bindRole('primary')}
              onClick={() => setAnnual(!annual)}
            >
              Choose {annual ? 'monthly' : 'annual'} <IconArrowRight />
            </button>
            <button
              type="button"
              className="component-secondary"
              {...bindRole('secondary')}
              onClick={() => setAnnual(!annual)}
            >
              Compare plans
            </button>
            <button type="button" className="component-outline" {...bindRole('border')}>
              See details
            </button>
            <button type="button" disabled>
              Unavailable
            </button>
          </div>
          <div className="component-price">
            <strong {...bindRole('text')}>
              ${annual ? '16' : '20'}
              <small>/ month</small>
            </strong>
            <span className="component-accent" {...bindRole('accent')}>
              {annual ? 'Save 20%' : 'Billed monthly'}
            </span>
          </div>
          <p className="component-footnote" {...bindRole('muted')}>
            A sample plan. Try the controls to compare the states.
          </p>
        </section>
        <section className="component-card" {...bindRole('surface')}>
          <span className="component-caption" {...bindRole('muted')}>
            INPUT & FEEDBACK
          </span>
          <h4 {...bindRole('text')}>Make yourself at home.</h4>
          <form
            noValidate
            onSubmit={(event) => {
              event.preventDefault();
              setSubmitted(true);
              setJoined(valid);
            }}
          >
            <label className="component-field">
              Email address
              <input
                {...bindRole(submitted && !valid ? 'danger' : 'border')}
                type="email"
                placeholder="you@example.com"
                value={email}
                aria-invalid={submitted && !valid}
                aria-describedby={submitted && !valid ? errorId : undefined}
                onChange={(event) => {
                  setEmail(event.target.value);
                  setJoined(false);
                }}
              />
            </label>
            {submitted && !valid && (
              <p id={errorId} className="component-error" role="alert" {...bindRole('danger')}>
                Enter a valid email address.
              </p>
            )}
            <label className="component-check">
              <input
                type="checkbox"
                checked={notifications}
                onChange={(event) => setNotifications(event.target.checked)}
              />
              Keep me in the loop
            </label>
            <button type="submit" className="component-primary" {...bindRole('primary')}>
              {joined ? 'You are on the list' : 'Join the list'}
              {joined ? <IconCheck /> : <IconArrowRight />}
            </button>
          </form>
        </section>
      </div>
      <section className="component-feedback">
        <div {...bindRole('success')}>
          <IconCheck />
          <span>
            <strong>Changes saved</strong>
            <small>Your latest direction is ready.</small>
          </span>
        </div>
        <div {...bindRole('warning')}>
          <IconAlertTriangle />
          <span>
            <strong>Take another look</strong>
            <small>This combination needs attention.</small>
          </span>
        </div>
        <div {...bindRole('danger')}>
          <IconCircleX />
          <span>
            <strong>Something needs fixing</strong>
            <small>A clear message, with a way forward.</small>
          </span>
        </div>
      </section>
      <div className="component-type-sample" {...bindRole('surface')}>
        <span className="component-caption" {...bindRole('muted')}>
          TYPE IN CONTEXT
        </span>
        <p {...bindRole('text')}>
          Good ideas deserve
          <br />
          <em>a little breathing room.</em>
        </p>
        <span {...bindRole('muted')}>Aa Bb Cc Dd Ee Ff Gg · 0123456789</span>
      </div>
    </div>
  );
}
