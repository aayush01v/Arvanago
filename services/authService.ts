import firebase from 'firebase/compat/app';
import 'firebase/compat/auth';
import { auth } from './firebase.ts';
import { firebaseConfig } from '../firebaseConfig.ts';
import { createAuthController, type AuthClientLike } from './authFlow.ts';
export { auth };

const googleProvider = new firebase.auth.GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

export const getVerificationContinueUrl = (): string => {
  if (typeof window !== 'undefined' && window.location?.origin) {
    const { hostname, origin } = window.location;
    if (
      hostname === 'localhost' ||
      hostname === '127.0.0.1' ||
      hostname === firebaseConfig.authDomain
    ) {
      return `${origin}/login`;
    }
  }
  return `https://${firebaseConfig.authDomain}/login`;
};

const authController = createAuthController(() => auth as unknown as AuthClientLike, {
  getVerificationActionCodeSettings: () => ({
    url: getVerificationContinueUrl(),
    handleCodeInApp: false,
  }),
});

export const isVerificationFlowActive = authController.isVerificationFlowActive;

export const signInWithGoogle = async () => {
  try {
    // Use first-party redirect when authDomain matches the current host (avoids
    // COOP window.closed races and Firebase's "Pending promise was never set" assertion).
    // Keep popup on cross-origin hosts (e.g. localhost) where third-party storage is partitioned.
    const isSameOriginAuth =
      typeof window !== 'undefined' && window.location.hostname === firebaseConfig.authDomain;

    if (isSameOriginAuth) {
      await auth.signInWithRedirect(googleProvider);
      return;
    }

    await auth.signInWithPopup(googleProvider);
  } catch (error: any) {
    if (error?.code === 'auth/popup-closed-by-user' || error?.code === 'auth/cancelled-popup-request') {
      throw error;
    }
    console.error("Authentication error:", error?.code || error?.message || error);
    throw error;
  }
};

export const sendVerificationEmail = async () => {
  try {
    await authController.sendVerificationEmail();
  } catch (error) {
    console.error("Verification email error:", error);
    throw error;
  }
};

export const signUpWithEmail = async (name: string, email: string, pass: string) => {
  try {
    return await authController.signUpWithEmail(name, email, pass);
  } catch (err: any) {
    console.error("Sign up error:", err?.code || err?.message || err);
    throw err;
  }
};

export const signInWithEmail = async (email: string, pass: string) => {
  try {
    return await authController.signInWithEmail(email, pass);
  } catch (err: any) {
    console.error("Sign in error:", err?.code || err?.message || err);
    throw err;
  }
};

export const resendVerificationEmail = async (email: string, pass: string) => {
  try {
    return await authController.resendVerificationEmail(email, pass);
  } catch (err: any) {
    console.error("Resend verification error:", err?.code || err?.message || err);
    throw err;
  }
};

export const inspectAuthAction = authController.inspectAuthAction;
export const applyVerifiedEmailAction = authController.applyVerifiedEmailAction;

export const signOutUser = async () => {
  try {
    await authController.signOutUser();
  } catch (error) {
    console.error("Sign out error:", error);
  }
};