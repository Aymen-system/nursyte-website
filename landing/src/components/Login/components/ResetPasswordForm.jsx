import { useEffect, useRef, useState } from 'react';
import { ArrowIcon, Badge, Banner, CheckGlyph, Eyebrow, Field, PasswordInput, SubmitButton } from './ui.jsx';
import { PASSWORD_RULES, describeAuthError, passwordScore, validateConfirm } from '../utils/validation.js';

/** New + confirm password. Calls onDone() only after auth.resetPassword resolved. */
export default function ResetPasswordForm({ auth, token, email, onDone, onRequestNewLink }) {
  const [pw, setPw] = useState('');
  const [pw2, setPw2] = useState('');
  const [errs, setErrs] = useState({ pw: false, pw2: '' });
  const [busy, setBusy] = useState(false);
  const [banner, setBanner] = useState(token ? null : describeAuthError({ code: 'invalid_or_expired_token' }));
  const pwRef = useRef(null), pw2Ref = useRef(null);
  const score = passwordScore(pw);
  useEffect(() => { pwRef.current?.focus({ preventScroll: true }); }, []);

  async function submit(e) {
    e.preventDefault();
    if (busy) return;
    setBanner(null);
    const pwBad = score < PASSWORD_RULES.length;
    const c = validateConfirm(pw, pw2);
    setErrs({ pw: pwBad, pw2: c });
    if (pwBad) return pwRef.current?.focus();
    if (c) return pw2Ref.current?.focus();
    setBusy(true);
    try {
      await auth.resetPassword({ token, password: pw });
      onDone(); // only after a genuine success response
    } catch (x) {
      console.error('[ResetPassword]', x);
      setBusy(false);
      setBanner(describeAuthError(x));
    }
  }

  return (
    <>
      <Eyebrow>RESET PASSWORD</Eyebrow>
      <h1 className="nsl-h1" id="nsl-reset-title">Set a new password.</h1>
      <p className="nsl-sub">Choose a strong password you haven't used on Nursyte before.</p>
      <form className="nsl-form" onSubmit={submit} noValidate aria-labelledby="nsl-reset-title">
        <input type="email" autoComplete="username" value={email} readOnly hidden />
        <div className={`nsl-field${errs.pw ? ' nsl-invalid' : ''}`}>
          <label htmlFor="nsl-rpw">New password</label>
          <PasswordInput id="nsl-rpw" inputRef={pwRef} error={errs.pw} describedBy="nsl-rreqs" autoComplete="new-password"
            placeholder="Create a new password" disabled={busy} value={pw}
            onChange={(e) => {
              const v = e.target.value; setPw(v);
              if (errs.pw) setErrs((s) => ({ ...s, pw: passwordScore(v) < PASSWORD_RULES.length }));
              if (pw2 && errs.pw2) setErrs((s) => ({ ...s, pw2: validateConfirm(v, pw2) }));
            }} />
          <div className="nsl-meter" data-s={pw ? score : 0} aria-hidden="true"><i /><i /><i /></div>
          <ul className="nsl-reqs" id="nsl-rreqs">
            {PASSWORD_RULES.map((r) => <li key={r.id} className={r.test(pw) ? 'nsl-ok' : undefined}>{r.label}</li>)}
          </ul>
        </div>
        <Field id="nsl-rpw2" label="Confirm new password" error={errs.pw2}>
          <PasswordInput id="nsl-rpw2" inputRef={pw2Ref} error={errs.pw2} autoComplete="new-password" placeholder="Repeat your new password"
            disabled={busy} value={pw2}
            onChange={(e) => { setPw2(e.target.value); if (errs.pw2) setErrs((s) => ({ ...s, pw2: validateConfirm(pw, e.target.value) })); }}
            onBlur={(e) => (e.target.value || errs.pw2) && setErrs((s) => ({ ...s, pw2: validateConfirm(pw, e.target.value) }))} />
        </Field>
        <Banner info={banner} onAction={(id) => id === 'forgot' && onRequestNewLink()} />
        <SubmitButton busy={busy} label="Reset Password" busyLabel={'Updating password\u2026'} />
      </form>
    </>
  );
}

/** "Password updated." */
export function ResetSuccess({ onBackToLogin }) {
  const btn = useRef(null);
  useEffect(() => { btn.current?.focus({ preventScroll: true }); }, []);
  return (
    <div className="nsl-done nsl-show" aria-live="polite">
      <Badge><CheckGlyph /></Badge>
      <h2>Password updated.</h2>
      <p>Your password has been reset successfully. You can now log in to your account.</p>
      <button ref={btn} className="nsl-go" type="button" onClick={onBackToLogin}>Back to Login<ArrowIcon /></button>
    </div>
  );
}
