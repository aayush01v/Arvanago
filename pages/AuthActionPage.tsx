import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { auth, isFirebaseConfigured } from '@/services/firebase';
import { LOGO_URL } from '@/constants';
import { AlertCircle, CheckCircle2, KeyRound, Loader2, MailCheck } from 'lucide-react';

type ActionStatus = 'loading' | 'ready_verify' | 'ready_reset' | 'success' | 'error';

const AuthActionPage: React.FC = () => {
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();

    const mode = searchParams.get('mode');
    const oobCode = searchParams.get('oobCode');

    const [status, setStatus] = useState<ActionStatus>('loading');
    const [email, setEmail] = useState<string>('');
    const [newPassword, setNewPassword] = useState<string>('');
    const [confirmPassword, setConfirmPassword] = useState<string>('');
    const [submitting, setSubmitting] = useState(false);
    const [title, setTitle] = useState('Checking link...');
    const [message, setMessage] = useState('Please wait while we validate your request.');
    const [errorCode, setErrorCode] = useState<string | null>(null);

    useEffect(() => {
        if (!isFirebaseConfigured) {
            setStatus('error');
            setTitle('Firebase not configured');
            setMessage('Missing VITE_FIREBASE_API_KEY in this environment.');
            return;
        }

        if (!mode || !oobCode) {
            setStatus('error');
            setTitle('Invalid action link');
            setMessage('This link is missing required verification parameters.');
            return;
        }

        let cancelled = false;

        const inspectAction = async () => {
            try {
                if (mode === 'verifyEmail' || mode === 'recoverEmail') {
                    // Validate code first without consuming it (protects against email link scanners)
                    const info = await auth.checkActionCode(oobCode);
                    if (cancelled) return;
                    setEmail(info.data.email || '');
                    setStatus('ready_verify');
                    setTitle(mode === 'verifyEmail' ? 'Confirm your email' : 'Recover your email');
                    setMessage(
                        info.data.email
                            ? `Click below to confirm ${info.data.email} on EduSimulate.`
                            : 'Click below to complete verification for your account.'
                    );
                } else if (mode === 'resetPassword') {
                    const userEmail = await auth.verifyPasswordResetCode(oobCode);
                    if (cancelled) return;
                    setEmail(userEmail);
                    setStatus('ready_reset');
                    setTitle('Reset your password');
                    setMessage(`Enter a new password for ${userEmail}.`);
                } else {
                    setStatus('error');
                    setTitle('Unsupported action');
                    setMessage(`Unknown action mode: ${mode}`);
                }
            } catch (err: any) {
                if (cancelled) return;
                const code = err?.code || 'auth/invalid-action-code';
                setErrorCode(code);
                setStatus('error');
                setTitle('Verification link invalid or expired');
                setMessage(
                    code === 'auth/expired-action-code'
                        ? 'This link has expired. Request a new verification email from the Sign In page.'
                        : code === 'auth/invalid-action-code'
                        ? 'This link was already used or superseded by a newer email. Request a new verification email if your account is still unverified.'
                        : err?.message || 'Unable to verify this link.'
                );
            }
        };

        void inspectAction();

        return () => {
            cancelled = true;
        };
    }, [mode, oobCode]);

    const handleConfirmVerify = async () => {
        if (!oobCode || submitting) return;
        setSubmitting(true);
        try {
            await auth.applyActionCode(oobCode);
            setStatus('success');
            setTitle('Email verified');
            setMessage(
                email
                    ? `${email} has been verified. You can now sign in.`
                    : 'Your email has been verified. You can now sign in.'
            );
        } catch (err: any) {
            setErrorCode(err?.code || null);
            setStatus('error');
            setTitle('Could not verify email');
            setMessage(err?.message || 'Failed to apply verification code.');
        } finally {
            setSubmitting(false);
        }
    };

    const handleResetPassword = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!oobCode || submitting) return;
        if (newPassword.length < 8) {
            setMessage('Password must be at least 8 characters long.');
            return;
        }
        if (newPassword !== confirmPassword) {
            setMessage('Passwords do not match.');
            return;
        }

        setSubmitting(true);
        try {
            await auth.confirmPasswordReset(oobCode, newPassword);
            setStatus('success');
            setTitle('Password updated');
            setMessage('Your password has been reset. You can now sign in with your new password.');
        } catch (err: any) {
            setErrorCode(err?.code || null);
            setStatus('error');
            setTitle('Could not reset password');
            setMessage(err?.message || 'Failed to reset password.');
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="min-h-screen bg-[#050505] text-white flex items-center justify-center p-4 relative overflow-hidden">
            <div className="fixed inset-0 pointer-events-none">
                <div className="absolute top-[-10%] left-[20%] w-[50vw] h-[50vw] bg-brand-primary/10 rounded-full blur-[120px] opacity-50" />
                <div className="absolute bottom-[-10%] right-[10%] w-[40vw] h-[40vw] bg-purple-600/10 rounded-full blur-[120px] opacity-50" />
                <div className="absolute inset-0 bg-noise-overlay opacity-[0.04] mix-blend-overlay" />
            </div>

            <div className="relative z-10 w-full max-w-md bg-[#111] border border-white/10 rounded-3xl p-8 shadow-2xl text-center space-y-6">
                <div className="flex items-center justify-center gap-3">
                    <img src={LOGO_URL} alt="EduSimulate" className="h-9 w-auto object-contain" />
                    <span className="text-xl font-bold tracking-tight">Edusimulate</span>
                </div>

                <div className="flex justify-center">
                    {status === 'loading' && (
                        <div className="w-14 h-14 rounded-2xl bg-brand-primary/15 border border-brand-primary/30 flex items-center justify-center text-brand-secondary">
                            <Loader2 className="w-7 h-7 animate-spin" />
                        </div>
                    )}
                    {status === 'ready_verify' && (
                        <div className="w-14 h-14 rounded-2xl bg-brand-primary/15 border border-brand-primary/30 flex items-center justify-center text-brand-secondary">
                            <MailCheck className="w-7 h-7" />
                        </div>
                    )}
                    {status === 'ready_reset' && (
                        <div className="w-14 h-14 rounded-2xl bg-purple-500/15 border border-purple-500/30 flex items-center justify-center text-purple-300">
                            <KeyRound className="w-7 h-7" />
                        </div>
                    )}
                    {status === 'success' && (
                        <div className="w-14 h-14 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
                            <CheckCircle2 className="w-7 h-7" />
                        </div>
                    )}
                    {status === 'error' && (
                        <div className="w-14 h-14 rounded-2xl bg-rose-500/15 border border-rose-500/30 flex items-center justify-center text-rose-400">
                            <AlertCircle className="w-7 h-7" />
                        </div>
                    )}
                </div>

                <div className="space-y-2">
                    <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
                    <p className="text-sm text-slate-400 leading-relaxed">{message}</p>
                    {errorCode && (
                        <p className="text-xs font-mono text-rose-300/80 pt-1">Code: {errorCode}</p>
                    )}
                </div>

                {status === 'ready_verify' && (
                    <button
                        type="button"
                        onClick={handleConfirmVerify}
                        disabled={submitting}
                        className="w-full py-3.5 rounded-xl bg-white text-black font-bold text-sm hover:bg-slate-200 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
                    >
                        {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                        {submitting ? 'Verifying...' : 'Verify Email'}
                    </button>
                )}

                {status === 'ready_reset' && (
                    <form onSubmit={handleResetPassword} className="space-y-3 text-left">
                        <input
                            type="password"
                            placeholder="New password (min 8 characters)"
                            value={newPassword}
                            onChange={(e) => setNewPassword(e.target.value)}
                            className="w-full bg-[#0A0A0A] border border-white/10 rounded-xl py-3 px-4 text-sm text-white placeholder-white/30 focus:outline-none focus:border-brand-primary"
                            required
                        />
                        <input
                            type="password"
                            placeholder="Confirm new password"
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            className="w-full bg-[#0A0A0A] border border-white/10 rounded-xl py-3 px-4 text-sm text-white placeholder-white/30 focus:outline-none focus:border-brand-primary"
                            required
                        />
                        <button
                            type="submit"
                            disabled={submitting}
                            className="w-full py-3.5 rounded-xl bg-white text-black font-bold text-sm hover:bg-slate-200 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
                        >
                            {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                            {submitting ? 'Updating...' : 'Update Password'}
                        </button>
                    </form>
                )}

                {(status === 'success' || status === 'error') && (
                    <button
                        type="button"
                        onClick={() => navigate('/login', { replace: true })}
                        className="w-full py-3.5 rounded-xl bg-white text-black font-bold text-sm hover:bg-slate-200 transition-colors"
                    >
                        Go to Sign In
                    </button>
                )}
            </div>
        </div>
    );
};

export default AuthActionPage;
