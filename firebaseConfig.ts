export const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: typeof window !== 'undefined' && window.location.hostname === 'localhost'
    ? "forward-alchemy-418702.firebaseapp.com"
    : "edusimulate.vercel.app",
  projectId: "forward-alchemy-418702",
  storageBucket: "forward-alchemy-418702.firebasestorage.app",
  messagingSenderId: "707903006357",
  appId: "1:707903006357:web:98e929ecb8d26f52261d9c"
};
