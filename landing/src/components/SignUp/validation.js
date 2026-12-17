export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export const PASSWORD_RULES = [
  { id: 'len', label: 'At least 8 characters', test: (v) => v.length >= 8 },
  { id: 'num', label: 'One number', test: (v) => /\d/.test(v) },
  { id: 'case', label: 'Upper & lowercase', test: (v) => /[a-z]/.test(v) && /[A-Z]/.test(v) },
];

export const passwordScore = (v) => PASSWORD_RULES.filter((r) => r.test(v)).length;

export function validateField(key, raw) {
  const v = key === 'password' ? raw : raw.trim();
  if (key === 'name' && !v) return 'Please enter your full name.';
  if (key === 'email') {
    if (!v) return 'Please enter your work email.';
    if (!EMAIL_RE.test(v)) return 'That email doesn\u2019t look right. Try name@company.com.';
  }
  if (key === 'password' && passwordScore(v) < PASSWORD_RULES.length) return 'Password doesn\u2019t meet the requirements.';
  return '';
}

/** Maps AuthError codes (see authAdapter.js) to UI copy + which field to flag. */
export function describeAuthError(err) {
  switch (err?.code) {
    case 'email_in_use':
      return { field: 'email', fieldMsg: 'This email is already registered.', banner: 'An account with this email already exists.', offerLogin: true };
    case 'invalid_email':
      return { field: 'email', fieldMsg: 'Please use a valid work email.', banner: '' };
    case 'weak_password':
      return { field: 'password', fieldMsg: '', banner: err.message || 'Please choose a stronger password.' };
    case 'rate_limited':
      return { banner: 'Too many attempts. Please wait a moment and try again.' };
    case 'google_cancelled':
      return { banner: '' };
    case 'not_configured':
      return { banner: 'Sign up is not connected yet. (Developer: configure the auth adapter.)' };
    default:
      return { banner: 'Something went wrong on our side. Please try again.' };
  }
}
