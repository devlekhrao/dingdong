'use client';

<<<<<<< HEAD
import React, { useState, useRef, useEffect } from 'react';
import {
  RecaptchaVerifier,
  signInWithPhoneNumber,
  updateProfile,
  ConfirmationResult,
  type User as FirebaseUser,
} from 'firebase/auth';
import { auth, isFirebaseConfigured } from '@/lib/firebase';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';
import { ensureSupabaseSession } from '@/lib/authBridge';
import { COUNTRIES } from '@/lib/countries';
import { Profile } from '@/types/dingdong';
import {
=======
import React, { useState, useRef } from 'react';
import {
  RecaptchaVerifier,
  signInWithPhoneNumber,
  ConfirmationResult,
} from 'firebase/auth';
import { auth, isFirebaseConfigured } from '@/lib/firebase';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';
import { COUNTRIES } from '@/lib/countries';
import { Profile } from '@/types/dingdong';
import {
  Phone,
>>>>>>> 61b2972b448ac5a9c065bd4be3a30a90d050db59
  ArrowRight,
  ShieldCheck,
  Loader2,
  AlertCircle,
<<<<<<< HEAD
  RotateCcw,
  Lock,
  ChevronDown,
=======
>>>>>>> 61b2972b448ac5a9c065bd4be3a30a90d050db59
} from 'lucide-react';

interface AuthScreenProps {
  onAuthenticated: (profile: Profile) => void;
<<<<<<< HEAD
  onCancel?: () => void;
}

export default function AuthScreen({
  onAuthenticated,
  onCancel,
}: AuthScreenProps) {
  const [mode, setMode] = useState<'phone' | 'otp' | 'profile'>('phone');
  const [countryCode, setCountryCode] = useState('+91');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [verifiedUser, setVerifiedUser] = useState<FirebaseUser | null>(null);
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0);
=======
}

export default function AuthScreen({ onAuthenticated }: AuthScreenProps) {
  const [mode, setMode] = useState<'phone' | 'otp'>('phone');
  const [countryCode, setCountryCode] = useState('+91');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
>>>>>>> 61b2972b448ac5a9c065bd4be3a30a90d050db59
  const [error, setError] = useState<string | null>(null);
  const [confirmationResult, setConfirmationResult] =
    useState<ConfirmationResult | null>(null);
  const recaptchaRef = useRef<RecaptchaVerifier | null>(null);

  const fullPhone = `${countryCode}${phoneNumber.replace(/\D/g, '')}`;

<<<<<<< HEAD
  useEffect(() => {
    if (resendCooldown <= 0) return;
    const timer = setInterval(() => {
      setResendCooldown((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [resendCooldown]);

  useEffect(() => {
    return () => {
      recaptchaRef.current?.clear();
      recaptchaRef.current = null;
    };
  }, []);

  const resetRecaptcha = () => {
    if (recaptchaRef.current) {
      try {
        recaptchaRef.current.clear();
      } catch {
        // Ignore clear errors if widget already removed
      }
      recaptchaRef.current = null;
    }
    const container = document.getElementById('recaptcha-container');
    if (container) container.innerHTML = '';
  };

  const sendOtpCode = async () => {
=======
  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
>>>>>>> 61b2972b448ac5a9c065bd4be3a30a90d050db59
    setError(null);

    if (!isFirebaseConfigured || !auth) {
      setError(
        'Firebase Phone Auth is not configured. Add NEXT_PUBLIC_FIREBASE_* keys.'
      );
      return;
    }

    if (phoneNumber.replace(/\D/g, '').length < 6) {
      setError('Please enter a valid mobile number.');
      return;
    }

    setLoading(true);
    try {
<<<<<<< HEAD
      resetRecaptcha();
=======
      if (recaptchaRef.current) {
        recaptchaRef.current.clear();
        recaptchaRef.current = null;
      }
>>>>>>> 61b2972b448ac5a9c065bd4be3a30a90d050db59
      recaptchaRef.current = new RecaptchaVerifier(auth, 'recaptcha-container', {
        size: 'invisible',
      });
      const result = await signInWithPhoneNumber(
        auth,
        fullPhone,
        recaptchaRef.current
      );
      setConfirmationResult(result);
      setMode('otp');
<<<<<<< HEAD
      setResendCooldown(30);
=======
>>>>>>> 61b2972b448ac5a9c065bd4be3a30a90d050db59
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : 'Failed to send OTP.';
      setError(message);
<<<<<<< HEAD
      resetRecaptcha();
=======
      recaptchaRef.current?.clear();
      recaptchaRef.current = null;
>>>>>>> 61b2972b448ac5a9c065bd4be3a30a90d050db59
    } finally {
      setLoading(false);
    }
  };

<<<<<<< HEAD
  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    await sendOtpCode();
  };

=======
>>>>>>> 61b2972b448ac5a9c065bd4be3a30a90d050db59
  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!confirmationResult) return;

<<<<<<< HEAD
    const cleanOtp = otp.replace(/\D/g, '');
    if (cleanOtp.length !== 6) {
      setError('Please enter the 6-digit verification code.');
      return;
    }

    setLoading(true);
    try {
      const cred = await confirmationResult.confirm(cleanOtp);
      const user = cred.user;

      if (isSupabaseConfigured) {
        await ensureSupabaseSession(user);

        const { data: existing } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', user.uid)
          .maybeSingle();

        if (existing) {
          const { data: updated, error: updErr } = await supabase
            .from('profiles')
            .update({
              is_online: true,
              last_seen: new Date().toISOString(),
              phone: user.phoneNumber || existing.phone,
            })
            .eq('id', user.uid)
            .select()
            .single();

          if (updErr) throw updErr;
          onAuthenticated(updated as Profile);
          return;
        }
      }

      setVerifiedUser(user);
      setMode('profile');
=======
    setLoading(true);
    try {
      const cred = await confirmationResult.confirm(otp.trim());
      const user = cred.user;
      const name =
        displayName.trim() || user.phoneNumber || 'Dingdong User';

      const profilePayload = {
        id: user.uid,
        display_name: name,
        phone: user.phoneNumber,
        email: null,
        is_online: true,
        last_seen: new Date().toISOString(),
      };

      if (isSupabaseConfigured) {
        const { data, error: dbError } = await supabase
          .from('profiles')
          .upsert(profilePayload, { onConflict: 'id' })
          .select()
          .single();

        if (dbError) throw dbError;
        onAuthenticated(data as Profile);
      } else {
        onAuthenticated({
          ...profilePayload,
          avatar_url: null,
          status_text: 'Hey there! I am using Dingdong.',
          created_at: new Date().toISOString(),
        });
      }
>>>>>>> 61b2972b448ac5a9c065bd4be3a30a90d050db59
    } catch (err: unknown) {
      const message =
        err instanceof Error
          ? err.message
          : typeof err === 'object' && err !== null && 'message' in err
          ? String((err as { message: unknown }).message)
          : 'Invalid OTP code. Please try again.';
      setError(message);
    } finally {
      setLoading(false);
    }
  };

<<<<<<< HEAD
  const handleCompleteProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!verifiedUser) return;
    const enteredName = displayName.trim();
    if (!enteredName) {
      setError('Please enter your name.');
      return;
    }

    setLoading(true);
    try {
      await updateProfile(verifiedUser, { displayName: enteredName }).catch(
        () => {}
      );

      if (isSupabaseConfigured) {
        const { data: inserted, error: insErr } = await supabase
          .from('profiles')
          .upsert(
            {
              id: verifiedUser.uid,
              display_name: enteredName,
              phone: verifiedUser.phoneNumber,
              email: null,
              is_online: true,
              last_seen: new Date().toISOString(),
            },
            { onConflict: 'id' }
          )
          .select()
          .single();

        if (insErr) throw insErr;
        onAuthenticated(inserted as Profile);
      } else {
        onAuthenticated({
          id: verifiedUser.uid,
          display_name: enteredName,
          phone: verifiedUser.phoneNumber,
          email: null,
          avatar_url: null,
          status_text: 'Hey there! I am using Dingdong.',
          is_online: true,
          last_seen: new Date().toISOString(),
          created_at: new Date().toISOString(),
        });
      }
    } catch (err: unknown) {
      const message =
        err instanceof Error
          ? err.message
          : typeof err === 'object' && err !== null && 'message' in err
          ? String((err as { message: unknown }).message)
          : 'Failed to save your profile.';
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen w-full bg-[#09090B] text-zinc-100 flex flex-col items-center justify-center p-5 overflow-hidden">
      <div id="recaptcha-container" className="fixed bottom-4 right-4 z-50" />
      {/* Subtle ambient radial glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-40 left-1/2 -translate-x-1/2 w-[640px] h-[420px] rounded-full bg-white/[0.04] blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage:
            'radial-gradient(rgba(255,255,255,0.05) 1px, transparent 1px)',
          backgroundSize: '24px 24px',
        }}
      />

      <div className="relative z-10 w-full max-w-[400px] space-y-6">
        {/* Brand Header */}
        <div className="flex flex-col items-center text-center space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-zinc-900 border border-zinc-800 flex items-center justify-center shadow-lg">
            <img src="/logo-dark.svg" alt="Dingdong" className="w-7 h-7" />
          </div>
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-white">
              {mode === 'profile'
                ? 'Set up your profile'
                : mode === 'otp'
                ? 'Check your messages'
                : 'Welcome to Dingdong'}
            </h1>
            <p className="text-sm text-zinc-400 mt-1">
              {mode === 'profile'
                ? 'Add your name once so friends recognize you.'
                : mode === 'otp'
                ? `We sent a 6-digit code to ${fullPhone}`
                : 'Fast, private messaging and HD calls.'}
            </p>
          </div>
        </div>

        {/* Main Glass Card */}
        <div className="bg-[#111114]/90 backdrop-blur-xl border border-zinc-800/80 rounded-3xl p-6 shadow-2xl space-y-5">
          {(!isSupabaseConfigured || !isFirebaseConfigured) && (
            <div className="p-3 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-amber-200 text-xs flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-amber-400" />
              <span>
                Configure Supabase &amp; Firebase keys in{' '}
                <code className="bg-zinc-800 px-1.5 py-0.5 rounded text-amber-100">
                  .env.local
                </code>{' '}
                to enable live sign-in.
=======
  return (
    <div className="min-h-screen w-full grid grid-cols-1 lg:grid-cols-2">
      {/* Left Side: White Background with Big Logo & People Illustration (Desktop only) */}
      <div className="hidden lg:flex bg-white text-slate-900 flex-col items-center justify-center p-14 border-r border-slate-200">
        <div className="max-w-md w-full flex flex-col items-center text-center">
          <img
            src="/logo-light.svg"
            alt="Dingdong"
            className="w-24 h-24 mb-5"
          />
          <h1 className="text-4xl font-extrabold tracking-tight text-slate-900">
            Dingdong
          </h1>
          <p className="text-slate-500 text-sm mt-2">
            Simple, fast, end-to-end encrypted messaging, groups &amp; HD calls.
          </p>

          {/* Advertisement SVG: People Connecting */}
          <svg
            viewBox="0 0 360 220"
            className="w-full max-w-sm mt-8"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <rect x="20" y="20" width="320" height="180" rx="24" fill="#F0FDF9" />
            {/* Chat bubbles */}
            <rect x="115" y="42" width="130" height="32" rx="16" fill="#00A884" />
            <circle cx="145" cy="58" r="4" fill="white" />
            <circle cx="162" cy="58" r="4" fill="white" />
            <circle cx="179" cy="58" r="4" fill="white" />
            <rect x="135" y="88" width="110" height="28" rx="14" fill="#E2E8F0" />
            {/* Person 1 (Left) */}
            <circle cx="80" cy="120" r="22" fill="#0F172A" />
            <path d="M46 184C46 163.013 61.2223 146 80 146C98.7777 146 114 163.013 114 184H46Z" fill="#00A884" />
            {/* Person 2 (Right) */}
            <circle cx="280" cy="120" r="22" fill="#334155" />
            <path d="M246 184C246 163.013 261.222 146 280 146C298.778 146 314 163.013 314 184H246Z" fill="#0F172A" />
          </svg>
        </div>
      </div>

      {/* Right Side: Mobile Login Form */}
      <div className="bg-black flex items-center justify-center p-6 lg:p-12">
        <div className="w-full max-w-md bg-[#111111] border border-[#222222] rounded-3xl shadow-2xl p-8 text-slate-100">
          <div className="flex lg:hidden items-center gap-3 mb-5">
            <img src="/logo-dark.svg" alt="Dingdong" className="w-10 h-10" />
            <span className="text-xl font-bold text-white">Dingdong</span>
          </div>
          <h2 className="text-2xl font-bold text-white">Sign in to Dingdong</h2>
          <p className="text-sm text-[#8696a0] mt-1 mb-6">
            Enter your mobile number to receive a 6-digit verification code.
          </p>

          {(!isSupabaseConfigured || !isFirebaseConfigured) && (
            <div className="mb-5 p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-200 text-xs flex gap-2.5">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-amber-400" />
              <span>
                Add your Supabase &amp; Firebase keys to{' '}
                <code className="bg-slate-800 px-1 rounded">.env.local</code>.
>>>>>>> 61b2972b448ac5a9c065bd4be3a30a90d050db59
              </span>
            </div>
          )}

          {error && (
<<<<<<< HEAD
            <div className="p-3 rounded-2xl bg-red-500/10 border border-red-500/20 text-red-300 text-xs">
=======
            <div className="mb-5 p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-sm">
>>>>>>> 61b2972b448ac5a9c065bd4be3a30a90d050db59
              {error}
            </div>
          )}

<<<<<<< HEAD
          {mode === 'phone' && (
            <form onSubmit={handleSendOtp} className="space-y-4">
              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-zinc-400">
                  Phone number
                </label>
                {/* Unified Country + Number Input */}
                <div className="flex items-center rounded-2xl bg-zinc-900/90 border border-zinc-800 focus-within:border-zinc-500 transition overflow-hidden">
                  <div className="relative flex items-center border-r border-zinc-800">
                    <select
                      aria-label="Country code"
                      value={countryCode}
                      onChange={(e) => setCountryCode(e.target.value)}
                      className="appearance-none bg-transparent pl-3.5 pr-7 py-3.5 text-sm font-medium text-white focus:outline-none cursor-pointer"
                    >
                      {COUNTRIES.map((c) => (
                        <option
                          key={c.label}
                          value={c.code}
                          className="bg-zinc-900 text-white"
                        >
                          {c.code}
                        </option>
                      ))}
                    </select>
                    <ChevronDown className="w-3.5 h-3.5 text-zinc-500 pointer-events-none absolute right-2.5" />
                  </div>
                  <input
                    type="tel"
                    required
                    autoFocus
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value)}
                    placeholder="98765 43210"
                    className="flex-1 px-3.5 py-3.5 bg-transparent text-sm text-white placeholder-zinc-600 focus:outline-none"
=======
          <div id="recaptcha-container" />

          {mode === 'phone' && (
            <form onSubmit={handleSendOtp} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-[#8696a0] mb-1.5">
                  Your Name
                </label>
                <input
                  type="text"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="e.g. Alex Rivera"
                  className="w-full px-4 py-3 rounded-xl bg-[#202c33] border border-[#2a3942] text-white placeholder-[#8696a0] focus:outline-none focus:border-white"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#8696a0] mb-1.5">
                  Country
                </label>
                <select
                  value={countryCode}
                  onChange={(e) => setCountryCode(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl bg-[#202c33] border border-[#2a3942] text-white focus:outline-none focus:border-white"
                >
                  {COUNTRIES.map((c) => (
                    <option key={c.label} value={c.code}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#8696a0] mb-1.5">
                  Mobile Number
                </label>
                <div className="flex items-center gap-2">
                  <span className="px-3.5 py-3 rounded-xl bg-[#202c33] border border-[#2a3942] text-white font-semibold text-sm">
                    {countryCode}
                  </span>
                  <input
                    type="tel"
                    required
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value)}
                    placeholder="9876543210"
                    className="flex-1 px-4 py-3 rounded-xl bg-[#202c33] border border-[#2a3942] text-white placeholder-[#8696a0] focus:outline-none focus:border-white"
>>>>>>> 61b2972b448ac5a9c065bd4be3a30a90d050db59
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
<<<<<<< HEAD
                className="w-full flex items-center justify-center gap-2 py-3.5 px-4 rounded-2xl bg-white hover:bg-zinc-200 text-zinc-950 font-medium text-sm transition disabled:opacity-50 cursor-pointer"
              >
                {loading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <>
                    Continue <ArrowRight className="w-4 h-4" />
=======
                className="w-full flex items-center justify-center gap-2 py-3.5 px-4 rounded-xl bg-white hover:bg-zinc-200 text-[#111b21] font-semibold transition disabled:opacity-50 cursor-pointer"
              >
                {loading ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <>
                    <Phone className="w-4 h-4" /> Send OTP{' '}
                    <ArrowRight className="w-4 h-4" />
>>>>>>> 61b2972b448ac5a9c065bd4be3a30a90d050db59
                  </>
                )}
              </button>
            </form>
          )}

          {mode === 'otp' && (
            <form onSubmit={handleVerifyOtp} className="space-y-4">
<<<<<<< HEAD
              <div className="flex items-center gap-2 text-xs text-zinc-300 bg-zinc-900/90 px-3.5 py-2.5 rounded-2xl border border-zinc-800">
                <ShieldCheck className="w-4 h-4 text-white shrink-0" />
                <span>Enter the 6-digit verification code</span>
              </div>

              <input
                type="text"
                inputMode="numeric"
                required
                autoFocus
                maxLength={6}
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                placeholder="••••••"
                className="w-full px-4 py-3.5 rounded-2xl bg-zinc-900/90 border border-zinc-800 text-white text-center tracking-[0.5em] text-xl font-mono placeholder-zinc-700 focus:outline-none focus:border-zinc-500 transition"
              />

              <button
                type="submit"
                disabled={loading}
                className="w-full flex items-center justify-center gap-2 py-3.5 px-4 rounded-2xl bg-white hover:bg-zinc-200 text-zinc-950 font-medium text-sm transition disabled:opacity-50 cursor-pointer"
              >
                {loading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  'Verify & Sign In'
                )}
              </button>

              <div className="flex items-center justify-between pt-1 text-xs">
                <button
                  type="button"
                  onClick={() => {
                    setMode('phone');
                    setOtp('');
                    setError(null);
                  }}
                  className="text-zinc-400 hover:text-white cursor-pointer transition"
                >
                  Change number
                </button>
                <button
                  type="button"
                  disabled={resendCooldown > 0 || loading}
                  onClick={sendOtpCode}
                  className="text-white hover:text-zinc-300 disabled:text-zinc-600 flex items-center gap-1 cursor-pointer transition"
                >
                  <RotateCcw className="w-3 h-3" />
                  {resendCooldown > 0 ? `${resendCooldown}s` : 'Resend'}
                </button>
              </div>
            </form>
          )}

          {mode === 'profile' && (
            <form onSubmit={handleCompleteProfile} className="space-y-4">
              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-zinc-400">
                  Display name
=======
              <div className="flex items-center gap-2 text-xs text-white bg-white/10 p-3 rounded-xl border border-white/20">
                <ShieldCheck className="w-4 h-4 shrink-0" />
                <span>OTP sent to {fullPhone}</span>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#8696a0] mb-1.5">
                  6-Digit Verification Code
>>>>>>> 61b2972b448ac5a9c065bd4be3a30a90d050db59
                </label>
                <input
                  type="text"
                  required
<<<<<<< HEAD
                  autoFocus
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="Alex Rivera"
                  className="w-full px-4 py-3.5 rounded-2xl bg-zinc-900/90 border border-zinc-800 text-sm text-white placeholder-zinc-600 focus:outline-none focus:border-zinc-500 transition"
=======
                  maxLength={6}
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                  placeholder="123456"
                  className="w-full px-4 py-3 rounded-xl bg-[#202c33] border border-[#2a3942] text-white text-center tracking-widest text-lg font-mono placeholder-[#8696a0] focus:outline-none focus:border-white"
>>>>>>> 61b2972b448ac5a9c065bd4be3a30a90d050db59
                />
              </div>

              <button
                type="submit"
                disabled={loading}
<<<<<<< HEAD
                className="w-full flex items-center justify-center gap-2 py-3.5 px-4 rounded-2xl bg-white hover:bg-zinc-200 text-zinc-950 font-medium text-sm transition disabled:opacity-50 cursor-pointer"
              >
                {loading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <>
                    Enter Dingdong <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
          )}

          {onCancel && (
            <button
              type="button"
              onClick={onCancel}
              className="w-full text-center text-xs text-zinc-400 hover:text-white cursor-pointer pt-1"
            >
              Cancel &amp; return to chats
            </button>
          )}
        </div>

        {/* Minimalist Trust Footer */}
        <p className="flex items-center justify-center gap-1.5 text-[11px] text-zinc-500">
          <Lock className="w-3 h-3" />
          <span>End-to-end encrypted • ECDH P-256</span>
        </p>
=======
                className="w-full flex items-center justify-center gap-2 py-3.5 px-4 rounded-xl bg-white hover:bg-zinc-200 text-[#111b21] font-semibold transition disabled:opacity-50 cursor-pointer"
              >
                {loading ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  'Verify & Sign In'
                )}
              </button>

              <button
                type="button"
                onClick={() => setMode('phone')}
                className="w-full text-center text-xs text-[#8696a0] hover:text-white pt-1 cursor-pointer"
              >
                Change phone number
              </button>
            </form>
          )}
        </div>
>>>>>>> 61b2972b448ac5a9c065bd4be3a30a90d050db59
      </div>
    </div>
  );
}
