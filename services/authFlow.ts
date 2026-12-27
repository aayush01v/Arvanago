export interface VerificationActionCodeSettings {
  url: string;
  handleCodeInApp?: boolean;
}

export interface AuthUserLike {
  uid?: string;
  email?: string | null;
  emailVerified: boolean;
  updateProfile: (profile: { displayName?: string | null; photoURL?: string | null }) => Promise<void>;
  sendEmailVerification: (actionCodeSettings?: VerificationActionCodeSettings) => Promise<void>;
  reload?: () => Promise<void>;
  getIdToken?: (forceRefresh?: boolean) => Promise<string>;
}

export interface AuthClientLike {
  currentUser: AuthUserLike | null;
  signInWithPopup: (provider: unknown) => Promise<unknown>;
  signInWithRedirect: (provider: unknown) => Promise<unknown>;
  createUserWithEmailAndPassword: (email: string, pass: string) => Promise<{ user: AuthUserLike | null }>;
  signInWithEmailAndPassword: (email: string, pass: string) => Promise<{ user: AuthUserLike | null }>;
  signOut: () => Promise<void>;
  checkActionCode: (code: string) => Promise<{ data: { email?: string | null } }>;
  applyActionCode: (code: string) => Promise<void>;
  verifyPasswordResetCode: (code: string) => Promise<string>;
  confirmPasswordReset: (code: string, newPassword: string) => Promise<void>;
}

export type InspectedAction =
  | { kind: 'verify'; mode: 'verifyEmail' | 'recoverEmail' | 'verifyAndChangeEmail'; email: string }
  | { kind: 'reset'; mode: 'resetPassword'; email: string };

export interface AuthControllerOptions {
  getVerificationActionCodeSettings?: () => VerificationActionCodeSettings | undefined;
}

const CONTINUE_URI_FALLBACK_CODES = new Set([
  'auth/unauthorized-continue-uri',
  'auth/invalid-continue-uri',
  'auth/missing-continue-uri',
]);

export function createActionRequestGuard(initialKey = '') {
  let activeKey = initialKey;

  return {
    setActiveKey(nextKey: string) {
      activeKey = nextKey;
    },
    getActiveKey() {
      return activeKey;
    },
    isCurrent(requestKey: string) {
      return activeKey === requestKey;
    },
    async runGuarded<T>(
      requestKey: string,
      task: () => Promise<T>,
      handlers: {
        onSuccess?: (result: T) => void;
        onError?: (err: unknown) => void;
        onFinally?: () => void;
      },
    ): Promise<void> {
      try {
        const result = await task();
        if (activeKey !== requestKey) return;
        handlers.onSuccess?.(result);
      } catch (err) {
        if (activeKey !== requestKey) return;
        handlers.onError?.(err);
      } finally {
        if (activeKey === requestKey) {
          handlers.onFinally?.();
        }
      }
    },
  };
}

export function createAuthController(
  getAuth: () => AuthClientLike,
  options: AuthControllerOptions = {},
) {
  let verificationFlowDepth = 0;

  const isVerificationFlowActive = (): boolean => verificationFlowDepth > 0;

  const sendVerificationWithFallback = async (user: AuthUserLike): Promise<void> => {
    const actionCodeSettings = options.getVerificationActionCodeSettings?.();
    if (!actionCodeSettings) {
      await user.sendEmailVerification();
      return;
    }

    try {
      await user.sendEmailVerification(actionCodeSettings);
    } catch (err: any) {
      if (CONTINUE_URI_FALLBACK_CODES.has(err?.code)) {
        await user.sendEmailVerification();
        return;
      }
      throw err;
    }
  };

  const sendVerificationEmail = async (): Promise<void> => {
    const auth = getAuth();
    const user = auth.currentUser;
    if (!user) {
      throw new Error('No user logged in to send verification email.');
    }
    await sendVerificationWithFallback(user);
  };

  const signUpWithEmail = async (name: string, email: string, pass: string): Promise<AuthUserLike | null> => {
    const auth = getAuth();
    verificationFlowDepth++;
    let accountCreated = false;

    try {
      const res = await auth.createUserWithEmailAndPassword(email.trim(), pass);
      const user = res.user;
      if (user) {
        accountCreated = true;
        await user.updateProfile({
          displayName: name.trim(),
        });
        await sendVerificationWithFallback(user);
      }
      return user;
    } catch (err: any) {
      if (accountCreated && err && typeof err === 'object') {
        (err as { accountCreated?: boolean }).accountCreated = true;
      }
      throw err;
    } finally {
      verificationFlowDepth = Math.max(0, verificationFlowDepth - 1);
      if (accountCreated) {
        await auth.signOut().catch(() => {});
      }
    }
  };

  const signInWithEmail = async (email: string, pass: string): Promise<AuthUserLike | null> => {
    const auth = getAuth();
    verificationFlowDepth++;
    try {
      const res = await auth.signInWithEmailAndPassword(email.trim(), pass);
      const user = res.user;
      if (user && !user.emailVerified) {
        await auth.signOut().catch(() => {});
      }
      return user;
    } finally {
      verificationFlowDepth = Math.max(0, verificationFlowDepth - 1);
    }
  };

  const resendVerificationEmail = async (
    email: string,
    pass: string
  ): Promise<{ alreadyVerified: boolean }> => {
    const auth = getAuth();
    verificationFlowDepth++;
    let shouldSignOut = false;

    try {
      const res = await auth.signInWithEmailAndPassword(email.trim(), pass);
      const user = res.user;
      if (!user) {
        throw new Error('Could not sign in to resend verification email.');
      }
      if (user.emailVerified) {
        if (typeof user.getIdToken === 'function') {
          await user.getIdToken(true);
        }
        return { alreadyVerified: true };
      }
      shouldSignOut = true;
      await sendVerificationWithFallback(user);
      return { alreadyVerified: false };
    } catch (err) {
      if (auth.currentUser && !auth.currentUser.emailVerified) {
        shouldSignOut = true;
      }
      throw err;
    } finally {
      verificationFlowDepth = Math.max(0, verificationFlowDepth - 1);
      if (shouldSignOut) {
        await auth.signOut().catch(() => {});
      }
    }
  };

  const inspectAuthAction = async (mode: string, oobCode: string): Promise<InspectedAction> => {
    const auth = getAuth();
    if (mode === 'verifyEmail' || mode === 'recoverEmail' || mode === 'verifyAndChangeEmail') {
      const info = await auth.checkActionCode(oobCode);
      return {
        kind: 'verify',
        mode,
        email: info.data.email || '',
      };
    }
    if (mode === 'resetPassword') {
      const email = await auth.verifyPasswordResetCode(oobCode);
      return {
        kind: 'reset',
        mode,
        email,
      };
    }
    const err = new Error(`Unknown action mode: ${mode}`);
    (err as { code?: string }).code = 'auth/unsupported-action-mode';
    throw err;
  };

  const applyVerifiedEmailAction = async (oobCode: string): Promise<void> => {
    const auth = getAuth();
    await auth.applyActionCode(oobCode);
    if (auth.currentUser) {
      await auth.currentUser.reload?.().catch(() => {});
      await auth.currentUser.getIdToken?.(true).catch(() => {});
    }
  };

  const signOutUser = async (): Promise<void> => {
    const auth = getAuth();
    await auth.signOut();
  };

  return {
    isVerificationFlowActive,
    sendVerificationEmail,
    signUpWithEmail,
    signInWithEmail,
    resendVerificationEmail,
    inspectAuthAction,
    applyVerifiedEmailAction,
    signOutUser,
  };
}
