
import firebase from 'firebase/compat/app';
import 'firebase/compat/auth';
import 'firebase/compat/firestore';
import { firebaseConfig } from '../firebaseConfig';

const rawApiKey = typeof firebaseConfig.apiKey === 'string' ? firebaseConfig.apiKey.trim() : '';
export const isFirebaseConfigured = Boolean(rawApiKey && !rawApiKey.startsWith('your-'));

const createUnavailableError = () =>
  Object.assign(
    new Error('Firebase is not configured locally. Copy .env.example to .env and set VITE_FIREBASE_API_KEY.'),
    { code: 'unavailable' }
  );

const createAuthStub = (): firebase.auth.Auth => {
  const stub = {
    currentUser: null,
    onAuthStateChanged: (callback: (user: firebase.User | null) => void) => {
      queueMicrotask(() => callback(null));
      return () => {};
    },
    signInWithPopup: async () => {
      throw createUnavailableError();
    },
    signInWithRedirect: async () => {
      throw createUnavailableError();
    },
    getRedirectResult: async () => ({ user: null, credential: null }),
    checkActionCode: async () => {
      throw createUnavailableError();
    },
    applyActionCode: async () => {
      throw createUnavailableError();
    },
    verifyPasswordResetCode: async () => {
      throw createUnavailableError();
    },
    confirmPasswordReset: async () => {
      throw createUnavailableError();
    },
    signInWithEmailAndPassword: async () => {
      throw createUnavailableError();
    },
    createUserWithEmailAndPassword: async () => {
      throw createUnavailableError();
    },
    signOut: async () => {},
  };
  return stub as unknown as firebase.auth.Auth;
};

const createFirestoreStub = (authStub: firebase.auth.Auth): firebase.firestore.Firestore => {
  const makeQuery = (): any => ({
    where: () => makeQuery(),
    orderBy: () => makeQuery(),
    limit: () => makeQuery(),
    startAfter: () => makeQuery(),
    get: async () => {
      throw createUnavailableError();
    },
    onSnapshot: () => () => {},
    doc: () => makeDoc(),
    add: async () => {
      throw createUnavailableError();
    },
  });

  const makeDoc = (): any => ({
    id: '',
    collection: () => makeQuery(),
    get: async () => {
      throw createUnavailableError();
    },
    set: async () => {
      throw createUnavailableError();
    },
    update: async () => {
      throw createUnavailableError();
    },
    delete: async () => {
      throw createUnavailableError();
    },
    onSnapshot: () => () => {},
  });

  const stub = {
    app: { auth: () => authStub },
    collection: () => makeQuery(),
    doc: () => makeDoc(),
    batch: () => ({
      set: () => {},
      update: () => {},
      delete: () => {},
      commit: async () => {},
    }),
    runTransaction: async () => {
      throw createUnavailableError();
    },
  };
  return stub as unknown as firebase.firestore.Firestore;
};

let auth: firebase.auth.Auth;
let db: firebase.firestore.Firestore;

if (isFirebaseConfigured) {
  if (!firebase.apps.length) {
    firebase.initializeApp(firebaseConfig);
  }
  auth = firebase.auth();
  db = firebase.firestore();
} else {
  console.warn(
    '[firebase] VITE_FIREBASE_API_KEY is not configured. Running in offline/fallback preview mode without Firebase Auth or Firestore.'
  );
  auth = createAuthStub();
  db = createFirestoreStub(auth);
}

export { auth, db };
