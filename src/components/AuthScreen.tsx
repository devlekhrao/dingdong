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
  Phone,
  ArrowRight,
  ShieldCheck,
  Loader2,
  AlertCircle,
} from 'lucide-react';

interface AuthScreenProps {
  onAuthenticated: (profile: Profile) => void;
}

const COUNTRIES = [
  { code: '+91', label: '🇮🇳 India (+91)' },
  { code: '+1', label: '🇺🇸 United States (+1)' },
  { code: '+44', label: '🇬🇧 United Kingdom (+44)' },
  { code: '+971', label: '🇦🇪 UAE (+971)' },
  { code: '+61', label: '🇦🇺 Australia (+61)' },
  { code: '+65', label: '🇸🇬 Singapore (+65)' },
  { code: '+49', label: '🇩🇪 Germany (+49)' },
  { code: '+33', label: '🇫🇷 France (+33)' },
  { code: '+81', label: '🇯🇵 Japan (+81)' },
  { code: '+55', label: '🇧🇷 Brazil (+55)' },
];

export default function AuthScreen({ onAuthenticated }: AuthScreenProps) {
  const [mode, setMode] = useState<'phone' | 'otp'>('phone');
  const [countryCode, setCountryCode] = useState('+91');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmationResult, setConfirmationResult] =
    useState<ConfirmationResult | null>(null);
  const recaptchaRef = useRef<RecaptchaVerifier | null>(null);

  const fullPhone = `${countryCode}${phoneNumber.replace(/\D/g, '')}`;

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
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
      if (recaptchaRef.current) {
        recaptchaRef.current.clear();
        recaptchaRef.current = null;
      }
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
    <div className="min-h-screen w-full grid grid-cols-1 lg:grid-cols-2">
      {/* Left Side: White Background with Big Logo & People Illustration (Desktop only) */}
      <div className="hidden lg:flex bg-white text-slate-900 flex-col items-center justify-center p-14 border-r border-slate-200">
        <div className="max-w-md w-full flex flex-col items-center text-center">
          <img
            src="/logo.svg"
            alt="Dingdong"
            className="w-24 h-24 rounded-3xl shadow-xl mb-5"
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
      <div className="bg-[#0b141a] flex items-center justify-center p-6 lg:p-12">
        <div className="w-full max-w-md bg-[#111b21] border border-[#222e35] rounded-2xl shadow-2xl p-8 text-slate-100">
          <div className="flex lg:hidden items-center gap-3 mb-5">
            <img src="/logo.svg" alt="Dingdong" className="w-10 h-10 rounded-xl" />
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
              </span>
            </div>
          )}

          {error && (
            <div className="mb-5 p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-sm">
              {error}
            </div>
          )}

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
                  className="w-full px-4 py-3 rounded-xl bg-[#202c33] border border-[#2a3942] text-white placeholder-[#8696a0] focus:outline-none focus:border-[#00a884]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#8696a0] mb-1.5">
                  Country
                </label>
                <select
                  value={countryCode}
                  onChange={(e) => setCountryCode(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl bg-[#202c33] border border-[#2a3942] text-white focus:outline-none focus:border-[#00a884]"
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
                  <span className="px-3.5 py-3 rounded-xl bg-[#202c33] border border-[#2a3942] text-[#00a884] font-semibold text-sm">
                    {countryCode}
                  </span>
                  <input
                    type="tel"
                    required
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value)}
                    placeholder="9876543210"
                    className="flex-1 px-4 py-3 rounded-xl bg-[#202c33] border border-[#2a3942] text-white placeholder-[#8696a0] focus:outline-none focus:border-[#00a884]"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full flex items-center justify-center gap-2 py-3.5 px-4 rounded-xl bg-[#00a884] hover:bg-[#06cf9c] text-[#111b21] font-semibold transition disabled:opacity-50 cursor-pointer"
              >
                {loading ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <>
                    <Phone className="w-4 h-4" /> Send OTP{' '}
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
          )}

          {mode === 'otp' && (
            <form onSubmit={handleVerifyOtp} className="space-y-4">
              <div className="flex items-center gap-2 text-xs text-[#00a884] bg-[#00a884]/10 p-3 rounded-xl border border-[#00a884]/20">
                <ShieldCheck className="w-4 h-4 shrink-0" />
                <span>OTP sent to {fullPhone}</span>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#8696a0] mb-1.5">
                  6-Digit Verification Code
                </label>
                <input
                  type="text"
                  required
                  maxLength={6}
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                  placeholder="123456"
                  className="w-full px-4 py-3 rounded-xl bg-[#202c33] border border-[#2a3942] text-white text-center tracking-widest text-lg font-mono placeholder-[#8696a0] focus:outline-none focus:border-[#00a884]"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full flex items-center justify-center gap-2 py-3.5 px-4 rounded-xl bg-[#00a884] hover:bg-[#06cf9c] text-[#111b21] font-semibold transition disabled:opacity-50 cursor-pointer"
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
      </div>
    </div>
  );
}
