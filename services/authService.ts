import firebase from 'firebase/compat/app';
import 'firebase/compat/auth';
import { auth } from './firebase.ts';
import { firebaseConfig } from '../firebaseConfig.ts';
export { auth };

const googleProvider = new firebase.auth.GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

let verificationFlowDepth = 0;

export const isVerificationFlowActive = (): boolean => verificationFlowDepth > 0;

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
    const user = auth.currentUser;
    if (user) {
      await user.sendEmailVerification();
    } else {
      throw new Error("No user logged in to send verification email.");
    }
  } catch (error) {
    console.error("Verification email error:", error);
    throw error;
  }
};

export const signUpWithEmail = async (name: string, email: string, pass: string) => {
  verificationFlowDepth++;
  try {
    const res = await auth.createUserWithEmailAndPassword(email.trim(), pass);
    const user = res.user;
    if (user) {
      await user.updateProfile({
        displayName: name.trim(),
      });
      await user.sendEmailVerification();
    }
    return user;
  } catch (err: any) {
    console.error("Sign up error:", err?.code || err?.message || err);
    throw err;
  } finally {
    verificationFlowDepth = Math.max(0, verificationFlowDepth - 1);
    await auth.signOut().catch(() => {});
  }
};

export const signInWithEmail = async (email: string, pass: string) => {
  try {
    const res = await auth.signInWithEmailAndPassword(email.trim(), pass);
    return res.user;
  } catch (err: any) {
    console.error("Sign in error:", err?.code || err?.message || err);
    throw err;
  }
};

export const resendVerificationEmail = async (email: string, pass: string) => {
  verificationFlowDepth++;
  try {
    const res = await auth.signInWithEmailAndPassword(email.trim(), pass);
    const user = res.user;
    if (!user) {
      throw new Error("Could not sign in to resend verification email.");
    }
    if (user.emailVerified) {
      return { alreadyVerified: true };
    }
    await user.sendEmailVerification();
    return { alreadyVerified: false };
  } catch (err: any) {
    console.error("Resend verification error:", err?.code || err?.message || err);
    throw err;
  } finally {
    verificationFlowDepth = Math.max(0, verificationFlowDepth - 1);
    await auth.signOut().catch(() => {});
  }
};

export const signOutUser = async () => {
  try {
    await auth.signOut();
  } catch (error) {
    console.error("Sign out error:", error);
  }
};