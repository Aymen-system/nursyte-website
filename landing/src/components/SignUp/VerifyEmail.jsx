import { useEffect, useRef, useState } from 'react';
import { Badge, MailGlyph } from './icons.jsx';
import { describeAuthError } from './validation.js';

const RESEND_COOLDOWN = 30;

export default function VerifyEmail({ auth, email, onVerified, onChangeEmail }) {
  const [checking, setChecking] = useState(false);
  const [notYet, setNotYet] = useState(false);
  const [error, setError] = useState('');
  const [cooldown, setCooldown] = useState(0);
  const [sending, setSending] = useState(false);
  const primary = useRef(null);

  useEffect(() => { primary.current?.focus({ preventScroll: true }); }, []);
  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);

  async function check() {
    setChecking(true); setNotYet(false); setError('');
    try {
      const ok = await auth.checkVerification(email);
      setChecking(false);
      if (ok === true) onVerified(); else setNotYet(true);
    } catch (err) {
      console.error('[SignUp] verification check failed:', err);
      setChecking(false);
      setError(describeAuthError(err).banner);
    }
  }

  async function resend() {
    setSending(true); setError('');
    try {
      await auth.resendVerification(email);
      setCooldown(RESEND_COOLDOWN); // only after a real successful resend
    } catch (err) {
      console.error('[SignUp] resend failed:', err);
      setError(describeAuthError(err).banner);
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="nsu-done nsu-show" aria-live="polite">
      <Badge><MailGlyph /></Badge>
      <h2>Check your inbox.</h2>
      <p>We sent a verification link to <span className="nsu-mail">{email}</span>. Open it to activate your account.</p>
      <div className="nsu-vacts">
        <button ref={primary} className="nsu-go" type="button" onClick={check} disabled={checking} aria-busy={checking}>
          <span className="nsu-spin" aria-hidden="true" />
          <span>{checking ? 'Checking\u2026' : "I've verified my email"}</span>
        </button>
        <button className="nsu-ghost" type="button" onClick={resend} disabled={sending || cooldown > 0}>
          {sending ? 'Sending\u2026' : cooldown > 0 ? `Email sent \u00b7 ${cooldown}s` : 'Resend email'}
        </button>
      </div>
      {(notYet || error) && (
        <div className="nsu-alert nsu-show" role="alert" style={{ marginTop: 20 }}>
          <span>{error || "We couldn't confirm your email yet. Open the link in the email, then try again."}</span>
        </div>
      )}
      <p className="nsu-vhint">Wrong address? <button type="button" className="nsu-linkbtn" onClick={onChangeEmail}>Use a different email</button></p>
    </div>
  );
}
