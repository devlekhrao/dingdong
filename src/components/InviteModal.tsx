'use client';

import React, { useState } from 'react';
import { Chat, Profile } from '@/types/dingdong';
import { supabase } from '@/lib/supabase';
import { X, Link2, Copy, Check, UserPlus, Loader2 } from 'lucide-react';

interface InviteModalProps {
  currentUser: Profile;
  chat: Chat;
  allUsers: Profile[];
  onClose: () => void;
  onMemberAdded: () => void;
}

export default function InviteModal({
  currentUser,
  chat,
  allUsers,
  onClose,
  onMemberAdded,
}: InviteModalProps) {
  const [inviteLink, setInviteLink] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [addingId, setAddingId] = useState<string | null>(null);
<<<<<<< HEAD
  const [error, setError] = useState<string | null>(null);
=======
>>>>>>> 61b2972b448ac5a9c065bd4be3a30a90d050db59

  const existingIds = new Set(chat.members?.map((m) => m.id) || []);
  const availableUsers = allUsers.filter((u) => !existingIds.has(u.id));

  const handleGenerateLink = async () => {
    setGenerating(true);
<<<<<<< HEAD
    setError(null);
    try {
      const token = crypto.randomUUID().replace(/-/g, '').slice(0, 12);
      const { error: dbErr } = await supabase.from('group_invites').insert({
=======
    try {
      const token = crypto.randomUUID().replace(/-/g, '').slice(0, 12);
      const { error } = await supabase.from('group_invites').insert({
>>>>>>> 61b2972b448ac5a9c065bd4be3a30a90d050db59
        chat_id: chat.id,
        token,
        created_by: currentUser.id,
      });
<<<<<<< HEAD
      if (dbErr) throw dbErr;
      setInviteLink(`${window.location.origin}/invite/${token}`);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to generate invite link.'
      );
=======
      if (error) throw error;
      setInviteLink(`${window.location.origin}/invite/${token}`);
    } catch (err) {
      console.error('Failed to generate invite link:', err);
>>>>>>> 61b2972b448ac5a9c065bd4be3a30a90d050db59
    } finally {
      setGenerating(false);
    }
  };

  const handleCopy = () => {
    if (!inviteLink) return;
    navigator.clipboard.writeText(inviteLink);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleAddMember = async (user: Profile) => {
    setAddingId(user.id);
<<<<<<< HEAD
    setError(null);
    try {
      const { error: dbErr } = await supabase.from('chat_members').insert({
=======
    try {
      const { error } = await supabase.from('chat_members').insert({
>>>>>>> 61b2972b448ac5a9c065bd4be3a30a90d050db59
        chat_id: chat.id,
        user_id: user.id,
        role: 'member',
      });
<<<<<<< HEAD
      if (dbErr) throw dbErr;
=======
      if (error) throw error;
>>>>>>> 61b2972b448ac5a9c065bd4be3a30a90d050db59

      await supabase.from('messages').insert({
        chat_id: chat.id,
        sender_id: currentUser.id,
        content: `${currentUser.display_name} added ${user.display_name}`,
        message_type: 'system',
      });

      onMemberAdded();
    } catch (err) {
<<<<<<< HEAD
      setError(err instanceof Error ? err.message : 'Only group admins can add members.');
=======
      console.error('Failed to add member:', err);
>>>>>>> 61b2972b448ac5a9c065bd4be3a30a90d050db59
    } finally {
      setAddingId(null);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
<<<<<<< HEAD
      <div className="w-full max-w-md bg-[var(--bg-sidebar)] border border-[var(--border-subtle)] rounded-2xl shadow-2xl overflow-hidden text-[var(--text-primary)]">
        <div className="p-4 border-b border-[var(--border-subtle)] flex items-center justify-between">
          <div className="flex items-center gap-2 font-semibold">
            <UserPlus className="w-5 h-5 text-[#00A884]" />
=======
      <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden text-slate-100">
        <div className="p-4 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2 font-semibold">
            <UserPlus className="w-5 h-5 text-white" />
>>>>>>> 61b2972b448ac5a9c065bd4be3a30a90d050db59
            <span>Invite to {chat.name}</span>
          </div>
          <button
            onClick={onClose}
<<<<<<< HEAD
            className="p-1 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)] cursor-pointer"
=======
            className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 cursor-pointer"
>>>>>>> 61b2972b448ac5a9c065bd4be3a30a90d050db59
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-4 space-y-5">
<<<<<<< HEAD
          {error && (
            <div className="p-2.5 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-xs">
              {error}
            </div>
          )}

          {/* Shareable Invite Link */}
          <div className="p-3.5 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] space-y-2.5">
            <div className="flex items-center gap-2 text-xs font-semibold">
              <Link2 className="w-4 h-4 text-[#00A884]" />
              <span>Shareable Invite Link (expires in 7 days)</span>
=======
          {/* Shareable Invite Link */}
          <div className="p-3.5 rounded-xl bg-slate-800/70 border border-slate-700/80 space-y-2.5">
            <div className="flex items-center gap-2 text-xs font-semibold text-white">
              <Link2 className="w-4 h-4" />
              <span>Shareable Invite Link</span>
>>>>>>> 61b2972b448ac5a9c065bd4be3a30a90d050db59
            </div>
            {inviteLink ? (
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  readOnly
                  value={inviteLink}
<<<<<<< HEAD
                  className="flex-1 px-3 py-2 rounded-lg bg-[var(--bg-app)] text-xs text-[var(--text-primary)] border border-[var(--border-subtle)]"
                />
                <button
                  onClick={handleCopy}
                  className="px-3 py-2 rounded-lg bg-[#00A884] hover:bg-[#06cf9c] text-white text-xs font-medium flex items-center gap-1 cursor-pointer transition"
                >
                  {copied ? (
                    <Check className="w-3.5 h-3.5" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
=======
                  className="flex-1 px-3 py-2 rounded-lg bg-slate-900 text-xs text-slate-200 border border-slate-700"
                />
                <button
                  onClick={handleCopy}
                  className="px-3 py-2 rounded-lg bg-white text-black hover:bg-zinc-200 text-white text-xs font-medium flex items-center gap-1 cursor-pointer"
                >
                  {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
>>>>>>> 61b2972b448ac5a9c065bd4be3a30a90d050db59
                  {copied ? 'Copied' : 'Copy'}
                </button>
              </div>
            ) : (
              <button
                onClick={handleGenerateLink}
                disabled={generating}
<<<<<<< HEAD
                className="w-full py-2.5 rounded-lg bg-[#00A884] hover:bg-[#06cf9c] text-white text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer transition"
=======
                className="w-full py-2.5 rounded-lg bg-white text-black hover:bg-zinc-200 text-white text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer"
>>>>>>> 61b2972b448ac5a9c065bd4be3a30a90d050db59
              >
                {generating && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                Generate Invite Link
              </button>
            )}
          </div>

          {/* Direct Add */}
          <div>
<<<<<<< HEAD
            <p className="text-xs font-medium text-[var(--text-muted)] mb-2">
=======
            <p className="text-xs font-medium text-slate-400 mb-2">
>>>>>>> 61b2972b448ac5a9c065bd4be3a30a90d050db59
              Add People Directly
            </p>
            <div className="max-h-52 overflow-y-auto space-y-1.5">
              {availableUsers.length === 0 ? (
<<<<<<< HEAD
                <p className="text-xs text-[var(--text-muted)] py-2">
=======
                <p className="text-xs text-slate-500 py-2">
>>>>>>> 61b2972b448ac5a9c065bd4be3a30a90d050db59
                  Everyone is already in this group.
                </p>
              ) : (
                availableUsers.map((u) => (
                  <div
                    key={u.id}
<<<<<<< HEAD
                    className="flex items-center justify-between p-2.5 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)]"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-medium truncate">
                        {u.display_name}
                      </p>
                      <p className="text-xs text-[var(--text-muted)] truncate">
                        {u.phone || u.email || u.status_text}
=======
                    className="flex items-center justify-between p-2.5 rounded-xl bg-slate-800/50 border border-slate-800"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-white truncate">
                        {u.display_name}
                      </p>
                      <p className="text-xs text-slate-400 truncate">
                        {u.phone || u.email}
>>>>>>> 61b2972b448ac5a9c065bd4be3a30a90d050db59
                      </p>
                    </div>
                    <button
                      onClick={() => handleAddMember(u)}
                      disabled={addingId === u.id}
<<<<<<< HEAD
                      className="px-3 py-1.5 rounded-lg bg-[#00A884] hover:bg-[#06cf9c] text-white text-xs font-medium transition cursor-pointer disabled:opacity-50"
=======
                      className="px-3 py-1.5 rounded-lg bg-slate-700 hover:bg-white text-black text-white text-xs font-medium transition cursor-pointer"
>>>>>>> 61b2972b448ac5a9c065bd4be3a30a90d050db59
                    >
                      {addingId === u.id ? 'Adding...' : 'Add'}
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
