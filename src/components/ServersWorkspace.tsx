'use client';

import React, { useState } from 'react';
import {
  Hash,
  Volume2,
  ArrowBigUp,
  MessageSquare,
  Plus,
  Send,
  Sparkles,
} from 'lucide-react';

interface Post {
  id: string;
  author: string;
  channel: string;
  title: string;
  body: string;
  upvotes: number;
  upvoted: boolean;
  comments: number;
  time: string;
}

const INITIAL_POSTS: Post[] = [
  {
    id: 'p1',
    author: 'Pavan',
    channel: 'threads',
    title: 'Welcome to Dingdong Servers — Discord channels + Reddit threads',
    body: 'Drop ideas, vote on features, or hop into a channel to chat in real time.',
    upvotes: 24,
    upvoted: false,
    comments: 5,
    time: '2h ago',
  },
  {
    id: 'p2',
    author: 'Alex',
    channel: 'general',
    title: 'Weekly community showcase is live!',
    body: 'Share what you are building this week—worlds, digital shop items, or bots.',
    upvotes: 18,
    upvoted: true,
    comments: 3,
    time: '5h ago',
  },
];

interface ServersWorkspaceProps {
  serverName?: string;
  currentUserName: string;
}

export default function ServersWorkspace({
  serverName = 'Design & Builders',
  currentUserName,
}: ServersWorkspaceProps) {
  const [activeChannel, setActiveChannel] = useState('threads');
  const [posts, setPosts] = useState<Post[]>(INITIAL_POSTS);
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [composing, setComposing] = useState(false);

  const channels = [
    { id: 'general', label: 'general', type: 'text' },
    { id: 'announcements', label: 'announcements', type: 'text' },
    { id: 'threads', label: 'threads', type: 'forum' },
    { id: 'voice-lounge', label: 'Voice Lounge', type: 'voice' },
  ];

  const toggleUpvote = (id: string) => {
    setPosts((prev) =>
      prev.map((p) =>
        p.id === id
          ? {
              ...p,
              upvoted: !p.upvoted,
              upvotes: p.upvoted ? p.upvotes - 1 : p.upvotes + 1,
            }
          : p
      )
    );
  };

  const handleCreatePost = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const newPost: Post = {
      id: `p-${Date.now()}`,
      author: currentUserName,
      channel: activeChannel,
      title: title.trim(),
      body: body.trim(),
      upvotes: 1,
      upvoted: true,
      comments: 0,
      time: 'Just now',
    };
    setPosts((prev) => [newPost, ...prev]);
    setTitle('');
    setBody('');
    setComposing(false);
  };

  return (
    <div className="flex-1 flex h-full bg-[var(--bg-app)] text-[var(--text-primary)] overflow-hidden">
      {/* Channels Column */}
      <div className="hidden lg:flex w-56 border-r border-[var(--border-subtle)] bg-[var(--bg-sidebar)] flex-col p-3 shrink-0">
        <div className="px-2 py-2 border-b border-[var(--border-subtle)] mb-2">
          <div className="text-sm font-semibold truncate">{serverName}</div>
          <div className="text-[11px] text-[var(--text-muted)]">
            Community Server
          </div>
        </div>
        <div className="space-y-1">
          {channels.map((ch) => {
            const active = activeChannel === ch.id;
            return (
              <button
                key={ch.id}
                onClick={() => setActiveChannel(ch.id)}
                className={`w-full flex items-center gap-2 px-2.5 py-2 rounded-xl text-xs font-medium transition cursor-pointer ${
                  active
                    ? 'bg-zinc-800 text-white'
                    : 'text-[var(--text-muted)] hover:bg-[var(--bg-hover)] hover:text-white'
                }`}
              >
                {ch.type === 'voice' ? (
                  <Volume2 className="w-4 h-4 shrink-0" />
                ) : (
                  <Hash className="w-4 h-4 shrink-0" />
                )}
                <span className="truncate">{ch.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Feed / Channel Area */}
      <div className="flex-1 flex flex-col h-full overflow-hidden">
        <div className="px-6 py-3.5 border-b border-[var(--border-subtle)] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Hash className="w-4 h-4 text-zinc-400" />
            <span className="font-semibold text-sm">{activeChannel}</span>
          </div>
          <button
            onClick={() => setComposing((v) => !v)}
            className="px-3.5 py-1.5 rounded-full bg-white text-black text-xs font-semibold hover:bg-zinc-200 transition flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>New Post</span>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-4 max-w-3xl w-full mx-auto">
          {composing && (
            <form
              onSubmit={handleCreatePost}
              className="p-4 rounded-2xl bg-[var(--bg-elevated)] border border-zinc-800 space-y-3"
            >
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Post title..."
                className="w-full px-3.5 py-2 rounded-xl bg-zinc-900 border border-zinc-800 text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:border-zinc-500"
                required
              />
              <textarea
                value={body}
                onChange={(e) => setBody(e.target.value)}
                placeholder="Write your thread or update..."
                rows={3}
                className="w-full px-3.5 py-2 rounded-xl bg-zinc-900 border border-zinc-800 text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:border-zinc-500 resize-none"
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setComposing(false)}
                  className="px-3.5 py-1.5 rounded-full text-xs text-zinc-400 hover:text-white cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded-full bg-white text-black text-xs font-semibold hover:bg-zinc-200 flex items-center gap-1.5 cursor-pointer"
                >
                  <Send className="w-3 h-3" />
                  <span>Publish</span>
                </button>
              </div>
            </form>
          )}

          {posts.map((post) => (
            <div
              key={post.id}
              className="p-4 rounded-2xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] flex gap-3.5"
            >
              <button
                onClick={() => toggleUpvote(post.id)}
                className={`flex flex-col items-center justify-center px-2.5 py-1.5 rounded-xl border transition h-fit cursor-pointer ${
                  post.upvoted
                    ? 'bg-white text-black border-white'
                    : 'bg-zinc-900 text-zinc-400 border-zinc-800 hover:text-white'
                }`}
              >
                <ArrowBigUp className="w-4 h-4" />
                <span className="text-xs font-semibold">{post.upvotes}</span>
              </button>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 text-[11px] text-[var(--text-muted)]">
                  <span className="font-medium text-zinc-300">
                    {post.author}
                  </span>
                  <span>·</span>
                  <span>#{post.channel}</span>
                  <span>·</span>
                  <span>{post.time}</span>
                </div>
                <h3 className="text-sm font-semibold text-white mt-1">
                  {post.title}
                </h3>
                {post.body && (
                  <p className="text-xs text-zinc-400 mt-1 leading-relaxed">
                    {post.body}
                  </p>
                )}
                <div className="flex items-center gap-3 mt-3 text-xs text-zinc-500">
                  <span className="flex items-center gap-1">
                    <MessageSquare className="w-3.5 h-3.5" />
                    {post.comments} comments
                  </span>
                  <span className="flex items-center gap-1">
                    <Sparkles className="w-3.5 h-3.5" />
                    Thread
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
