import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import BookDemoArt from './BookDemoArt.jsx';
import { submitDemoRequest } from './submitDemoRequest.js';
import './BookDemoModal.css';

export const DEFAULT_TOPICS = [
  'Market research',
  'Customer insights',
  'Brand & campaign testing',
  'Audience research',
  'General platform demo',
];

const EMPTY = { name: '', email: '', company: '', topic: '' };
const REQUIRED = ['name', 'email', 'company'];
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const ANIM_MS = 350;   // must match the overlay/modal transition in BookDemoModal.css
const PANE_MS = 300;   // form → success cross-fade

const reducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

function validateField(key, raw) {
  const v = raw.trim();
  if (key === 'name' && !v) return 'Please enter your full name.';
  if (key === 'company' && !v) return 'Please enter your company or organization.';
  if (key === 'email') {
    if (!v) return 'Please enter your work email.';
    if (!EMAIL_RE.test(v)) return 'That email doesn\u2019t look right. Try name@company.com.';
  }
  return '';
}

const ArrowIcon = () => (
  <svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3 9h12M10 4l5 5-5 5" /></svg>
);
const LockIcon = () => (
  <svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="3" y="7" width="10" height="7" rx="2" /><path d="M5.5 7V5a2.5 2.5 0 015 0v2" /></svg>
);
const CloseIcon = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M3 3l10 10M13 3L3 13" /></svg>
);

/**
 * Nursyte "Book a Demo" modal.
 *
 * Props
 *  - isOpen   (bool, required)  controlled open state
 *  - onClose  (fn, required)    called on ×, Escape, backdrop click, "Back to Website"
 *  - onSubmit (fn, optional)    async (data) => any. Resolve = success state, throw/reject = inline error.
 *                               Defaults to submitDemoRequest() (POST to VITE_DEMO_REQUEST_ENDPOINT).
 *  - topics   (string[], optional) dropdown options
 */
export default function BookDemoModal({ isOpen, onClose, onSubmit = submitDemoRequest, topics = DEFAULT_TOPICS }) {
  const [mounted, setMounted] = useState(isOpen);
  const [visible, setVisible] = useState(false);
  const [values, setValues] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState('idle'); // idle | submitting | leaving | success
  const [submitError, setSubmitError] = useState('');

  const overlayRef = useRef(null);
  const lastFocusRef = useRef(null);
  const backRef = useRef(null);
  const fieldRefs = { name: useRef(null), email: useRef(null), company: useRef(null) };
  const timers = useRef([]);
  const later = (fn, ms) => timers.current.push(setTimeout(fn, ms));

  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  // Mount → animate in / animate out → unmount
  useEffect(() => {
    if (isOpen) {
      lastFocusRef.current = document.activeElement;
      setValues(EMPTY); setErrors({}); setStatus('idle'); setSubmitError('');
      setMounted(true);
      requestAnimationFrame(() => requestAnimationFrame(() => setVisible(true)));
      later(() => fieldRefs.name.current?.focus({ preventScroll: true }), reducedMotion() ? 0 : ANIM_MS - 50);
    } else if (mounted) {
      setVisible(false);
      later(() => setMounted(false), reducedMotion() ? 0 : ANIM_MS);
      lastFocusRef.current?.focus?.({ preventScroll: true });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  // Scroll lock
  useEffect(() => {
    if (!isOpen) return;
    const prev = document.documentElement.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    return () => { document.documentElement.style.overflow = prev; };
  }, [isOpen]);

  // Escape + focus trap
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e) => {
      if (e.key === 'Escape') { e.preventDefault(); onClose?.(); return; }
      if (e.key !== 'Tab' || !overlayRef.current) return;
      const f = [...overlayRef.current.querySelectorAll('button:not([disabled]),input,select')]
        .filter((x) => x.offsetParent || getComputedStyle(x).position === 'fixed');
      if (!f.length) return;
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (status === 'success') backRef.current?.focus({ preventScroll: true });
  }, [status]);

  const setField = (key) => (e) => {
    const v = e.target.value;
    setValues((s) => ({ ...s, [key]: v }));
    if (errors[key]) setErrors((s) => ({ ...s, [key]: validateField(key, v) }));
  };
  const blurField = (key) => (e) => {
    if (e.target.value.trim() || errors[key]) setErrors((s) => ({ ...s, [key]: validateField(key, e.target.value) }));
  };

  const handleSubmit = useCallback(async (e) => {
    e.preventDefault();
    if (status === 'submitting') return;
    const next = Object.fromEntries(REQUIRED.map((k) => [k, validateField(k, values[k])]));
    setErrors(next);
    const firstBad = REQUIRED.find((k) => next[k]);
    if (firstBad) { fieldRefs[firstBad].current?.focus(); return; }

    setStatus('submitting'); setSubmitError('');
    const payload = {
      name: values.name.trim(),
      email: values.email.trim(),
      company: values.company.trim(),
      topic: values.topic || null,
    };
    try {
      await onSubmit(payload);
      // Only reached when the handler resolved — i.e. a real successful response.
      setStatus('leaving');
      later(() => setStatus('success'), reducedMotion() ? 0 : PANE_MS);
    } catch (err) {
      console.error('[BookDemoModal] submission failed:', err);
      setStatus('idle');
      setSubmitError('We couldn\u2019t send your request. Please try again in a moment.');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [values, status, onSubmit]);

  if (!mounted) return null;

  const busy = status === 'submitting';
  const field = (key, label, type, autoComplete, placeholder) => (
    <div className={`nds-field${errors[key] ? ' is-invalid' : ''}`}>
      <label htmlFor={`nds-${key}`}><b style={{ fontWeight: 500 }}>{label}<span aria-hidden="true">*</span></b></label>
      <input
        ref={fieldRefs[key]} id={`nds-${key}`} name={key} type={type} autoComplete={autoComplete}
        placeholder={placeholder} required aria-required="true"
        aria-invalid={!!errors[key]} aria-describedby={errors[key] ? `nds-${key}-err` : undefined}
        value={values[key]} onChange={setField(key)} onBlur={blurField(key)} disabled={busy}
      />
      <div className="nds-err" id={`nds-${key}-err`} role="alert">{errors[key]}</div>
    </div>
  );

  return createPortal(
    <div
      ref={overlayRef}
      className={`nds-overlay${visible ? ' is-open' : ''}`}
      aria-hidden={!visible}
      onMouseDown={(e) => { if (e.target === e.currentTarget) onClose?.(); }}
    >
      <div className="nds-modal" role="dialog" aria-modal="true" aria-labelledby={status === 'success' ? 'nds-success-title' : 'nds-title'}>
        <button className="nds-close" type="button" aria-label="Close" onClick={onClose}><CloseIcon /></button>

        <div className="nds-left">
          {status !== 'success' && (
            <div className={`nds-pane${status === 'leaving' ? ' is-leaving' : ''}`}>
              <p className="nds-eyebrow"><i /><i /><i />LET'S CONNECT</p>
              <h2 className="nds-title" id="nds-title">See Nursyte in action.</h2>
              <p className="nds-sub">Discover how Nursyte can simplify your research process. Tell us a little about yourself, and we'll help you explore the platform.</p>

              <form className="nds-form" onSubmit={handleSubmit} noValidate>
                {field('name', 'Full name', 'text', 'name', 'Jane Cooper')}
                {field('email', 'Work email', 'email', 'email', 'jane@company.com')}
                {field('company', 'Company / Organization', 'text', 'organization', 'Acme Inc.')}

                <div className="nds-field">
                  <label htmlFor="nds-topic"><b style={{ fontWeight: 500 }}>What would you like to explore?</b><em>Optional</em></label>
                  <div className="nds-select">
                    <select id="nds-topic" name="topic" className={values.topic ? '' : 'is-empty'} value={values.topic} onChange={setField('topic')} disabled={busy}>
                      <option value="">Select a topic</option>
                      {topics.map((t) => <option key={t} value={t}>{t}</option>)}
                    </select>
                  </div>
                </div>

                <div className="nds-actions">
                  {submitError && <div className="nds-submit-error" role="alert">{submitError}</div>}
                  <button className="nds-submit" type="submit" disabled={busy} aria-busy={busy}>
                    <span className="nds-spin" aria-hidden="true" />
                    <span className="nds-label">{busy ? 'Sending request\u2026' : 'Request My Demo'}</span>
                    <ArrowIcon />
                  </button>
                  <div className="nds-note">
                    <p>Our team will reach out to find a time that works for you.</p>
                    <p><LockIcon />We'll only use your details to follow up about your demo.</p>
                  </div>
                </div>
              </form>
            </div>
          )}

          {status === 'success' && (
            <div className="nds-success is-visible" aria-live="polite">
              <div className="nds-badge" aria-hidden="true">
                <div className="q" /><div className="l" /><div className="s" />
                <div className="c">
                  <svg width="38" height="38" viewBox="0 0 34 34" fill="none" stroke="#fff" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round"><path d="M8 17.5l6 6L26 11" /></svg>
                </div>
              </div>
              <h3 id="nds-success-title">Your demo request is on its way!</h3>
              <p>Thanks for your interest in Nursyte. Our team will be in touch to arrange your demo.</p>
              <button ref={backRef} className="nds-back" type="button" onClick={onClose}>Back to Website</button>
            </div>
          )}
        </div>

        <BookDemoArt />
      </div>
    </div>,
    document.body
  );
}
