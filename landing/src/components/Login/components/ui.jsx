import { useState } from 'react';

export const ArrowIcon = () => (
  <svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3 9h12M10 4l5 5-5 5" /></svg>
);
export const BackIcon = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M13 8H3M7 4L3 8l4 4" /></svg>
);
const EyeIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z" /><circle cx="12" cy="12" r="3" /></svg>
);
const EyeOffIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3 3l18 18M10.6 5.1A10 10 0 0112 5c6.4 0 10 7 10 7a17 17 0 01-3.2 4M6.6 6.6C3.7 8.4 2 12 2 12s3.6 7 10 7a9.7 9.7 0 005.4-1.6M9.9 9.9a3 3 0 004.2 4.2" /></svg>
);
export const GoogleIcon = () => (
  <svg width="20" height="20" viewBox="0 0 48 48" aria-hidden="true"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" /><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" /><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z" /><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" /></svg>
);
export const MailGlyph = () => (
  <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2.5" /><path d="M4 7l8 6 8-6" /></svg>
);
export const CheckGlyph = () => (
  <svg width="38" height="38" viewBox="0 0 34 34" fill="none" stroke="#fff" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M8 17.5l6 6L26 11" /></svg>
);

export const Eyebrow = ({ children }) => <p className="nsl-eyebrow"><i /><i /><i />{children}</p>;

export const Badge = ({ children }) => (
  <div className="nsl-badge" aria-hidden="true">
    <div className="nsl-q" /><div className="nsl-l" /><div className="nsl-s" /><div className="nsl-c">{children}</div>
  </div>
);

export const Spinner = () => <span className="nsl-spin" aria-hidden="true" />;

export function SubmitButton({ busy, label, busyLabel, disabled }) {
  return (
    <button className="nsl-submit" type="submit" disabled={busy || disabled} aria-busy={busy}>
      <Spinner /><span>{busy ? busyLabel : label}</span><ArrowIcon />
    </button>
  );
}

/** Labelled text input with inline error. `labelExtra` renders on the right of the label row. */
export function Field({ id, label, error, labelExtra, inputRef, children, ...input }) {
  return (
    <div className={`nsl-field${error ? ' nsl-invalid' : ''}`}>
      {labelExtra ? <div className="nsl-lrow"><label htmlFor={id}>{label}</label>{labelExtra}</div> : <label htmlFor={id}>{label}</label>}
      {children || (
        <input ref={inputRef} id={id} aria-invalid={!!error} aria-describedby={error ? `${id}-e` : undefined} {...input} />
      )}
      {error !== undefined && <div className="nsl-err" id={`${id}-e`}>{error}</div>}
    </div>
  );
}

/** Password input + show/hide toggle. */
export function PasswordInput({ id, inputRef, error, describedBy, ...input }) {
  const [show, setShow] = useState(false);
  return (
    <div className="nsl-inp nsl-pw">
      <input ref={inputRef} id={id} type={show ? 'text' : 'password'} aria-invalid={!!error}
        aria-describedby={describedBy || (error ? `${id}-e` : undefined)} {...input} />
      <button className="nsl-eye" type="button" aria-label={show ? 'Hide password' : 'Show password'} aria-pressed={show} onClick={() => setShow((s) => !s)}>
        {show ? <EyeOffIcon /> : <EyeIcon />}
      </button>
    </div>
  );
}

/** Error/notice banner driven by describeAuthError(). */
export function Banner({ info, onAction, children }) {
  if (!info && !children) return null;
  return (
    <div className={`nsl-alert nsl-show${info?.tone === 'warn' ? ' nsl-warn' : ''}`} role="alert">
      <span>
        {children || (
          <>
            {info.text}
            {info.action && <> <button type="button" className="nsl-linkbtn" onClick={() => onAction?.(info.action.id)}>{info.action.label}</button></>}
            {info.suffix}
          </>
        )}
      </span>
    </div>
  );
}
