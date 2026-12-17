/**
 * Auth integration point for <SignUpPage />.
 *
 * Nursyte's real authentication service is NOT included. Pass your own adapter via the `auth`
 * prop (Supabase, Firebase, Auth0, Clerk, Cognito, your own API...). Every method returns a
 * Promise. Resolve ONLY on a real success response; throw an AuthError on failure.
 * The UI never advances to the verification or success screen unless a method resolved.
 *
 * interface AuthAdapter {
 *   register({ name, email, password }) => Promise<{ status: 'verification_required' | 'active', user?: any }>
 *       'verification_required' → shows "Check your inbox" screen
 *       'active'                → skips straight to the success screen
 *   signInWithGoogle() => Promise<{ status: 'active' | 'redirected', user?: any }>
 *       'redirected' → OAuth redirect flow in progress; the page does nothing further
 *   resendVerification(email) => Promise<void>
 *   checkVerification(email) => Promise<boolean>   true = verified → success screen
 * }
 *
 * Error codes understood by the UI (see validation.js → describeAuthError):
 *   email_in_use · invalid_email · weak_password · rate_limited · google_cancelled · not_configured
 *   Anything else falls back to a generic message.
 */
export class AuthError extends Error {
  constructor(code, message) {
    super(message || code);
    this.name = 'AuthError';
    this.code = code;
  }
}

const notConfigured = async () => {
  throw new AuthError('not_configured', 'No auth adapter passed to <SignUpPage auth={...} />.');
};

/** Default: every call fails loudly. Nothing is ever faked as successful. */
export const unconfiguredAuth = {
  register: notConfigured,
  signInWithGoogle: notConfigured,
  resendVerification: notConfigured,
  checkVerification: notConfigured,
};

/*
 * ── Example: generic REST backend ─────────────────────────────────────────────
 *
 * const api = (path, body) => fetch(`${import.meta.env.VITE_API_URL}${path}`, {
 *   method: 'POST', credentials: 'include',
 *   headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body),
 * }).then(async (r) => {
 *   const data = await r.json().catch(() => ({}));
 *   if (!r.ok) throw new AuthError(data.code || 'unknown', data.message);
 *   return data;
 * });
 *
 * export const restAuth = {
 *   register: (d) => api('/auth/register', d),                       // → { status: 'verification_required' }
 *   signInWithGoogle: async () => { window.location.href = `${import.meta.env.VITE_API_URL}/auth/google`; return { status: 'redirected' }; },
 *   resendVerification: (email) => api('/auth/verify/resend', { email }),
 *   checkVerification: (email) => api('/auth/verify/status', { email }).then((r) => r.verified === true),
 * };
 */
