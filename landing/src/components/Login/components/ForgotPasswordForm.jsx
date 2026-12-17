import { useEffect, useRef, useState } from 'react';
import { BackIcon, Badge, Banner, Eyebrow, Field, MailGlyph, SubmitButton } from './ui.jsx';
import { describeAuthError, validateEmail } from '../utils/validation.js';

const COOLDOWN = 30;

/** Request form. Calls onSent(email) only after auth.requestPasswordReset resolved. */
export default function ForgotPasswordForm({ auth, initialEmail, onBackToLogin, onSent }) {
  const [email, setEmail] = useState(initialEmail);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [banner, setBanner] = useState(null);
  const ref = useRef(null);
  useEffect(() => { ref.current?.focus({ preventScroll: true }); }, []);

  async function submit(e) {
    e.preventDefault();
    if (busy) return;
    setBanner(null);
    const err = validateEmail(email);
    setError(err);
    if (err) return ref.current?.focus();
    setBusy(true);
    try {
      await auth.requestPasswordReset(email.trim());
      onSent(email.trim());
    } catch (x) {
      console.error('[ForgotPassword]', x);
      setBusy(false);
      setBanner(describeAuthError(x));
    }
  }

  return (
    <>
      <button className="nsl-backlink" type="button" onClick={onBackToLogin}><BackIcon />Back to Login</button>
      <Eyebrow>ACCOUNT RECOVERY</Eyebrow>
      <h1 className="nsl-h1" id="nsl-forgot-title">Forgot your password?</h1>
      <p className="nsl-sub">Enter your email address and we'll send you instructions to reset your password.</p>
      <form className="nsl-form" onSubmit={submit} noValidate aria-labelledby="nsl-forgot-title">
        <Field id="nsl-femail" label="Work email" error={error} inputRef={ref} type="email" inputMode="email" autoComplete="email"
          placeholder="jane@company.com" disabled={busy} value={email}
          onChange={(e) => { setEmail(e.target.value); if (error) setError(validateEmail(e.target.value)); }}
          onBlur={(e) => (e.target.value || error) && setError(validateEmail(e.target.value))} />
        <Banner info={banner} />
        <SubmitButton busy={busy} label="Send Reset Link" busyLabel={'Sending\u2026'} />
      </form>
      <p className="nsl-login">Remembered it? <button type="button" className="nsl-linkbtn" onClick={onBackToLogin}>Back to Login</button></p>
    </>
  );
}

/** "Check your inbox" confirmation with resend + 30s cooldown. */
export function ResetEmailSent({ auth, email, onBackToLogin, onTryAnother }) {
  const [cooldown, setCooldown] = useState(0);
  const [sending, setSending] = useState(false);
  const [banner, setBanner] = useState(null);
  const btn = useRef(null);
  useEffect(() => { btn.current?.focus({ preventScroll: true }); }, []);
  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);

  async function resend() {
    setSending(true); setBanner(null);
    try { await auth.requestPasswordReset(email); setCooldown(COOLDOWN); }
    catch (x) { console.error('[ForgotPassword] resend', x); setBanner(describeAuthError(x)); }
    finally { setSending(false); }
  }

  return (
    <div className="nsl-done nsl-show" aria-live="polite">
      <Badge><MailGlyph /></Badge>
      <h2>Check your inbox.</h2>
      <p>If an account exists for <span className="nsl-mail">{email}</span>, you'll receive password reset instructions.</p>
      <div className="nsl-vacts">
        <button ref={btn} className="nsl-go" type="button" onClick={onBackToLogin}>Back to Login</button>
        <button className="nsl-ghost" type="button" onClick={resend} disabled={sending || cooldown > 0}>
          {sending ? 'Sending\u2026' : cooldown > 0 ? `Email sent \u00b7 ${cooldown}s` : 'Resend email'}
        </button>
      </div>
      {banner && <div style={{ marginTop: 20 }}><Banner info={banner} /></div>}
      <p className="nsl-sentnote">Not seeing it? Check your spam folder, or <button type="button" className="nsl-linkbtn" onClick={onTryAnother}>try a different email</button>.</p>
    </div>
  );
}
