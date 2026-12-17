import { useState } from 'react';
import AuthLayout from '../components/AuthLayout.jsx';
import ResetPasswordForm, { ResetSuccess } from '../components/ResetPasswordForm.jsx';
import { unconfiguredAuth } from '../services/authAdapter.js';

/**
 * /reset-password?token=…
 *  auth           AuthAdapter (resetPassword)
 *  token          string — read it from the URL yourself, e.g. new URLSearchParams(location.search).get('token')
 *  email          string (optional) — fed to a hidden username field so password managers update the right entry
 *  onBackToLogin  () => void
 *  onRequestNewLink () => void  → navigate('/forgot-password') (used when the token is expired)
 */
export default function ResetPasswordPage({ auth = unconfiguredAuth, token, email = '', onBackToLogin = () => {}, onRequestNewLink = () => {}, onSignUp, layoutProps }) {
  const [done, setDone] = useState(false);
  const content = done
    ? <ResetSuccess onBackToLogin={onBackToLogin} />
    : <ResetPasswordForm auth={auth} token={token} email={email} onDone={() => setDone(true)} onRequestNewLink={onRequestNewLink} />;
  return layoutProps === false ? content : (
    <AuthLayout screenKey={done ? 'reset-done' : 'reset'} onSignUp={onSignUp} {...layoutProps}>{content}</AuthLayout>
  );
}
