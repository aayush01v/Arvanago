import firebase from 'firebase/compat/app';
import 'firebase/compat/auth';
import { auth } from './firebase.ts';
import { firebaseConfig } from '../firebaseConfig.ts';
export { auth };

const googleProvider = new firebase.auth.GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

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
    console.error("Verification email error");
    throw error;
  }
};

export const signUpWithEmail = async (name: string, email: string, pass: string) => {
  try {
    // FIX: Use compat syntax for createUserWithEmailAndPassword.
    const res = await auth.createUserWithEmailAndPassword(email, pass);
    const user = res.user;
    if (user) {
      await user.updateProfile({
        displayName: name
      });
      // Send verification email immediately to avoid race conditions with App.tsx auto-logout
      await user.sendEmailVerification();
    }
    return user;
  } catch (err) {
    console.error("Sign up error");
    throw err;
  }
}

export const signInWithEmail = async (email: string, pass: string) => {
  try {
    // FIX: Use compat syntax for signInWithEmailAndPassword.
    await auth.signInWithEmailAndPassword(email, pass);
  } catch (err) {
    console.error("Sign in error");
    throw err;
  }
}


export const signOutUser = async () => {
  try {
    // FIX: Use compat syntax for signOut.
    await auth.signOut();
  } catch (error) {
    console.error("Sign out error");
  }
};