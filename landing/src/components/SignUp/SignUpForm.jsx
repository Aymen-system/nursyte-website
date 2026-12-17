import { useEffect, useRef, useState } from 'react';
import { ArrowIcon, EyeIcon, EyeOffIcon, GoogleIcon } from './icons.jsx';
import { PASSWORD_RULES, passwordScore, validateField, describeAuthError } from './validation.js';

const FIELDS = ['name', 'email', 'password'];

export default function SignUpForm({ auth, initialValues, onRegistered, onGoogleSuccess, onLogin, legal }) {
  const [values, setValues] = useState({ name: '', email: '', password: '', ...initialValues });
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(null); // null | 'email' | 'google'
  const [banner, setBanner] = useState(null); // { text, offerLogin }
  const [showPw, setShowPw] = useState(false);
  const [focusField, setFocusField] = useState(null); // integration fix: focus once inputs are re-enabled
  const refs = { name: useRef(null), email: useRef(null), password: useRef(null) };

  useEffect(() => {
    if (focusField && busy === null) { refs[focusField].current?.focus(); setFocusField(null); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [focusField, busy]);

  useEffect(() => { if (initialValues?.email) refs.email.current?.select(); /* eslint-disable-next-line */ }, []);

  const score = passwordScore(values.password);
  const disabled = busy !== null;

  const onChange = (k) => (e) => {
    const v = e.target.value;
    setValues((s) => ({ ...s, [k]: v }));
    if (errors[k]) setErrors((s) => ({ ...s, [k]: validateField(k, v) }));
  };
  const onBlur = (k) => (e) => {
    if (e.target.value || errors[k]) setErrors((s) => ({ ...s, [k]: validateField(k, e.target.value) }));
  };

  const applyAuthError = (err) => {
    console.error('[SignUp] auth error:', err);
    const d = describeAuthError(err);
    if (d.field) setErrors((s) => ({ ...s, [d.field]: d.fieldMsg || s[d.field] || ' ' }));
    setBanner(d.banner ? { text: d.banner, offerLogin: !!d.offerLogin } : null);
    // (was a direct focus() here: the field was still disabled from the loading state, so it failed)
    if (d.field) setFocusField(d.field);
  };

  async function handleSubmit(e) {
    e.preventDefault();
    if (disabled) return;
    setBanner(null);
    const next = Object.fromEntries(FIELDS.map((k) => [k, validateField(k, values[k])]));
    setErrors(next);
    const firstBad = FIELDS.find((k) => next[k]);
    if (firstBad) { refs[firstBad].current?.focus(); return; }

    setBusy('email');
    try {
      const res = await auth.register({ name: values.name.trim(), email: values.email.trim(), password: values.password });
      setBusy(null);
      onRegistered({ ...res, name: values.name.trim(), email: values.email.trim() });
    } catch (err) {
      setBusy(null);
      applyAuthError(err);
    }
  }

  async function handleGoogle() {
    if (disabled) return;
    setBanner(null);
    setBusy('google');
    try {
      const res = await auth.signInWithGoogle();
      if (res?.status === 'redirected') return; // browser is leaving; keep loading state
      setBusy(null);
      onGoogleSuccess(res);
    } catch (err) {
      setBusy(null);
      applyAuthError(err);
    }
  }

  const fieldCls = (k) => `nsu-field${errors[k] ? ' nsu-invalid' : ''}`;

  return (
    <>
      <p className="nsu-eyebrow"><i /><i /><i />CREATE YOUR ACCOUNT</p>
      <h1 className="nsu-h1" id="nsu-title">Start making smarter decisions.</h1>
      <p className="nsu-sub">Create your Nursyte account and turn your research questions into actionable insights.</p>

      <button className="nsu-google" type="button" onClick={handleGoogle} disabled={disabled} aria-busy={busy === 'google'}>
        <GoogleIcon />{busy === 'google' ? 'Connecting to Google\u2026' : 'Continue with Google'}
      </button>
      <div className="nsu-divider">or continue with email</div>

      <form className="nsu-form" onSubmit={handleSubmit} noValidate aria-labelledby="nsu-title">
        <div className={fieldCls('name')}>
          <label htmlFor="nsu-name">Full name</label>
          <input ref={refs.name} id="nsu-name" type="text" autoComplete="name" placeholder="Jane Cooper"
            value={values.name} onChange={onChange('name')} onBlur={onBlur('name')} disabled={disabled}
            aria-invalid={!!errors.name} aria-describedby="nsu-name-e" />
          <div className="nsu-err" id="nsu-name-e">{errors.name}</div>
        </div>

        <div className={fieldCls('email')}>
          <label htmlFor="nsu-email">Work email</label>
          <input ref={refs.email} id="nsu-email" type="email" autoComplete="email" placeholder="jane@company.com"
            value={values.email} onChange={onChange('email')} onBlur={onBlur('email')} disabled={disabled}
            aria-invalid={!!errors.email} aria-describedby="nsu-email-e" />
          <div className="nsu-err" id="nsu-email-e">{errors.email}</div>
        </div>

        <div className={fieldCls('password')}>
          <label htmlFor="nsu-pw">Password</label>
          <div className="nsu-inp nsu-pw">
            <input ref={refs.password} id="nsu-pw" type={showPw ? 'text' : 'password'} autoComplete="new-password"
              placeholder="Create a password" value={values.password} onChange={onChange('password')} onBlur={onBlur('password')}
              disabled={disabled} aria-invalid={!!errors.password} aria-describedby="nsu-reqs" />
            <button className="nsu-eye" type="button" aria-label={showPw ? 'Hide password' : 'Show password'}
              aria-pressed={showPw} onClick={() => setShowPw((s) => !s)}>
              {showPw ? <EyeOffIcon /> : <EyeIcon />}
            </button>
          </div>
          <div className="nsu-meter" data-s={values.password ? score : 0} aria-hidden="true"><i /><i /><i /></div>
          <ul className="nsu-reqs" id="nsu-reqs">
            {PASSWORD_RULES.map((r) => (
              <li key={r.id} className={r.test(values.password) ? 'nsu-ok' : undefined}>{r.label}</li>
            ))}
          </ul>
        </div>

        {banner && (
          <div className="nsu-alert nsu-show" role="alert">
            <span>{banner.text}{banner.offerLogin && <> <button type="button" className="nsu-linkbtn" onClick={onLogin}>Log in instead</button></>}</span>
          </div>
        )}

        <button className="nsu-submit" type="submit" disabled={disabled} aria-busy={busy === 'email'}>
          <span className="nsu-spin" aria-hidden="true" />
          <span>{busy === 'email' ? 'Creating your account\u2026' : 'Create My Account'}</span>
          <ArrowIcon />
        </button>
        <p className="nsu-legal">
          By creating an account, you agree to Nursyte's <a href={legal.terms}>Terms of Service</a> and <a href={legal.privacy}>Privacy Policy</a>.
        </p>
      </form>

      <p className="nsu-login">Already have an account? <a href="#" onClick={(e) => { e.preventDefault(); onLogin(); }}>Log in</a></p>
    </>
  );
}
