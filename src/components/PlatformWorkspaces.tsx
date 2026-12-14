'use client';

import React, { useState } from 'react';
import {
  Gamepad2,
  Users,
  ShoppingBag,
  Megaphone,
  Plus,
  Check,
  TrendingUp,
  Eye,
  MousePointerClick,
} from 'lucide-react';

export function ExploreWorkspace() {
  const [filter, setFilter] = useState<'All' | 'Games' | 'Hangouts' | 'Music'>(
    'All'
  );
  const [joinedId, setJoinedId] = useState<string | null>(null);

  const worlds = [
    {
      id: 'w1',
      name: 'Live Lounge',
      category: 'Hangouts',
      players: 42,
      desc: 'Chill voice & video hangout room with music.',
    },
    {
      id: 'w2',
      name: 'Trivia Arena',
      category: 'Games',
      players: 128,
      desc: 'Fast-paced multiplayer trivia with leaderboard.',
    },
    {
      id: 'w3',
      name: 'Creator Studio',
      category: 'Hangouts',
      players: 19,
      desc: 'Co-working & live feedback for builders.',
    },
    {
      id: 'w4',
      name: 'Lo-Fi Beats Room',
      category: 'Music',
      players: 64,
      desc: '24/7 synced listening room.',
    },
  ];

  const visible =
    filter === 'All' ? worlds : worlds.filter((w) => w.category === filter);

  return (
    <div className="flex-1 flex flex-col h-full bg-[var(--bg-app)] text-[var(--text-primary)] overflow-y-auto p-6">
      <div className="max-w-4xl w-full mx-auto space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-semibold">Explore & Worlds</h2>
            <p className="text-xs text-[var(--text-muted)] mt-0.5">
              Jump into live rooms, games, and public communities.
            </p>
          </div>
          <div className="flex items-center gap-2">
            {(['All', 'Games', 'Hangouts', 'Music'] as const).map((cat) => (
              <button
                key={cat}
                onClick={() => setFilter(cat)}
                className={`px-3 py-1.5 rounded-full text-xs font-medium transition cursor-pointer ${
                  filter === cat
                    ? 'bg-white text-black'
                    : 'bg-[var(--bg-elevated)] text-[var(--text-muted)] hover:text-white'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {visible.map((w) => {
            const joined = joinedId === w.id;
            return (
              <div
                key={w.id}
                className="p-4 rounded-2xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] flex flex-col justify-between gap-4"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] uppercase tracking-wider text-zinc-400 font-semibold">
                      {w.category}
                    </span>
                    <span className="flex items-center gap-1 text-xs text-zinc-400">
                      <Users className="w-3.5 h-3.5" />
                      {w.players} live
                    </span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-xl bg-zinc-800 flex items-center justify-center shrink-0">
                      <Gamepad2 className="w-4 h-4 text-zinc-200" />
                    </div>
                    <h3 className="font-semibold text-sm">{w.name}</h3>
                  </div>
                  <p className="text-xs text-[var(--text-muted)] leading-relaxed">
                    {w.desc}
                  </p>
                </div>
                <button
                  onClick={() => setJoinedId(joined ? null : w.id)}
                  className={`w-full py-2 rounded-xl text-xs font-semibold transition cursor-pointer ${
                    joined
                      ? 'bg-zinc-800 text-white'
                      : 'bg-white text-black hover:bg-zinc-200'
                  }`}
                >
                  {joined ? 'Joined Room' : 'Join World'}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export function ShopWorkspace() {
  const [ownedIds, setOwnedIds] = useState<string[]>([]);

  const items = [
    {
      id: 's1',
      name: 'Pro Creator Pack',
      price: '$4.99',
      desc: 'Custom profile badge, HD uploads, and priority rooms.',
    },
    {
      id: 's2',
      name: 'Custom Server Badge',
      price: '$2.99',
      desc: 'Verified icon for your community server.',
    },
    {
      id: 's3',
      name: 'Soundboard Bundle',
      price: '$1.99',
      desc: '25+ reactions for voice & video lounges.',
    },
    {
      id: 's4',
      name: 'Dark Glass Theme',
      price: '$0.99',
      desc: 'Minimalist monochrome theme pack.',
    },
  ];

  const toggleBuy = (id: string) => {
    setOwnedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  return (
    <div className="flex-1 flex flex-col h-full bg-[var(--bg-app)] text-[var(--text-primary)] overflow-y-auto p-6">
      <div className="max-w-4xl w-full mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-semibold">Digital Shop</h2>
            <p className="text-xs text-[var(--text-muted)] mt-0.5">
              Creator storefronts, server perks, and digital goods.
            </p>
          </div>
          <div className="px-3.5 py-1.5 rounded-full bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-xs font-medium">
            Owned: {ownedIds.length}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {items.map((item) => {
            const owned = ownedIds.includes(item.id);
            return (
              <div
                key={item.id}
                className="p-4 rounded-2xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] flex flex-col justify-between gap-4"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="w-9 h-9 rounded-xl bg-zinc-800 flex items-center justify-center">
                      <ShoppingBag className="w-4 h-4 text-zinc-200" />
                    </div>
                    <span className="text-sm font-semibold">{item.price}</span>
                  </div>
                  <h3 className="font-semibold text-sm">{item.name}</h3>
                  <p className="text-xs text-[var(--text-muted)] leading-relaxed">
                    {item.desc}
                  </p>
                </div>
                <button
                  onClick={() => toggleBuy(item.id)}
                  className={`w-full py-2 rounded-xl text-xs font-semibold transition flex items-center justify-center gap-1.5 cursor-pointer ${
                    owned
                      ? 'bg-zinc-800 text-white'
                      : 'bg-white text-black hover:bg-zinc-200'
                  }`}
                >
                  {owned && <Check className="w-3.5 h-3.5" />}
                  <span>{owned ? 'Owned' : 'Get Item'}</span>
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export function BusinessWorkspace() {
  const [campaigns, setCampaigns] = useState([
    {
      id: 'c1',
      name: 'Launch Week Promo',
      status: 'Active',
      impressions: '12.4K',
      clicks: '840',
    },
  ]);
  const [name, setName] = useState('');
  const [creating, setCreating] = useState(false);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setCampaigns((prev) => [
      {
        id: `c-${Date.now()}`,
        name: name.trim(),
        status: 'Active',
        impressions: '0',
        clicks: '0',
      },
      ...prev,
    ]);
    setName('');
    setCreating(false);
  };

  return (
    <div className="flex-1 flex flex-col h-full bg-[var(--bg-app)] text-[var(--text-primary)] overflow-y-auto p-6">
      <div className="max-w-4xl w-full mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-semibold">Business & Ads</h2>
            <p className="text-xs text-[var(--text-muted)] mt-0.5">
              Promote posts, manage storefronts, and track performance.
            </p>
          </div>
          <button
            onClick={() => setCreating((v) => !v)}
            className="px-4 py-2 rounded-full bg-white text-black text-xs font-semibold hover:bg-zinc-200 transition flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>New Campaign</span>
          </button>
        </div>

        {creating && (
          <form
            onSubmit={handleCreate}
            className="p-4 rounded-2xl bg-[var(--bg-elevated)] border border-zinc-800 flex gap-2"
          >
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Campaign name..."
              className="flex-1 px-3.5 py-2 rounded-xl bg-zinc-900 border border-zinc-800 text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:border-zinc-500"
              required
            />
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-white text-black text-xs font-semibold hover:bg-zinc-200 cursor-pointer"
            >
              Launch
            </button>
          </form>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="p-4 rounded-2xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)]">
            <div className="flex items-center gap-2 text-xs text-[var(--text-muted)]">
              <Eye className="w-4 h-4" />
              Impressions
            </div>
            <div className="text-2xl font-semibold mt-2">12.4K</div>
          </div>
          <div className="p-4 rounded-2xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)]">
            <div className="flex items-center gap-2 text-xs text-[var(--text-muted)]">
              <MousePointerClick className="w-4 h-4" />
              Clicks
            </div>
            <div className="text-2xl font-semibold mt-2">840</div>
          </div>
          <div className="p-4 rounded-2xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)]">
            <div className="flex items-center gap-2 text-xs text-[var(--text-muted)]">
              <TrendingUp className="w-4 h-4" />
              CTR
            </div>
            <div className="text-2xl font-semibold mt-2">6.7%</div>
          </div>
        </div>

        <div className="space-y-2.5">
          {campaigns.map((c) => (
            <div
              key={c.id}
              className="p-4 rounded-2xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] flex items-center justify-between"
            >
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-zinc-800 flex items-center justify-center">
                  <Megaphone className="w-4 h-4 text-zinc-200" />
                </div>
                <div>
                  <div className="text-sm font-semibold">{c.name}</div>
                  <div className="text-xs text-[var(--text-muted)]">
                    {c.impressions} impressions · {c.clicks} clicks
                  </div>
                </div>
              </div>
              <span className="px-2.5 py-1 rounded-full bg-zinc-800 text-xs font-medium">
                {c.status}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
