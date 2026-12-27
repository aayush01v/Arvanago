export type AuthErrorContext = 'signin' | 'signup' | 'resend' | 'action';

export function validatePasswordComplexity(password: string): string | null {
  if (password.length < 8) {
    return 'Password must be at least 8 characters long.';
  }
  if (!/[A-Z]/.test(password)) {
    return 'Password must contain at least one uppercase letter.';
  }
  if (!/[0-9]/.test(password)) {
    return 'Password must contain at least one number.';
  }
  if (!/[^A-Za-z0-9]/.test(password)) {
    return 'Password must contain at least one special character.';
  }
  return null;
}

export function getPasswordStrength(password: string): 0 | 1 | 2 | 3 {
  if (!password) return 0;
  let score = 0;
  if (password.length >= 8) score++;
  if (/[A-Z]/.test(password)) score++;
  if (/[0-9]/.test(password)) score++;
  if (/[^A-Za-z0-9]/.test(password)) score++;
  if (score <= 2) return 1;
  if (score === 3) return 2;
  return 3;
}

export function formatAuthError(err: unknown, context: AuthErrorContext = 'signin'): string {
  const errObj = err as { code?: unknown; message?: unknown; accountCreated?: unknown } | null | undefined;
  const code = typeof errObj?.code === 'string' ? errObj.code : '';
  const rawMessage = typeof errObj?.message === 'string' ? errObj.message : '';

  if (context === 'signup' && errObj?.accountCreated) {
    return "Account created, but we couldn't send the verification email yet. Switch to Sign In and click 'Resend Verification Email'.";
  }

  switch (code) {
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return context === 'resend'
        ? 'Invalid email or password. Enter the same credentials you signed up with to resend.'
        : 'Invalid email or password.';
    case 'auth/invalid-email':
      return 'Please enter a valid email address.';
    case 'auth/missing-password':
      return 'Please enter your password.';
    case 'auth/email-already-in-use':
      return 'An account with this email already exists. Try signing in instead.';
    case 'auth/weak-password':
      return 'Password does not meet security requirements.';
    case 'auth/user-disabled':
      return 'This account has been disabled by an administrator.';
    case 'auth/too-many-requests':
      return context === 'resend'
        ? 'Too many verification requests. Please wait a few minutes and check your inbox or spam folder.'
        : 'Too many failed attempts. Please wait a moment and try again.';
    case 'auth/network-request-failed':
      return 'Network error. Please check your internet connection and try again.';
    case 'auth/expired-action-code':
      return 'This link has expired. Request a new verification email from the Sign In page.';
    case 'auth/invalid-action-code':
      return 'This link was already used or superseded by a newer email. If your email is already verified, try signing in; otherwise request a new verification email.';
    default: {
      const cleaned = rawMessage.replace(/^Firebase:\s*/i, '').trim();
      return cleaned || 'An error occurred.';
    }
  }
}

export interface LoginNotice {
  text: string;
  tone: 'success' | 'error';
  allowResend: boolean;
}

export function createLoginNoticeFromError(err: unknown, context: AuthErrorContext = 'signin'): LoginNotice {
  const errObj = err as { accountCreated?: unknown } | null | undefined;
  const text = formatAuthError(err, context);
  const allowResend =
    (context === 'signup' && Boolean(errObj?.accountCreated)) ||
    text.includes('Email not verified');

  return {
    text,
    tone: 'error',
    allowResend,
  };
}

export function getActionVerifyUiCopy(
  mode: string | null | undefined,
): { buttonLabel: string; submittingLabel: string; errorTitle: string } {
  if (mode === 'recoverEmail') {
    return {
      buttonLabel: 'Recover Email',
      submittingLabel: 'Recovering...',
      errorTitle: 'Could not recover email',
    };
  }
  if (mode === 'verifyAndChangeEmail') {
    return {
      buttonLabel: 'Confirm New Email',
      submittingLabel: 'Confirming...',
      errorTitle: 'Could not update email',
    };
  }
  return {
    buttonLabel: 'Verify Email',
    submittingLabel: 'Verifying...',
    errorTitle: 'Could not verify email',
  };
}

export function getActionSuccessCopy(
  mode: string | null | undefined,
  email: string,
): { title: string; message: string } {
  if (mode === 'recoverEmail') {
    return {
      title: 'Email recovered',
      message: email
        ? `${email} has been restored to your account. You can now sign in.`
        : 'Your email has been restored. You can now sign in.',
    };
  }
  if (mode === 'verifyAndChangeEmail') {
    return {
      title: 'Email updated',
      message: email
        ? `Your email has been updated to ${email}. You can now sign in.`
        : 'Your email has been updated and verified. You can now sign in.',
    };
  }
  return {
    title: 'Email verified',
    message: email
      ? `${email} has been verified. You can now sign in.`
      : 'Your email has been verified. You can now sign in.',
  };
}

export function sanitizeContinuePath(rawUrl: string | null | undefined, currentOrigin: string): string {
  if (!rawUrl || !currentOrigin) {
    return '/login';
  }
  try {
    const trimmed = rawUrl.trim();
    if (!trimmed || trimmed.startsWith('//')) {
      return '/login';
    }
    const parsed = new URL(trimmed, currentOrigin);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return '/login';
    }
    const normalizedPath = (parsed.pathname.replace(/\/+$/, '') || '/').toLowerCase();
    if (
      parsed.origin !== currentOrigin ||
      normalizedPath === '/auth/action' ||
      normalizedPath === '/__/auth/action'
    ) {
      return '/login';
    }
    return `${parsed.pathname}${parsed.search}${parsed.hash}` || '/login';
  } catch {
    return '/login';
  }
}
