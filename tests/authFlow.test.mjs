import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  createLoginNoticeFromError,
  formatAuthError,
  getActionSuccessCopy,
  getActionVerifyUiCopy,
  getPasswordStrength,
  sanitizeContinuePath,
  validatePasswordComplexity,
} from '../utils/authValidation.ts';
import { createActionRequestGuard, createAuthController } from '../services/authFlow.ts';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

function createMockAuth({
  initialEmailVerified = false,
  signInError = null,
  signUpError = null,
  sendVerificationErrors = [],
  sendVerificationError = null,
  actionCodeInfo = { data: { email: 'learner@example.com' } },
  resetEmail = 'learner@example.com',
} = {}) {
  const events = [];
  const listeners = [];
  let userVerified = initialEmailVerified;
  const verificationErrorsQueue = sendVerificationError
    ? [sendVerificationError]
    : [...sendVerificationErrors];

  const makeUser = (email) => ({
    uid: 'uid-test-123',
    email,
    get emailVerified() {
      return userVerified;
    },
    async updateProfile(profile) {
      events.push(['updateProfile', profile]);
    },
    async sendEmailVerification(actionCodeSettings) {
      events.push(['sendEmailVerification', actionCodeSettings ?? null]);
      const nextErr = verificationErrorsQueue.shift();
      if (nextErr) throw nextErr;
    },
    async reload() {
      events.push(['reload']);
      userVerified = true;
    },
    async getIdToken(forceRefresh) {
      events.push(['getIdToken', forceRefresh]);
      return 'fresh-token';
    },
  });

  const auth = {
    currentUser: null,
    onAuthStateChanged(cb) {
      listeners.push(cb);
      return () => {};
    },
    async signInWithPopup() {
      return {};
    },
    async signInWithRedirect() {
      return {};
    },
    async createUserWithEmailAndPassword(email) {
      events.push(['createUserWithEmailAndPassword', email]);
      if (signUpError) throw signUpError;
      const user = makeUser(email);
      auth.currentUser = user;
      for (const cb of listeners) await cb(user);
      return { user };
    },
    async signInWithEmailAndPassword(email) {
      events.push(['signInWithEmailAndPassword', email]);
      if (signInError) throw signInError;
      const user = makeUser(email);
      auth.currentUser = user;
      for (const cb of listeners) await cb(user);
      return { user };
    },
    async signOut() {
      events.push(['signOut']);
      auth.currentUser = null;
      for (const cb of listeners) await cb(null);
    },
    async checkActionCode(code) {
      events.push(['checkActionCode', code]);
      return actionCodeInfo;
    },
    async applyActionCode(code) {
      events.push(['applyActionCode', code]);
    },
    async verifyPasswordResetCode(code) {
      events.push(['verifyPasswordResetCode', code]);
      return resetEmail;
    },
    async confirmPasswordReset(code, newPassword) {
      events.push(['confirmPasswordReset', code, newPassword.length]);
    },
  };

  return { auth, events, setVerified: (v) => { userVerified = v; } };
}

test('validatePasswordComplexity and getPasswordStrength enforce policy', () => {
  assert.equal(getPasswordStrength(''), 0);
  assert.equal(getPasswordStrength('abc'), 1);
  assert.equal(getPasswordStrength('Abcdefg1'), 2);
  assert.equal(getPasswordStrength('Abcdefg1!'), 3);

  assert.match(validatePasswordComplexity('Short1!'), /at least 8 characters/);
  assert.match(validatePasswordComplexity('lowercase1!'), /uppercase/);
  assert.match(validatePasswordComplexity('NoNumber!!'), /number/);
  assert.match(validatePasswordComplexity('NoSymbol123'), /special character/);
  assert.equal(validatePasswordComplexity('StrongPass1!'), null);
});

test('formatAuthError provides contextual messages and handles partial signup', () => {
  assert.equal(
    formatAuthError({ code: 'auth/invalid-credential' }, 'signin'),
    'Invalid email or password.'
  );
  assert.match(
    formatAuthError({ code: 'auth/invalid-credential' }, 'resend'),
    /same credentials/
  );
  assert.match(
    formatAuthError({ code: 'auth/too-many-requests' }, 'resend'),
    /inbox or spam/
  );
  assert.match(
    formatAuthError({ code: 'auth/too-many-requests', accountCreated: true }, 'signup'),
    /Account created, but/
  );
  assert.equal(
    formatAuthError({ message: 'Firebase: Custom failure' }, 'signin'),
    'Custom failure'
  );
});

test('createLoginNoticeFromError renders partial signup as error with resend enabled', () => {
  const partialSignup = createLoginNoticeFromError(
    { code: 'auth/too-many-requests', accountCreated: true },
    'signup',
  );
  assert.equal(partialSignup.tone, 'error');
  assert.equal(partialSignup.allowResend, true);
  assert.match(partialSignup.text, /Account created, but/);

  const unverifiedSignin = createLoginNoticeFromError(
    new Error('Email not verified. Please check your inbox.'),
    'signin',
  );
  assert.equal(unverifiedSignin.tone, 'error');
  assert.equal(unverifiedSignin.allowResend, true);

  const badCreds = createLoginNoticeFromError({ code: 'auth/invalid-credential' }, 'signin');
  assert.equal(badCreds.tone, 'error');
  assert.equal(badCreds.allowResend, false);
});

test('getActionVerifyUiCopy and getActionSuccessCopy return mode-specific copy for verifyEmail, recoverEmail, and verifyAndChangeEmail', () => {
  const verifyUi = getActionVerifyUiCopy('verifyEmail');
  assert.equal(verifyUi.buttonLabel, 'Verify Email');
  assert.equal(verifyUi.errorTitle, 'Could not verify email');

  const recoverUi = getActionVerifyUiCopy('recoverEmail');
  assert.equal(recoverUi.buttonLabel, 'Recover Email');
  assert.equal(recoverUi.submittingLabel, 'Recovering...');
  assert.equal(recoverUi.errorTitle, 'Could not recover email');

  const changeUi = getActionVerifyUiCopy('verifyAndChangeEmail');
  assert.equal(changeUi.buttonLabel, 'Confirm New Email');
  assert.equal(changeUi.submittingLabel, 'Confirming...');
  assert.equal(changeUi.errorTitle, 'Could not update email');

  const verifyCopy = getActionSuccessCopy('verifyEmail', 'a@example.com');
  assert.equal(verifyCopy.title, 'Email verified');
  assert.match(verifyCopy.message, /a@example\.com has been verified/);

  const recoverCopy = getActionSuccessCopy('recoverEmail', 'old@example.com');
  assert.equal(recoverCopy.title, 'Email recovered');
  assert.match(recoverCopy.message, /restored to your account/);

  const changeCopy = getActionSuccessCopy('verifyAndChangeEmail', 'new@example.com');
  assert.equal(changeCopy.title, 'Email updated');
  assert.match(changeCopy.message, /updated to new@example\.com/);
});

test('sanitizeContinuePath blocks open redirects, non-http protocols, and case/trailing-slash action loops', () => {
  const origin = 'https://edusimulate.vercel.app';
  assert.equal(sanitizeContinuePath(null, origin), '/login');
  assert.equal(sanitizeContinuePath('https://evil.example/phish', origin), '/login');
  assert.equal(sanitizeContinuePath('//evil.example', origin), '/login');
  assert.equal(sanitizeContinuePath('javascript:alert(1)', origin), '/login');
  assert.equal(sanitizeContinuePath('https://edusimulate.vercel.app/auth/action?mode=verifyEmail', origin), '/login');
  assert.equal(sanitizeContinuePath('https://edusimulate.vercel.app/auth/action/?mode=verifyEmail', origin), '/login');
  assert.equal(sanitizeContinuePath('/Auth/Action?mode=verifyEmail', origin), '/login');
  assert.equal(sanitizeContinuePath('/AUTH/ACTION/?mode=verifyEmail', origin), '/login');
  assert.equal(sanitizeContinuePath('https://edusimulate.vercel.app/__/auth/action?mode=verifyEmail', origin), '/login');
  assert.equal(sanitizeContinuePath('https://edusimulate.vercel.app/__/auth/action/?mode=verifyEmail', origin), '/login');
  assert.equal(sanitizeContinuePath('/__/Auth/Action/?mode=verifyEmail', origin), '/login');
  assert.equal(sanitizeContinuePath('https://edusimulate.vercel.app/dashboard?welcome=1', origin), '/dashboard?welcome=1');
  assert.equal(sanitizeContinuePath('/explore', origin), '/explore');
});

test('signInWithEmail signs out unverified account once without losing returned user', async () => {
  const { auth, events } = createMockAuth({ initialEmailVerified: false });
  const controller = createAuthController(() => auth);

  // Simulate App.tsx onAuthStateChanged listener guarding against duplicate signOut
  let appListenerSignedOut = 0;
  auth.onAuthStateChanged(async (u) => {
    if (u && !u.emailVerified && !controller.isVerificationFlowActive()) {
      appListenerSignedOut++;
      await auth.signOut();
    }
  });

  const user = await controller.signInWithEmail('  test@example.com  ', 'StrongPass1!');
  assert.ok(user);
  assert.equal(user.email, 'test@example.com');
  assert.equal(user.emailVerified, false);
  assert.equal(auth.currentUser, null);
  assert.equal(appListenerSignedOut, 0);
  assert.equal(controller.isVerificationFlowActive(), false);
  assert.deepEqual(events, [
    ['signInWithEmailAndPassword', 'test@example.com'],
    ['signOut'],
  ]);
});

test('signInWithEmail keeps verified user signed in', async () => {
  const { auth, events } = createMockAuth({ initialEmailVerified: true });
  const controller = createAuthController(() => auth);

  const user = await controller.signInWithEmail('verified@example.com', 'StrongPass1!');
  assert.ok(user);
  assert.equal(user.emailVerified, true);
  assert.ok(auth.currentUser);
  assert.deepEqual(events, [['signInWithEmailAndPassword', 'verified@example.com']]);
});

test('signUpWithEmail suppresses premature signOut and passes ActionCodeSettings', async () => {
  const { auth, events } = createMockAuth({ initialEmailVerified: false });
  const actionCodeSettings = {
    url: 'https://edusimulate.vercel.app/login',
    handleCodeInApp: false,
  };
  const controller = createAuthController(() => auth, {
    getVerificationActionCodeSettings: () => actionCodeSettings,
  });

  let interruptedByAppListener = false;
  auth.onAuthStateChanged(async (u) => {
    if (u && !u.emailVerified && !controller.isVerificationFlowActive()) {
      interruptedByAppListener = true;
      await auth.signOut();
    }
  });

  await controller.signUpWithEmail('  Aayush  ', 'new@example.com', 'StrongPass1!');
  assert.equal(interruptedByAppListener, false);
  assert.equal(auth.currentUser, null);
  assert.equal(controller.isVerificationFlowActive(), false);
  assert.deepEqual(events, [
    ['createUserWithEmailAndPassword', 'new@example.com'],
    ['updateProfile', { displayName: 'Aayush' }],
    ['sendEmailVerification', actionCodeSettings],
    ['signOut'],
  ]);
});

test('verification email falls back only on continue-URI errors and cleans up on resend failure', async () => {
  const unauthorizedErr = Object.assign(new Error('Unauthorized continue URI'), {
    code: 'auth/unauthorized-continue-uri',
  });
  const { auth, events } = createMockAuth({
    initialEmailVerified: false,
    sendVerificationErrors: [unauthorizedErr],
  });
  const actionCodeSettings = {
    url: 'https://preview.example.vercel.app/login',
    handleCodeInApp: false,
  };
  const controller = createAuthController(() => auth, {
    getVerificationActionCodeSettings: () => actionCodeSettings,
  });

  const res = await controller.resendVerificationEmail('u@example.com', 'StrongPass1!');
  assert.deepEqual(res, { alreadyVerified: false });
  assert.equal(auth.currentUser, null);
  assert.deepEqual(events, [
    ['signInWithEmailAndPassword', 'u@example.com'],
    ['sendEmailVerification', actionCodeSettings],
    ['sendEmailVerification', null],
    ['signOut'],
  ]);

  const rateLimitErr = Object.assign(new Error('Too many requests'), {
    code: 'auth/too-many-requests',
  });
  const rateLimited = createMockAuth({
    initialEmailVerified: false,
    sendVerificationErrors: [rateLimitErr],
  });
  const rateLimitedCtrl = createAuthController(() => rateLimited.auth, {
    getVerificationActionCodeSettings: () => actionCodeSettings,
  });
  await assert.rejects(
    () => rateLimitedCtrl.resendVerificationEmail('u@example.com', 'StrongPass1!'),
    (e) => e.code === 'auth/too-many-requests',
  );
  assert.equal(rateLimited.auth.currentUser, null);
  assert.deepEqual(rateLimited.events, [
    ['signInWithEmailAndPassword', 'u@example.com'],
    ['sendEmailVerification', actionCodeSettings],
    ['signOut'],
  ]);
});

test('sendVerificationEmail requires currentUser and uses ActionCodeSettings', async () => {
  const { auth, events } = createMockAuth({ initialEmailVerified: false });
  const actionCodeSettings = { url: 'https://edusimulate.vercel.app/login', handleCodeInApp: false };
  const controller = createAuthController(() => auth, {
    getVerificationActionCodeSettings: () => actionCodeSettings,
  });

  await assert.rejects(() => controller.sendVerificationEmail(), /No user logged in/);

  await auth.signInWithEmailAndPassword('u@example.com');
  events.length = 0;
  await controller.sendVerificationEmail();
  assert.deepEqual(events, [['sendEmailVerification', actionCodeSettings]]);
});

test('signUpWithEmail marks accountCreated if sendEmailVerification fails after creation', async () => {
  const err = Object.assign(new Error('Too many requests'), { code: 'auth/too-many-requests' });
  const { auth } = createMockAuth({ initialEmailVerified: false, sendVerificationError: err });
  const controller = createAuthController(() => auth);

  await assert.rejects(
    () => controller.signUpWithEmail('Aayush', 'new@example.com', 'StrongPass1!'),
    (thrown) => thrown.accountCreated === true && thrown.code === 'auth/too-many-requests'
  );
  assert.equal(auth.currentUser, null);
  assert.equal(controller.isVerificationFlowActive(), false);
});

test('resendVerificationEmail sends email and signs out when unverified, refreshes token and preserves session when already verified', async () => {
  const unverifiedMock = createMockAuth({ initialEmailVerified: false });
  const unverifiedCtrl = createAuthController(() => unverifiedMock.auth);
  const res1 = await unverifiedCtrl.resendVerificationEmail('u@example.com', 'StrongPass1!');
  assert.deepEqual(res1, { alreadyVerified: false });
  assert.equal(unverifiedMock.auth.currentUser, null);
  assert.deepEqual(unverifiedMock.events, [
    ['signInWithEmailAndPassword', 'u@example.com'],
    ['sendEmailVerification', null],
    ['signOut'],
  ]);

  const verifiedMock = createMockAuth({ initialEmailVerified: true });
  const verifiedCtrl = createAuthController(() => verifiedMock.auth);
  const res2 = await verifiedCtrl.resendVerificationEmail('v@example.com', 'StrongPass1!');
  assert.deepEqual(res2, { alreadyVerified: true });
  assert.ok(verifiedMock.auth.currentUser, 'already-verified user should stay signed in');
  assert.deepEqual(verifiedMock.events, [
    ['signInWithEmailAndPassword', 'v@example.com'],
    ['getIdToken', true],
  ]);
});

test('inspectAuthAction and applyVerifiedEmailAction handle codes safely and reload currentUser', async () => {
  const { auth, events } = createMockAuth({ initialEmailVerified: false });
  // Simulate an existing in-memory unverified user in the same tab
  await auth.signInWithEmailAndPassword('learner@example.com');
  events.length = 0;

  const controller = createAuthController(() => auth);

  const inspected = await controller.inspectAuthAction('verifyEmail', 'oob-123');
  assert.deepEqual(inspected, {
    kind: 'verify',
    mode: 'verifyEmail',
    email: 'learner@example.com',
  });
  // checkActionCode should NOT have called applyActionCode yet
  assert.deepEqual(events, [['checkActionCode', 'oob-123']]);

  await controller.applyVerifiedEmailAction('oob-123');
  assert.equal(auth.currentUser.emailVerified, true);
  assert.deepEqual(events, [
    ['checkActionCode', 'oob-123'],
    ['applyActionCode', 'oob-123'],
    ['reload'],
    ['getIdToken', true],
  ]);

  const changeEmailInspected = await controller.inspectAuthAction('verifyAndChangeEmail', 'oob-change');
  assert.deepEqual(changeEmailInspected, {
    kind: 'verify',
    mode: 'verifyAndChangeEmail',
    email: 'learner@example.com',
  });

  const resetInspected = await controller.inspectAuthAction('resetPassword', 'oob-reset');
  assert.deepEqual(resetInspected, {
    kind: 'reset',
    mode: 'resetPassword',
    email: 'learner@example.com',
  });

  await assert.rejects(
    () => controller.inspectAuthAction('unknownMode', 'oob-x'),
    (e) => e.code === 'auth/unsupported-action-mode'
  );

  // Also succeeds when signed out (currentUser === null)
  await auth.signOut();
  events.length = 0;
  await controller.applyVerifiedEmailAction('oob-signedout');
  assert.deepEqual(events, [['applyActionCode', 'oob-signedout']]);

  // Swallows reload/getIdToken failures after applyActionCode succeeds
  await auth.signInWithEmailAndPassword('learner@example.com');
  auth.currentUser.reload = async () => { throw new Error('reload failed'); };
  auth.currentUser.getIdToken = async () => { throw new Error('token failed'); };
  events.length = 0;
  await controller.applyVerifiedEmailAction('oob-reload-err');
  assert.deepEqual(events, [['applyActionCode', 'oob-reload-err']]);
});

test('behavioral: createActionRequestGuard ignores stale in-flight responses after link change', async () => {
  const guard = createActionRequestGuard('verifyEmail:oob-A');
  const uiState = { status: 'ready_verify', submitting: true, title: 'Confirm your email', errorCode: null };

  let resolveA;
  const promiseA = new Promise((res) => { resolveA = res; });

  const runA = guard.runGuarded('verifyEmail:oob-A', () => promiseA, {
    onSuccess: () => {
      uiState.status = 'success';
      uiState.title = 'Email verified';
    },
    onError: () => {
      uiState.status = 'error';
      uiState.errorCode = 'auth/invalid-action-code';
    },
    onFinally: () => {
      uiState.submitting = false;
    },
  });

  // User navigates to link B before link A settles
  guard.setActiveKey('resetPassword:oob-B');
  uiState.status = 'ready_reset';
  uiState.submitting = false;
  uiState.title = 'Reset your password';
  uiState.errorCode = null;

  resolveA();
  await runA;

  assert.equal(uiState.status, 'ready_reset');
  assert.equal(uiState.submitting, false);
  assert.equal(uiState.title, 'Reset your password');
  assert.equal(uiState.errorCode, null);

  // Also test stale rejection does not overwrite link B
  guard.setActiveKey('verifyEmail:oob-C');
  let rejectC;
  const promiseC = new Promise((_, rej) => { rejectC = rej; });
  uiState.submitting = true;
  const runC = guard.runGuarded('verifyEmail:oob-C', () => promiseC, {
    onError: () => {
      uiState.status = 'error';
      uiState.errorCode = 'auth/expired-action-code';
    },
    onFinally: () => {
      uiState.submitting = false;
    },
  });

  guard.setActiveKey('verifyEmail:oob-D');
  uiState.status = 'loading';
  uiState.submitting = false;
  uiState.errorCode = null;

  rejectC(new Error('expired'));
  await runC;

  assert.equal(uiState.status, 'loading');
  assert.equal(uiState.submitting, false);
  assert.equal(uiState.errorCode, null);
});

test('static/config: vercel.json proxies /__/auth/action via /__/auth/(.*) while routing /auth/action to SPA', () => {
  const vercelConfig = JSON.parse(fs.readFileSync(path.join(repoRoot, 'vercel.json'), 'utf8'));
  const rewrites = vercelConfig.rewrites || [];
  const exactActionIdx = rewrites.findIndex((r) => r.source === '/__/auth/action' || r.source === '/__/auth/action/');
  const authProxyIdx = rewrites.findIndex((r) => r.source === '/__/auth/(.*)');
  const firebaseProxyIdx = rewrites.findIndex((r) => r.source === '/__/firebase/(.*)');
  const spaIdx = rewrites.findIndex((r) => r.source === '/((?!api/).*)');

  assert.equal(exactActionIdx, -1, 'expected no exact /__/auth/action override so Firebase wildcard proxy handles all modes');
  assert.ok(authProxyIdx !== -1 && authProxyIdx < spaIdx, 'expected /__/auth/(.*) proxy before SPA catch-all');
  assert.equal(
    rewrites[authProxyIdx].destination,
    'https://forward-alchemy-418702.firebaseapp.com/__/auth/$1',
  );
  assert.ok(firebaseProxyIdx !== -1 && firebaseProxyIdx < spaIdx, 'expected /__/firebase/(.*) rewrite before SPA catch-all');
  assert.equal(
    rewrites[firebaseProxyIdx].destination,
    'https://forward-alchemy-418702.firebaseapp.com/__/firebase/$1',
  );
  assert.equal(rewrites[spaIdx].destination, '/index.html');

  const appSource = fs.readFileSync(path.join(repoRoot, 'App.tsx'), 'utf8');
  assert.match(appSource, /path="\/auth\/action"[^>]*AuthActionPage/);
  assert.match(appSource, /path="\/__\/auth\/action"[^>]*AuthActionPage/);
  assert.match(appSource, /preserveAuthErrorRef/);

  const actionPageSource = fs.readFileSync(path.join(repoRoot, 'pages/AuthActionPage.tsx'), 'utf8');
  assert.match(actionPageSource, /setStatus\('loading'\)[\s\S]*setNewPassword\(''\)[\s\S]*setConfirmPassword\(''\)[\s\S]*setErrorCode\(null\)[\s\S]*setSubmitting\(false\)/);
  assert.match(actionPageSource, /actionGuardRef\.current\.runGuarded/);
  assert.match(actionPageSource, /getActionVerifyUiCopy\(mode\)/);
  assert.match(actionPageSource, /getActionSuccessCopy\(mode, email\)/);

  const loginSource = fs.readFileSync(path.join(repoRoot, 'components/LoginPage.tsx'), 'utf8');
  assert.match(loginSource, /!signedInUser\.emailVerified/);
  assert.match(loginSource, /createLoginNoticeFromError/);
  assert.match(loginSource, /notice\.tone === 'success'/);
  assert.match(loginSource, /notice\.allowResend/);
  assert.match(loginSource, /onClick=\{handleResendVerification\}[\s\S]*disabled=\{loading\}/);
});
