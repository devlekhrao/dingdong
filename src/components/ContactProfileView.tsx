'use client';

import React, { useState } from 'react';
import { Message, Profile } from '@/types/dingdong';
import {
  ArrowLeft,
  Image as ImageIcon,
  FileText,
  Link2,
  Phone,
  Video,
  ShieldCheck,
} from 'lucide-react';

interface ContactProfileViewProps {
  profile: Profile;
  messages: Message[];
  isE2eeVerified: boolean;
  onBack: () => void;
  onStartCall: (type: 'audio' | 'video') => void;
}

export default function ContactProfileView({
  profile,
  messages,
  isE2eeVerified,
  onBack,
  onStartCall,
}: ContactProfileViewProps) {
  const [tab, setTab] = useState<'media' | 'docs' | 'links'>('media');

  const activeMessages = messages.filter((m) => !m.deleted_at);
  const mediaMessages = activeMessages.filter(
    (m) => m.message_type === 'image' && m.media_url
  );
  const docMessages = activeMessages.filter(
    (m) =>
      (m.message_type === 'file' ||
        m.message_type === 'audio' ||
        m.message_type === 'video') &&
      m.media_url
  );
  const linkMessages = activeMessages.filter(
    (m) => m.message_type === 'text' && /https?:\/\/\S+/i.test(m.content)
  );

  return (
    <div className="flex-1 flex flex-col h-full bg-[var(--bg-app)] text-[var(--text-primary)] overflow-y-auto">
      <div className="px-4 py-3 bg-[var(--bg-panel)] border-b border-[var(--border-subtle)] flex items-center gap-3 sticky top-0 z-10">
        <button
          onClick={onBack}
          className="p-2 rounded-full text-[var(--text-muted)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)] cursor-pointer"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h2 className="font-semibold text-base">Contact Info</h2>
      </div>

      <div className="max-w-xl w-full mx-auto p-6 space-y-6">
        {/* Profile Header */}
        <div className="flex flex-col items-center text-center bg-[var(--bg-panel)] border border-[var(--border-subtle)] rounded-2xl p-6">
          {profile.avatar_url ? (
            <img
              src={profile.avatar_url}
              alt={profile.display_name}
              className="w-24 h-24 rounded-full object-cover mb-3"
            />
          ) : (
            <div className="w-24 h-24 rounded-full bg-[var(--accent)] flex items-center justify-center text-[var(--accent-text)] text-3xl font-bold mb-3">
              {profile.display_name.charAt(0).toUpperCase()}
            </div>
          )}
          <h3 className="text-xl font-bold">{profile.display_name}</h3>
          <p className="text-sm text-[var(--text-muted)] mt-1">
            {profile.phone || profile.email || 'Dingdong User'}
          </p>
          <p className="text-xs text-[var(--text-muted)] mt-2">
            {profile.status_text}
          </p>

          <div className="mt-3 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[var(--bg-elevated)] text-xs">
            <ShieldCheck
              className={`w-3.5 h-3.5 ${
                isE2eeVerified ? 'text-[#00A884]' : 'text-[var(--text-muted)]'
              }`}
            />
            <span>
              {isE2eeVerified
                ? 'End-to-end encrypted (ECDH P-256)'
                : 'Standard TLS transport'}
            </span>
          </div>

          <div className="flex items-center gap-3 mt-5">
            <button
              onClick={() => onStartCall('audio')}
              className="px-5 py-2.5 rounded-full bg-[var(--bg-elevated)] hover:bg-[var(--accent)] hover:text-[var(--accent-text)] text-sm font-medium flex items-center gap-2 transition cursor-pointer"
            >
              <Phone className="w-4 h-4" /> Audio
            </button>
            <button
              onClick={() => onStartCall('video')}
              className="px-5 py-2.5 rounded-full bg-[var(--bg-elevated)] hover:bg-[var(--accent)] hover:text-[var(--accent-text)] text-sm font-medium flex items-center gap-2 transition cursor-pointer"
            >
              <Video className="w-4 h-4" /> Video
            </button>
          </div>
        </div>

        {/* Media, Docs, Links Tabs */}
        <div className="bg-[var(--bg-panel)] border border-[var(--border-subtle)] rounded-2xl overflow-hidden">
          <div className="flex border-b border-[var(--border-subtle)]">
            <button
              onClick={() => setTab('media')}
              className={`flex-1 py-3 text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer ${
                tab === 'media'
                  ? 'text-[#00A884] border-b-2 border-[#00A884]'
                  : 'text-[var(--text-muted)]'
              }`}
            >
              <ImageIcon className="w-4 h-4" /> Media ({mediaMessages.length})
            </button>
            <button
              onClick={() => setTab('docs')}
              className={`flex-1 py-3 text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer ${
                tab === 'docs'
                  ? 'text-[#00A884] border-b-2 border-[#00A884]'
                  : 'text-[var(--text-muted)]'
              }`}
            >
              <FileText className="w-4 h-4" /> Files ({docMessages.length})
            </button>
            <button
              onClick={() => setTab('links')}
              className={`flex-1 py-3 text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer ${
                tab === 'links'
                  ? 'text-[#00A884] border-b-2 border-[#00A884]'
                  : 'text-[var(--text-muted)]'
              }`}
            >
              <Link2 className="w-4 h-4" /> Links ({linkMessages.length})
            </button>
          </div>

          <div className="p-4">
            {tab === 'media' &&
              (mediaMessages.length === 0 ? (
                <p className="text-xs text-[var(--text-muted)] text-center py-4">
                  No shared media yet.
                </p>
              ) : (
                <div className="grid grid-cols-3 gap-2">
                  {mediaMessages.map((m) => (
                    <a key={m.id} href={m.media_url!} target="_blank" rel="noreferrer">
                      <img
                        src={m.media_url!}
                        alt="Shared"
                        className="w-full h-24 object-cover rounded-lg"
                      />
                    </a>
                  ))}
                </div>
              ))}

            {tab === 'docs' &&
              (docMessages.length === 0 ? (
                <p className="text-xs text-[var(--text-muted)] text-center py-4">
                  No shared files yet.
                </p>
              ) : (
                <div className="space-y-2">
                  {docMessages.map((m) => (
                    <a
                      key={m.id}
                      href={m.media_url!}
                      target="_blank"
                      rel="noreferrer"
                      className="block p-3 rounded-xl bg-[var(--bg-elevated)] text-xs truncate hover:underline"
                    >
                      📄 {m.content || 'Attachment'}
                    </a>
                  ))}
                </div>
              ))}

            {tab === 'links' &&
              (linkMessages.length === 0 ? (
                <p className="text-xs text-[var(--text-muted)] text-center py-4">
                  No shared links yet.
                </p>
              ) : (
                <div className="space-y-2">
                  {linkMessages.map((m) => (
                    <p
                      key={m.id}
                      className="p-3 rounded-xl bg-[var(--bg-elevated)] text-xs text-sky-400 break-all"
                    >
                      {m.content}
                    </p>
                  ))}
                </div>
              ))}
          </div>
        </div>
      </div>
    </div>
  );
}
