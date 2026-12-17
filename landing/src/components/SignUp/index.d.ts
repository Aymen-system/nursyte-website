// Types for the Claude Design "Sign Up" package (plain .jsx, kept exactly as exported).
import type { ReactElement } from 'react';

export interface AuthAdapter {
  register(data: { name: string; email: string; password: string }): Promise<{ status: 'verification_required' | 'active'; user?: unknown }>;
  signInWithGoogle(): Promise<{ status: 'active' | 'redirected'; user?: unknown }>;
  resendVerification(email: string): Promise<void>;
  checkVerification(email: string): Promise<boolean>;
}

export declare class AuthError extends Error {
  code: string;
  constructor(code: string, message?: string);
}

/** Default adapter: every call fails with `not_configured`. Nothing is ever faked. */
export declare const unconfiguredAuth: AuthAdapter;

export declare function SignUpPage(props: {
  auth?: AuthAdapter;
  onLogin?: () => void;
  onDashboard?: (user: unknown) => void;
  homeHref?: string;
  logoSrc?: string;
  legal?: { terms: string; privacy: string; help: string };
  initialStep?: 'form' | 'verify' | 'success';
  initialEmail?: string;
}): ReactElement;

export declare function SignUpArt(props: { statement?: string }): ReactElement;

export declare const PASSWORD_RULES: { id: string; label: string; test: (v: string) => boolean }[];
export declare function validateField(key: 'name' | 'email' | 'password', raw: string): string;
export declare function describeAuthError(err: unknown): { field?: string; fieldMsg?: string; banner?: string; offerLogin?: boolean };
