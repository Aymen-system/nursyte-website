import AuthLayout from '../components/AuthLayout.jsx';
import LoginForm from '../components/LoginForm.jsx';
import { unconfiguredAuth } from '../services/authAdapter.js';

/**
 * /login
 *  auth          AuthAdapter
 *  onSuccess     (user) => void   called ONLY after auth.login / signInWithGoogle resolved → navigate('/app')
 *  onForgot      (email) => void  → navigate('/forgot-password', { state: { email } })
 *  onSignUp      () => void       → navigate('/signup')
 *  initialEmail  string
 */
export default function LoginPage({ auth = unconfiguredAuth, onSuccess = () => {}, onForgot = () => {}, onSignUp, initialEmail = '', layoutProps }) {
  const content = <LoginForm auth={auth} onSuccess={onSuccess} onForgot={onForgot} onSignUp={onSignUp} initialEmail={initialEmail} />;
  return layoutProps === false ? content : <AuthLayout screenKey="login" onSignUp={onSignUp} {...layoutProps}>{content}</AuthLayout>;
}
