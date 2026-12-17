export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export const PASSWORD_RULES = [
  { id: 'len', label: 'At least 8 characters', test: (v) => v.length >= 8 },
  { id: 'num', label: 'One number', test: (v) => /\d/.test(v) },
  { id: 'case', label: 'Upper & lowercase', test: (v) => /[a-z]/.test(v) && /[A-Z]/.test(v) },
];
export const passwordScore = (v) => PASSWORD_RULES.filter((r) => r.test(v)).length;

export function validateEmail(raw) {
  const v = raw.trim();
  if (!v) return 'Please enter your work email.';
  if (!EMAIL_RE.test(v)) return 'That email doesn\u2019t look right. Try name@company.com.';
  return '';
}
export const validateLoginPassword = (v) => (v ? '' : 'Please enter your password.');
export const validateConfirm = (pw, confirm) =>
  !confirm ? 'Please confirm your new password.' : confirm !== pw ? 'Passwords don\u2019t match.' : '';

/**
 * AuthError code → banner. `tone: 'warn'` = neutral cream banner (system problems),
 * default = magenta (user-actionable). `action` renders an inline link button.
 * Wrong email and wrong password share ONE message on purpose (no account enumeration).
 */
export function describeAuthError(err) {
  const offline = typeof navigator !== 'undefined' && navigator.onLine === false;
  const code = offline || err instanceof TypeError ? 'network_error' : err?.code;
  switch (code) {
    case 'invalid_credentials':
      return { text: 'The email or password is incorrect. Check your details or', action: { id: 'forgot', label: 'reset your password' }, suffix: '.', clearPassword: true };
    case 'email_not_verified':
      return { text: 'Please verify your email before logging in.', action: { id: 'resendVerification', label: 'Resend verification email' } };
    case 'service_unavailable':
      return { tone: 'warn', text: 'Nursyte is temporarily unavailable. Please try again in a few minutes.' };
    case 'network_error':
      return { tone: 'warn', text: 'You appear to be offline. Check your connection and try again.' };
    case 'rate_limited':
      return { tone: 'warn', text: 'Too many attempts. Please wait a moment and try again.' };
    case 'invalid_or_expired_token':
      return { text: 'This reset link has expired or was already used.', action: { id: 'forgot', label: 'Request a new link' } };
    case 'weak_password':
      return { text: err.message || 'Please choose a stronger password.' };
    case 'google_cancelled':
      return null;
    case 'not_configured':
      return { tone: 'warn', text: 'Authentication is not connected yet. (Developer: pass an auth adapter.)' };
    default:
      return { tone: 'warn', text: 'Something went wrong on our side. Please try again.' };
  }
}
