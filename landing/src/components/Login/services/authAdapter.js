/**
 * AUTH INTEGRATION POINT
 *
 * No authentication backend is included. Pass your own adapter to every page via `auth`.
 * Each method returns a Promise: resolve ONLY on a genuine success response from your auth
 * service, throw an AuthError otherwise. The UI never shows a logged-in / success state unless
 * the method resolved. Passwords are only held in React state for the duration of the request —
 * never written to localStorage/sessionStorage.
 *
 * interface AuthAdapter {
 *   login({ email, password, remember }) => Promise<{ user?: any }>
 *       `remember` = "Keep me logged in" → your service decides session vs persistent cookie.
 *   signInWithGoogle() => Promise<{ status: 'redirected' } | { user?: any }>
 *       'redirected' = OAuth redirect in progress (button stays in loading state).
 *   resendVerification(email) => Promise<void>
 *   requestPasswordReset(email) => Promise<void>
 *       MUST resolve whether or not the account exists (prevents account enumeration).
 *   resetPassword({ token, password }) => Promise<void>
 * }
 *
 * AuthError codes the UI understands (validation.js → describeAuthError):
 *   invalid_credentials · email_not_verified · service_unavailable · network_error
 *   rate_limited · invalid_or_expired_token · weak_password · google_cancelled · not_configured
 *   A thrown fetch TypeError or navigator.onLine === false is treated as network_error.
 */
export class AuthError extends Error {
  constructor(code, message) {
    super(message || code);
    this.name = 'AuthError';
    this.code = code;
  }
}

const notConfigured = async () => {
  throw new AuthError('not_configured', 'No auth adapter passed. See authAdapter.js.');
};

/** Default adapter: every call fails. Nothing is ever faked as successful. */
export const unconfiguredAuth = {
  login: notConfigured,
  signInWithGoogle: notConfigured,
  resendVerification: notConfigured,
  requestPasswordReset: notConfigured,
  resetPassword: notConfigured,
};

/*
 * ── Example: REST backend ────────────────────────────────────────────────────
 *
 * const api = async (path, body) => {
 *   const r = await fetch(`${import.meta.env.VITE_API_URL}${path}`, {
 *     method: 'POST', credentials: 'include',            // session via httpOnly cookie
 *     headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body),
 *   });
 *   const data = await r.json().catch(() => ({}));
 *   if (r.status >= 500) throw new AuthError('service_unavailable');
 *   if (!r.ok) throw new AuthError(data.code || 'unknown', data.message);
 *   return data;
 * };
 *
 * export const restAuth = {
 *   login: (d) => api('/auth/login', d),
 *   signInWithGoogle: async () => { window.location.assign(`${import.meta.env.VITE_API_URL}/auth/google`); return { status: 'redirected' }; },
 *   resendVerification: (email) => api('/auth/verify/resend', { email }),
 *   requestPasswordReset: (email) => api('/auth/password/forgot', { email }),
 *   resetPassword: (d) => api('/auth/password/reset', d),
 * };
 */
