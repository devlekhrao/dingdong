'use client';

import React, { useState } from 'react';
import { Profile } from '@/types/dingdong';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';
import { X, ShieldCheck, User, LogOut, Check, Loader2 } from 'lucide-react';

interface SettingsModalProps {
  currentUser: Profile;
  e2eeEnabled: boolean;
  onToggleE2ee: (enabled: boolean) => void;
  onProfileUpdated: (updated: Profile) => void;
  onSignOut: () => void;
  onClose: () => void;
}

export default function SettingsModal({
  currentUser,
  e2eeEnabled,
  onToggleE2ee,
  onProfileUpdated,
  onSignOut,
  onClose,
}: SettingsModalProps) {
  const [displayName, setDisplayName] = useState(currentUser.display_name);
  const [statusText, setStatusText] = useState(currentUser.status_text);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!displayName.trim() || saving) return;
    setSaving(true);
    try {
      if (isSupabaseConfigured) {
        const { data, error } = await supabase
          .from('profiles')
          .update({
            display_name: displayName.trim(),
            status_text: statusText.trim() || 'Hey there! I am using Dingdong.',
          })
          .eq('id', currentUser.id)
          .select()
          .single();

        if (!error && data) {
          onProfileUpdated(data as Profile);
        }
      } else {
        onProfileUpdated({
          ...currentUser,
          display_name: displayName.trim(),
          status_text: statusText.trim(),
        });
      }
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-[#111b21] border border-[#2a3942] rounded-2xl shadow-2xl overflow-hidden text-[#e9edef]">
        {/* Header */}
        <div className="px-5 py-4 bg-[#202c33] border-b border-[#2a3942] flex items-center justify-between">
          <h2 className="font-semibold text-base">Settings</h2>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-[#aebac1] hover:text-white hover:bg-[#2a3942] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSave} className="p-5 space-y-5">
          {/* Profile Section */}
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-full bg-[#00a884] flex items-center justify-center text-white text-xl font-bold shrink-0">
              {displayName.charAt(0).toUpperCase() || 'D'}
            </div>
            <div className="min-w-0">
              <p className="font-semibold text-white truncate">{displayName}</p>
              <p className="text-xs text-[#8696a0] truncate">
                {currentUser.phone || currentUser.email || 'Dingdong Account'}
              </p>
            </div>
          </div>

          <div className="space-y-3">
            <div>
              <label className="flex items-center gap-1.5 text-xs font-medium text-[#8696a0] mb-1">
                <User className="w-3.5 h-3.5" /> Display Name
              </label>
              <input
                type="text"
                required
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#202c33] border border-[#2a3942] text-white text-sm focus:outline-none focus:border-[#00a884]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#8696a0] mb-1">
                About / Status
              </label>
              <input
                type="text"
                value={statusText}
                onChange={(e) => setStatusText(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#202c33] border border-[#2a3942] text-white text-sm focus:outline-none focus:border-[#00a884]"
              />
            </div>
          </div>

          {/* E2EE Section */}
          <div className="p-3.5 rounded-xl bg-[#202c33] border border-[#2a3942] flex items-center justify-between gap-3">
            <div className="flex items-start gap-3">
              <ShieldCheck className="w-5 h-5 text-[#00a884] shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-medium text-white">
                  End-to-End Encryption
                </p>
                <p className="text-xs text-[#8696a0]">
                  Messages are encrypted client-side with AES-256-GCM before
                  leaving your device.
                </p>
              </div>
            </div>
            <input
              type="checkbox"
              checked={e2eeEnabled}
              onChange={(e) => onToggleE2ee(e.target.checked)}
              className="w-4 h-4 accent-[#00a884] cursor-pointer shrink-0"
            />
          </div>

          {/* Actions */}
          <div className="flex items-center gap-3 pt-1">
            <button
              type="submit"
              disabled={saving}
              className="flex-1 py-2.5 rounded-lg bg-[#00a884] hover:bg-[#06cf9c] text-[#111b21] font-semibold text-sm flex items-center justify-center gap-2 transition cursor-pointer disabled:opacity-50"
            >
              {saving ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : saved ? (
                <>
                  <Check className="w-4 h-4" /> Saved
                </>
              ) : (
                'Save Changes'
              )}
            </button>
            <button
              type="button"
              onClick={onSignOut}
              className="px-4 py-2.5 rounded-lg bg-[#202c33] hover:bg-red-500/20 text-red-400 font-medium text-sm flex items-center gap-1.5 transition cursor-pointer"
            >
              <LogOut className="w-4 h-4" /> Sign Out
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
