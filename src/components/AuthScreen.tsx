'use client';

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
  ArrowRight,
  ShieldCheck,
  Loader2,
  AlertCircle,
  RotateCcw,
  Lock,
  ChevronDown,
} from 'lucide-react';

interface AuthScreenProps {
  onAuthenticated: (profile: Profile) => void;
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
  const [error, setError] = useState<string | null>(null);
  const [confirmationResult, setConfirmationResult] =
    useState<ConfirmationResult | null>(null);
  const recaptchaRef = useRef<RecaptchaVerifier | null>(null);

  const fullPhone = `${countryCode}${phoneNumber.replace(/\D/g, '')}`;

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
      resetRecaptcha();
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
      setResendCooldown(30);
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : 'Failed to send OTP.';
      setError(message);
      resetRecaptcha();
    } finally {
      setLoading(false);
    }
  };

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    await sendOtpCode();
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!confirmationResult) return;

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
              </span>
            </div>
          )}

          {error && (
            <div className="p-3 rounded-2xl bg-red-500/10 border border-red-500/20 text-red-300 text-xs">
              {error}
            </div>
          )}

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
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full flex items-center justify-center gap-2 py-3.5 px-4 rounded-2xl bg-white hover:bg-zinc-200 text-zinc-950 font-medium text-sm transition disabled:opacity-50 cursor-pointer"
              >
                {loading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <>
                    Continue <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
          )}

          {mode === 'otp' && (
            <form onSubmit={handleVerifyOtp} className="space-y-4">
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
                </label>
                <input
                  type="text"
                  required
                  autoFocus
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="Alex Rivera"
                  className="w-full px-4 py-3.5 rounded-2xl bg-zinc-900/90 border border-zinc-800 text-sm text-white placeholder-zinc-600 focus:outline-none focus:border-zinc-500 transition"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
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
      </div>
    </div>
  );
}
