'use client';

import React, { useState, useRef } from 'react';
import {
  RecaptchaVerifier,
  signInWithPhoneNumber,
  ConfirmationResult,
} from 'firebase/auth';
import { auth, isFirebaseConfigured } from '@/lib/firebase';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';
import { Profile } from '@/types/dingdong';
import {
  MessageCircle,
  Phone,
  Mail,
  ArrowRight,
  ShieldCheck,
  Loader2,
  AlertCircle,
} from 'lucide-react';

interface AuthScreenProps {
  onAuthenticated: (profile: Profile) => void;
}

export default function AuthScreen({ onAuthenticated }: AuthScreenProps) {
  const [mode, setMode] = useState<'choose' | 'phone' | 'otp'>('choose');
  const [phoneNumber, setPhoneNumber] = useState('+1');
  const [displayName, setDisplayName] = useState('');
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmationResult, setConfirmationResult] =
    useState<ConfirmationResult | null>(null);
  const recaptchaRef = useRef<RecaptchaVerifier | null>(null);

  const handleGoogleLogin = async () => {
    setError(null);
    if (!isSupabaseConfigured) {
      setError(
        'Supabase is not configured yet. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to .env.local.'
      );
      return;
    }
    setLoading(true);
    try {
      const { error: oauthError } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: `${window.location.origin}/`,
        },
      });
      if (oauthError) throw oauthError;
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : 'Failed to sign in with Gmail.';
      setError(message);
      setLoading(false);
    }
  };

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!isFirebaseConfigured || !auth) {
      setError(
        'Firebase Phone Auth is not configured. Add NEXT_PUBLIC_FIREBASE_* keys to .env.local.'
      );
      return;
    }

    const cleaned = phoneNumber.trim();
    if (!cleaned.startsWith('+') || cleaned.length < 8) {
      setError('Enter a valid phone number with country code (e.g. +14155552671).');
      return;
    }

    setLoading(true);
    try {
      if (!recaptchaRef.current) {
        recaptchaRef.current = new RecaptchaVerifier(auth, 'recaptcha-container', {
          size: 'invisible',
        });
      }
      const result = await signInWithPhoneNumber(
        auth,
        cleaned,
        recaptchaRef.current
      );
      setConfirmationResult(result);
      setMode('otp');
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : 'Failed to send OTP.';
      setError(message);
      recaptchaRef.current?.clear();
      recaptchaRef.current = null;
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!confirmationResult) return;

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

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-950 via-slate-950 to-slate-900 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-slate-900/90 backdrop-blur-xl border border-slate-800 rounded-2xl shadow-2xl p-8 text-slate-100">
        {/* Brand Header */}
        <div className="flex flex-col items-center text-center mb-8">
          <div className="w-16 h-16 rounded-2xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center mb-4">
            <MessageCircle className="w-8 h-8 text-emerald-400" />
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-white">
            Dingdong
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Fast, free real-time chat, groups &amp; HD calls
          </p>
        </div>

        {/* Config Warning */}
        {(!isSupabaseConfigured || !isFirebaseConfigured) && (
          <div className="mb-6 p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-200 text-xs flex gap-2.5">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-amber-400" />
            <div>
              <p className="font-semibold text-amber-300">Setup Required</p>
              <p className="mt-0.5 text-amber-200/80">
                Copy <code className="bg-slate-800 px-1 rounded">.env.local.example</code> to{' '}
                <code className="bg-slate-800 px-1 rounded">.env.local</code> and add your free
                Supabase &amp; Firebase keys.
              </p>
            </div>
          </div>
        )}

        {/* Error Banner */}
        {error && (
          <div className="mb-5 p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-sm">
            {error}
          </div>
        )}

        {/* Mode: Choose */}
        {mode === 'choose' && (
          <div className="space-y-3.5">
            <button
              onClick={handleGoogleLogin}
              disabled={loading}
              className="w-full flex items-center justify-center gap-3 py-3.5 px-4 rounded-xl bg-white text-slate-900 font-semibold hover:bg-slate-100 transition disabled:opacity-50 cursor-pointer"
            >
              {loading ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <Mail className="w-5 h-5 text-red-500" />
              )}
              Continue with Gmail
            </button>

            <div className="relative flex py-2 items-center">
              <div className="flex-grow border-t border-slate-800" />
              <span className="flex-shrink mx-3 text-xs uppercase text-slate-500">
                or
              </span>
              <div className="flex-grow border-t border-slate-800" />
            </div>

            <button
              onClick={() => {
                setError(null);
                setMode('phone');
              }}
              className="w-full flex items-center justify-center gap-3 py-3.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold transition cursor-pointer"
            >
              <Phone className="w-5 h-5" />
              Continue with Mobile Number
            </button>
          </div>
        )}

        {/* Mode: Phone Input */}
        {mode === 'phone' && (
          <form onSubmit={handleSendOtp} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1.5">
                Your Name
              </label>
              <input
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="e.g. Alex Rivera"
                className="w-full px-4 py-3 rounded-xl bg-slate-800/80 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1.5">
                Mobile Number (with country code)
              </label>
              <input
                type="tel"
                required
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
                placeholder="+14155552671"
                className="w-full px-4 py-3 rounded-xl bg-slate-800/80 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div id="recaptcha-container" />

            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 py-3.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold transition disabled:opacity-50 cursor-pointer"
            >
              {loading ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <>
                  Send OTP <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => setMode('choose')}
              className="w-full text-center text-xs text-slate-400 hover:text-slate-200 pt-1 cursor-pointer"
            >
              Back to login options
            </button>
          </form>
        )}

        {/* Mode: OTP Verification */}
        {mode === 'otp' && (
          <form onSubmit={handleVerifyOtp} className="space-y-4">
            <div className="flex items-center gap-2 text-xs text-emerald-400 bg-emerald-500/10 p-3 rounded-xl border border-emerald-500/20">
              <ShieldCheck className="w-4 h-4 shrink-0" />
              <span>OTP sent to {phoneNumber}</span>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1.5">
                6-Digit Verification Code
              </label>
              <input
                type="text"
                required
                maxLength={6}
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                placeholder="123456"
                className="w-full px-4 py-3 rounded-xl bg-slate-800/80 border border-slate-700 text-white text-center tracking-widest text-lg font-mono placeholder-slate-500 focus:outline-none focus:border-emerald-500"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 py-3.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold transition disabled:opacity-50 cursor-pointer"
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
              className="w-full text-center text-xs text-slate-400 hover:text-slate-200 pt-1 cursor-pointer"
            >
              Change phone number
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
