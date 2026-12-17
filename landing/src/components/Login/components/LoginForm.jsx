import { useEffect, useRef, useState } from 'react';
import { Banner, Eyebrow, Field, GoogleIcon, PasswordInput, SubmitButton } from './ui.jsx';
import { describeAuthError, validateEmail, validateLoginPassword } from '../utils/validation.js';

/** Login form content (no layout). Used by pages/LoginPage.jsx. */
export default function LoginForm({ auth, onSuccess, onForgot, onSignUp, initialEmail }) {
  const [email, setEmail] = useState(initialEmail);
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(false);
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(null); // null | 'email' | 'google'
  const [banner, setBanner] = useState(null);
  const [verifySent, setVerifySent] = useState(false);
  const emailRef = useRef(null), pwRef = useRef(null);
  const disabled = busy !== null;

  useEffect(() => { (initialEmail ? pwRef : emailRef).current?.focus({ preventScroll: true }); /* eslint-disable-next-line */ }, []);

  const recheck = (k, v) => errors[k] && setErrors((s) => ({ ...s, [k]: k === 'email' ? validateEmail(v) : validateLoginPassword(v) }));

  const fail = (err) => {
    console.error('[Login] auth error:', err);
    const info = describeAuthError(err);
    setBanner(info);
    setVerifySent(false);
    if (info?.clearPassword) { setPassword(''); pwRef.current?.focus(); }
  };

  async function submit(e) {
    e.preventDefault();
    if (disabled) return;
    setBanner(null);
    const next = { email: validateEmail(email), password: validateLoginPassword(password) };
    setErrors(next);
    if (next.email) return emailRef.current?.focus();
    if (next.password) return pwRef.current?.focus();
    setBusy('email');
    try {
      const res = await auth.login({ email: email.trim(), password, remember });
      onSuccess(res?.user); // keep loading state; the route is changing
    } catch (err) { setBusy(null); fail(err); }
  }

  async function google() {
    if (disabled) return;
    setBanner(null); setBusy('google');
    try {
      const res = await auth.signInWithGoogle();
      if (res?.status === 'redirected') return;
      onSuccess(res?.user);
    } catch (err) { setBusy(null); fail(err); }
  }

  async function onBannerAction(id) {
    if (id === 'forgot') return onForgot(email.trim());
    if (id === 'resendVerification') {
      try { await auth.resendVerification(email.trim()); setVerifySent(true); }
      catch (err) { fail(err); }
    }
  }

  return (
    <>
      <Eyebrow>LOG IN</Eyebrow>
      <h1 className="nsl-h1" id="nsl-login-title">Welcome back.</h1>
      <p className="nsl-sub">Log in to Nursyte and pick up where your research left off.</p>

      <button className="nsl-google" type="button" onClick={google} disabled={disabled} aria-busy={busy === 'google'}>
        <GoogleIcon />{busy === 'google' ? 'Connecting to Google\u2026' : 'Continue with Google'}
      </button>
      <div className="nsl-divider">or continue with email</div>

      <form className="nsl-form" onSubmit={submit} noValidate aria-labelledby="nsl-login-title">
        <Field id="nsl-lemail" label="Work email" error={errors.email || ''} inputRef={emailRef}
          type="email" inputMode="email" autoComplete="username" placeholder="jane@company.com" disabled={disabled}
          value={email} onChange={(e) => { setEmail(e.target.value); recheck('email', e.target.value); }}
          onBlur={(e) => (e.target.value || errors.email) && setErrors((s) => ({ ...s, email: validateEmail(e.target.value) }))} />

        <Field id="nsl-lpw" label="Password" error={errors.password || ''}
          labelExtra={<button type="button" className="nsl-linkbtn" onClick={() => onForgot(email.trim())}>Forgot password?</button>}>
          <PasswordInput id="nsl-lpw" inputRef={pwRef} error={errors.password} autoComplete="current-password" placeholder="Enter your password"
            disabled={disabled} value={password} onChange={(e) => { setPassword(e.target.value); recheck('password', e.target.value); }} />
        </Field>

        <div className="nsl-opts">
          <label className="nsl-chk"><input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} disabled={disabled} />Keep me logged in</label>
        </div>

        {verifySent
          ? <Banner>Verification email sent. Check your inbox.</Banner>
          : <Banner info={banner} onAction={onBannerAction} />}

        <SubmitButton busy={busy === 'email'} disabled={disabled} label="Log In" busyLabel={'Logging in\u2026'} />
      </form>

      {onSignUp && <p className="nsl-login">New to Nursyte? <a href="#" onClick={(e) => { e.preventDefault(); onSignUp(); }}>Create an account</a></p>}
    </>
  );
}
