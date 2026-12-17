// Types for the Claude Design "Login" package (plain .jsx, kept exactly as exported).
import type { ReactElement, ReactNode } from 'react';

export interface LoginAuthAdapter {
  login(data: { email: string; password: string; remember: boolean }): Promise<{ user?: unknown }>;
  signInWithGoogle(): Promise<{ status: 'redirected' } | { user?: unknown }>;
  resendVerification(email: string): Promise<void>;
  /** Must resolve whether or not the account exists (no account enumeration). */
  requestPasswordReset(email: string): Promise<void>;
  resetPassword(data: { token: string; password: string }): Promise<void>;
}

type Legal = { privacy?: string; terms?: string; help?: string };
interface LayoutProps {
  homeHref?: string;
  logoSrc?: string;
  onSignUp?: () => void;
  legal?: Legal;
}

export declare class AuthError extends Error {
  code: string;
  constructor(code: string, message?: string);
}
/** Default adapter: every call fails with `not_configured`. Nothing is ever faked. */
export declare const unconfiguredAuth: LoginAuthAdapter;

export declare function AuthLayout(props: LayoutProps & { children: ReactNode; screenKey: string }): ReactElement;
export declare function AuthVisualPanel(props: { statement?: string }): ReactElement;

export declare function LoginPage(props: {
  auth?: LoginAuthAdapter;
  onSuccess?: (user: unknown) => void;
  onForgot?: (email: string) => void;
  onSignUp?: () => void;
  initialEmail?: string;
  layoutProps?: LayoutProps | false;
}): ReactElement;

export declare function ForgotPasswordPage(props: {
  auth?: LoginAuthAdapter;
  onBackToLogin?: () => void;
  onSignUp?: () => void;
  initialEmail?: string;
  layoutProps?: LayoutProps | false;
}): ReactElement;

export declare function ResetPasswordPage(props: {
  auth?: LoginAuthAdapter;
  token?: string | null;
  email?: string;
  onBackToLogin?: () => void;
  onRequestNewLink?: () => void;
  onSignUp?: () => void;
  layoutProps?: LayoutProps | false;
}): ReactElement;

export declare const PASSWORD_RULES: { id: string; label: string; test: (v: string) => boolean }[];
export declare function describeAuthError(err: unknown): unknown;
