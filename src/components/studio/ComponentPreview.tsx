import { useWords } from '@/Language';
import { useId, useState } from 'react';
import { IconArrowRight, IconCheck, IconAlertTriangle, IconCircleX } from '@/components/Icons';
import type { PlaygroundRole } from '@/types/studio';

export type RoleBinding = (role: PlaygroundRole) => {
  'data-color-role': PlaygroundRole;
  'data-role-selected': true | undefined;
  tabIndex: 0 | undefined;
};

export function ComponentPreview({ bindRole }: { bindRole: RoleBinding }) {
  const { word } = useWords();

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
          {word('THE EVERYDAY SYSTEM / 01')}
        </p>
        <h3 {...bindRole('text')}>
          {word('Small details.')}
          <br />
          {word('A complete language.')}
        </h3>
        <p {...bindRole('muted')}>
          {word('Put every token to work. Type, click, focus, and try the states.')}
        </p>
      </header>
      <div className="component-columns">
        <section className="component-card" {...bindRole('surface')}>
          <span className="component-caption" {...bindRole('muted')}>
            {word('ACTION & EMPHASIS')}
          </span>
          <h4 {...bindRole('text')}>{word('A clear next step.')}</h4>
          <div className="component-actions">
            <button
              type="button"
              className="component-primary"
              {...bindRole('primary')}
              onClick={() => setAnnual(!annual)}
            >
              {word('Choose')} {annual ? word('monthly') : word('annual')} <IconArrowRight />
            </button>
            <button
              type="button"
              className="component-secondary"
              {...bindRole('secondary')}
              onClick={() => setAnnual(!annual)}
            >
              {word('Compare plans')}
            </button>
            <button type="button" className="component-outline" {...bindRole('border')}>
              {word('See details')}
            </button>
            <button type="button" disabled>
              {word('Unavailable')}
            </button>
          </div>
          <div className="component-price">
            <strong {...bindRole('text')}>
              ${annual ? '16' : '20'}
              <small>{word('/ month')}</small>
            </strong>
            <span className="component-accent" {...bindRole('accent')}>
              {annual ? word('Save 20%') : word('Billed monthly')}
            </span>
          </div>
          <p className="component-footnote" {...bindRole('muted')}>
            {word('A sample plan. Try the controls to compare the states.')}
          </p>
        </section>
        <section className="component-card" {...bindRole('surface')}>
          <span className="component-caption" {...bindRole('muted')}>
            {word('INPUT & FEEDBACK')}
          </span>
          <h4 {...bindRole('text')}>{word('Make yourself at home.')}</h4>
          <form
            noValidate
            onSubmit={(event) => {
              event.preventDefault();
              setSubmitted(true);
              setJoined(valid);
            }}
          >
            <label className="component-field">
              {word('Email address')}
              <input
                {...bindRole(submitted && !valid ? 'danger' : 'border')}
                type="email"
                placeholder={word('you@example.com')}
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
                {word('Enter a valid email address.')}
              </p>
            )}
            <label className="component-check">
              <input
                type="checkbox"
                checked={notifications}
                onChange={(event) => setNotifications(event.target.checked)}
              />
              {word('Keep me in the loop')}
            </label>
            <button type="submit" className="component-primary" {...bindRole('primary')}>
              {joined ? word('You are on the list') : word('Join the list')}
              {joined ? <IconCheck /> : <IconArrowRight />}
            </button>
          </form>
        </section>
      </div>
      <section className="component-feedback">
        <div {...bindRole('success')}>
          <IconCheck />
          <span>
            <strong>{word('Changes saved')}</strong>
            <small>{word('Your latest direction is ready.')}</small>
          </span>
        </div>
        <div {...bindRole('warning')}>
          <IconAlertTriangle />
          <span>
            <strong>{word('Take another look')}</strong>
            <small>{word('This combination needs attention.')}</small>
          </span>
        </div>
        <div {...bindRole('danger')}>
          <IconCircleX />
          <span>
            <strong>{word('Something needs fixing')}</strong>
            <small>{word('A clear message, with a way forward.')}</small>
          </span>
        </div>
      </section>
      <div className="component-type-sample" {...bindRole('surface')}>
        <span className="component-caption" {...bindRole('muted')}>
          {word('TYPE IN CONTEXT')}
        </span>
        <p {...bindRole('text')}>
          {word('Good ideas deserve')}
          <br />
          <em>{word('a little breathing room.')}</em>
        </p>
        <span {...bindRole('muted')}>Aa Bb Cc Dd Ee Ff Gg · 0123456789</span>
      </div>
    </div>
  );
}
