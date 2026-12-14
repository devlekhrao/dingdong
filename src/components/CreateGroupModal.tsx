'use client';

import React, { useState } from 'react';
import { Profile } from '@/types/dingdong';
import { X, Users, Check, Loader2 } from 'lucide-react';

interface CreateGroupModalProps {
  currentUser: Profile;
  allUsers: Profile[];
  onClose: () => void;
  onCreateGroup: (name: string, description: string, memberIds: string[]) => Promise<void>;
}

export default function CreateGroupModal({
  currentUser,
  allUsers,
  onClose,
  onCreateGroup,
}: CreateGroupModalProps) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);

  const toggleUser = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || loading) return;
    setLoading(true);
    try {
      await onCreateGroup(name.trim(), description.trim(), selectedIds);
      onClose();
    } finally {
      setLoading(false);
    }
  };

  const otherUsers = allUsers.filter((u) => u.id !== currentUser.id);

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
<<<<<<< HEAD
      <div className="w-full max-w-md bg-[var(--bg-sidebar)] border border-[var(--border-subtle)] rounded-2xl shadow-2xl overflow-hidden text-[var(--text-primary)]">
        <div className="p-4 border-b border-[var(--border-subtle)] flex items-center justify-between">
          <div className="flex items-center gap-2 font-semibold">
            <Users className="w-5 h-5 text-[#00A884]" />
=======
      <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden text-slate-100">
        <div className="p-4 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2 font-semibold">
            <Users className="w-5 h-5 text-white" />
>>>>>>> 61b2972b448ac5a9c065bd4be3a30a90d050db59
            <span>Create New Group</span>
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

        <form onSubmit={handleSubmit} className="p-4 space-y-4">
          <div>
<<<<<<< HEAD
            <label className="block text-xs font-medium text-[var(--text-muted)] mb-1">
=======
            <label className="block text-xs font-medium text-slate-400 mb-1">
>>>>>>> 61b2972b448ac5a9c065bd4be3a30a90d050db59
              Group Name *
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Weekend Squad"
<<<<<<< HEAD
              className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-[var(--text-primary)] text-sm focus:outline-none focus:border-[#00A884]"
=======
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white text-sm focus:outline-none focus:border-white"
>>>>>>> 61b2972b448ac5a9c065bd4be3a30a90d050db59
            />
          </div>

          <div>
<<<<<<< HEAD
            <label className="block text-xs font-medium text-[var(--text-muted)] mb-1">
=======
            <label className="block text-xs font-medium text-slate-400 mb-1">
>>>>>>> 61b2972b448ac5a9c065bd4be3a30a90d050db59
              Description (optional)
            </label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="What's this group about?"
<<<<<<< HEAD
              className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-[var(--text-primary)] text-sm focus:outline-none focus:border-[#00A884]"
=======
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white text-sm focus:outline-none focus:border-white"
>>>>>>> 61b2972b448ac5a9c065bd4be3a30a90d050db59
            />
          </div>

          <div>
<<<<<<< HEAD
            <label className="block text-xs font-medium text-[var(--text-muted)] mb-1.5">
=======
            <label className="block text-xs font-medium text-slate-400 mb-1.5">
>>>>>>> 61b2972b448ac5a9c065bd4be3a30a90d050db59
              Add Members ({selectedIds.length} selected)
            </label>
            <div className="max-h-48 overflow-y-auto space-y-1.5 pr-1">
              {otherUsers.length === 0 ? (
<<<<<<< HEAD
                <p className="text-xs text-[var(--text-muted)] py-2">
                  No other users found yet. You can invite them via link after creating the group!
=======
                <p className="text-xs text-slate-500 py-2">
                  No other users registered yet. You can invite them via link after creating the group!
>>>>>>> 61b2972b448ac5a9c065bd4be3a30a90d050db59
                </p>
              ) : (
                otherUsers.map((u) => {
                  const selected = selectedIds.includes(u.id);
                  return (
                    <button
                      type="button"
                      key={u.id}
                      onClick={() => toggleUser(u.id)}
                      className={`w-full flex items-center justify-between p-2.5 rounded-xl border text-left text-sm transition cursor-pointer ${
                        selected
<<<<<<< HEAD
                          ? 'bg-[#00A884]/15 border-[#00A884] text-[var(--text-primary)]'
                          : 'bg-[var(--bg-elevated)] border-[var(--border-subtle)] text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                      }`}
                    >
                      <span className="truncate">{u.display_name}</span>
                      {selected && <Check className="w-4 h-4 text-[#00A884] shrink-0" />}
=======
                          ? 'bg-white text-black/20 border-white text-white'
                          : 'bg-slate-800/60 border-slate-800 text-slate-300 hover:bg-slate-800'
                      }`}
                    >
                      <span className="truncate">{u.display_name}</span>
                      {selected && <Check className="w-4 h-4 text-white shrink-0" />}
>>>>>>> 61b2972b448ac5a9c065bd4be3a30a90d050db59
                    </button>
                  );
                })
              )}
            </div>
          </div>

          <button
            type="submit"
            disabled={!name.trim() || loading}
<<<<<<< HEAD
            className="w-full py-3 rounded-xl bg-[#00A884] hover:bg-[#06cf9c] text-white font-semibold text-sm transition disabled:opacity-50 flex items-center justify-center gap-2 cursor-pointer"
=======
            className="w-full py-3 rounded-xl bg-white text-black hover:bg-zinc-200 text-white font-semibold text-sm transition disabled:opacity-50 flex items-center justify-center gap-2 cursor-pointer"
>>>>>>> 61b2972b448ac5a9c065bd4be3a30a90d050db59
          >
            {loading && <Loader2 className="w-4 h-4 animate-spin" />}
            Create Group
          </button>
        </form>
      </div>
    </div>
  );
}
