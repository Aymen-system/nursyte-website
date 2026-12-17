import { useState } from 'react';
import AuthLayout from '../components/AuthLayout.jsx';
import ForgotPasswordForm, { ResetEmailSent } from '../components/ForgotPasswordForm.jsx';
import { unconfiguredAuth } from '../services/authAdapter.js';

/**
 * /forgot-password  — request form → "Check your inbox" confirmation.
 *  auth           AuthAdapter (requestPasswordReset must resolve even for unknown emails)
 *  onBackToLogin  () => void
 *  initialEmail   string (e.g. carried over from the login form)
 */
export default function ForgotPasswordPage({ auth = unconfiguredAuth, onBackToLogin = () => {}, onSignUp, initialEmail = '', layoutProps }) {
  const [sentTo, setSentTo] = useState(null);
  const content = sentTo
    ? <ResetEmailSent auth={auth} email={sentTo} onBackToLogin={onBackToLogin} onTryAnother={() => setSentTo(null)} />
    : <ForgotPasswordForm auth={auth} initialEmail={initialEmail} onBackToLogin={onBackToLogin} onSent={setSentTo} />;
  return layoutProps === false ? content : (
    <AuthLayout screenKey={sentTo ? 'sent' : 'forgot'} onSignUp={onSignUp} {...layoutProps}>{content}</AuthLayout>
  );
}
