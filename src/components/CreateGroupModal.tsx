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
      <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden text-slate-100">
        <div className="p-4 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2 font-semibold">
            <Users className="w-5 h-5 text-emerald-400" />
            <span>Create New Group</span>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-4 space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1">
              Group Name *
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Weekend Squad"
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white text-sm focus:outline-none focus:border-emerald-500"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1">
              Description (optional)
            </label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="What's this group about?"
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white text-sm focus:outline-none focus:border-emerald-500"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1.5">
              Add Members ({selectedIds.length} selected)
            </label>
            <div className="max-h-48 overflow-y-auto space-y-1.5 pr-1">
              {otherUsers.length === 0 ? (
                <p className="text-xs text-slate-500 py-2">
                  No other users registered yet. You can invite them via link after creating the group!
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
                          ? 'bg-emerald-600/20 border-emerald-500/50 text-white'
                          : 'bg-slate-800/60 border-slate-800 text-slate-300 hover:bg-slate-800'
                      }`}
                    >
                      <span className="truncate">{u.display_name}</span>
                      {selected && <Check className="w-4 h-4 text-emerald-400 shrink-0" />}
                    </button>
                  );
                })
              )}
            </div>
          </div>

          <button
            type="submit"
            disabled={!name.trim() || loading}
            className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-sm transition disabled:opacity-50 flex items-center justify-center gap-2 cursor-pointer"
          >
            {loading && <Loader2 className="w-4 h-4 animate-spin" />}
            Create Group
          </button>
        </form>
      </div>
    </div>
  );
}
