'use client';

import React, { Suspense, useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
<<<<<<< HEAD
import { onAuthStateChanged, type User as FirebaseUser } from 'firebase/auth';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';
import { auth, isFirebaseConfigured } from '@/lib/firebase';
import { ensureSupabaseSession } from '@/lib/authBridge';
import { Loader2, Users, CheckCircle2, AlertCircle } from 'lucide-react';

async function resolveCurrentUserId(): Promise<string | null> {
  const { data: supaSession } = await supabase.auth.getSession();
  if (supaSession.session?.user?.id) {
    return supaSession.session.user.id;
  }

  if (!isFirebaseConfigured || !auth) return null;

  const fbUser = await new Promise<FirebaseUser | null>((resolve) => {
    if (auth!.currentUser) {
      resolve(auth!.currentUser);
      return;
    }
    const unsub = onAuthStateChanged(auth!, (user) => {
      unsub();
      resolve(user);
    });
  });

  if (!fbUser) return null;
  await ensureSupabaseSession(fbUser);
  return fbUser.uid;
}

=======
import { supabase } from '@/lib/supabase';
import { auth } from '@/lib/firebase';
import { Loader2, Users, CheckCircle2, AlertCircle } from 'lucide-react';

>>>>>>> 61b2972b448ac5a9c065bd4be3a30a90d050db59
function InviteJoinContent() {
  const params = useParams<{ token: string }>();
  const router = useRouter();
  const [status, setStatus] = useState<'loading' | 'joined' | 'error'>('loading');
  const [message, setMessage] = useState('Joining group...');

  useEffect(() => {
<<<<<<< HEAD
    let cancelled = false;

    const joinGroup = async () => {
      try {
        if (!isSupabaseConfigured) {
          throw new Error('Supabase is not configured');
        }

        const userId = await resolveCurrentUserId();
        if (cancelled) return;
=======
    const joinGroup = async () => {
      try {
        // Check current user from Supabase or Firebase
        const { data: supaSession } = await supabase.auth.getSession();
        const userId =
          supaSession.session?.user?.id || auth?.currentUser?.uid;
>>>>>>> 61b2972b448ac5a9c065bd4be3a30a90d050db59

        if (!userId) {
          setStatus('error');
          setMessage('Please sign in to Dingdong first, then open this invite link again.');
          return;
        }

<<<<<<< HEAD
        const { data: chatId, error: joinErr } = await supabase.rpc(
          'join_group_by_invite',
          { invite_token: params.token }
        );

        if (joinErr || !chatId) {
          setStatus('error');
          setMessage(
            joinErr?.message || 'This invite link is invalid or has expired.'
          );
          return;
        }

        const { data: profile } = await supabase
          .from('profiles')
          .select('display_name')
          .eq('id', userId)
          .maybeSingle();

        await supabase.from('messages').insert({
          chat_id: chatId,
          sender_id: userId,
          content: `${profile?.display_name || 'Someone'} joined via invite link`,
          message_type: 'system',
        });

        if (cancelled) return;
        setStatus('joined');
        setMessage('You have joined the group! Redirecting...');
        setTimeout(() => router.push('/'), 1200);
      } catch (err) {
        if (cancelled) return;
        console.error(err);
        setStatus('error');
        setMessage('Could not join group. Please check the link or sign in again.');
=======
        const { data: invite, error: inviteErr } = await supabase
          .from('group_invites')
          .select('chat_id')
          .eq('token', params.token)
          .single();

        if (inviteErr || !invite) {
          setStatus('error');
          setMessage('This invite link is invalid or has expired.');
          return;
        }

        const { error: joinErr } = await supabase.from('chat_members').upsert(
          {
            chat_id: invite.chat_id,
            user_id: userId,
            role: 'member',
          },
          { onConflict: 'chat_id,user_id' }
        );

        if (joinErr) throw joinErr;

        setStatus('joined');
        setMessage('You have joined the group! Redirecting...');
        setTimeout(() => router.push('/'), 1500);
      } catch (err) {
        console.error(err);
        setStatus('error');
        setMessage('Could not join group. Please try again.');
>>>>>>> 61b2972b448ac5a9c065bd4be3a30a90d050db59
      }
    };

    joinGroup();
<<<<<<< HEAD
    return () => {
      cancelled = true;
    };
  }, [params.token, router]);

  return (
    <div className="min-h-screen bg-[#0B0D12] flex items-center justify-center p-4 text-slate-100">
      <div className="max-w-sm w-full bg-[#16181F] border border-[#232631] rounded-2xl p-8 text-center space-y-4">
        <div className="w-14 h-14 mx-auto rounded-2xl bg-[#232631] flex items-center justify-center">
=======
  }, [params.token, router]);

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4 text-slate-100">
      <div className="max-w-sm w-full bg-slate-900 border border-slate-800 rounded-2xl p-8 text-center space-y-4">
        <div className="w-14 h-14 mx-auto rounded-2xl bg-zinc-800 flex items-center justify-center">
>>>>>>> 61b2972b448ac5a9c065bd4be3a30a90d050db59
          {status === 'loading' && (
            <Loader2 className="w-7 h-7 text-white animate-spin" />
          )}
          {status === 'joined' && (
<<<<<<< HEAD
            <CheckCircle2 className="w-7 h-7 text-[#00A884]" />
=======
            <CheckCircle2 className="w-7 h-7 text-white" />
>>>>>>> 61b2972b448ac5a9c065bd4be3a30a90d050db59
          )}
          {status === 'error' && (
            <AlertCircle className="w-7 h-7 text-red-400" />
          )}
        </div>
        <div className="flex items-center justify-center gap-2 text-lg font-semibold">
          <Users className="w-5 h-5 text-white" />
          <span>Dingdong Group Invite</span>
        </div>
<<<<<<< HEAD
        <p className="text-sm text-zinc-400">{message}</p>
        {status === 'error' && (
          <button
            onClick={() => router.push('/')}
            className="w-full py-2.5 rounded-xl bg-white hover:bg-zinc-200 text-black text-sm font-semibold cursor-pointer transition"
=======
        <p className="text-sm text-slate-400">{message}</p>
        {status === 'error' && (
          <button
            onClick={() => router.push('/')}
            className="w-full py-2.5 rounded-xl bg-white text-black hover:bg-zinc-200 text-white text-sm font-semibold cursor-pointer"
>>>>>>> 61b2972b448ac5a9c065bd4be3a30a90d050db59
          >
            Go to Dingdong
          </button>
        )}
      </div>
    </div>
  );
}

export default function InviteJoinPage() {
  return (
    <Suspense
      fallback={
<<<<<<< HEAD
        <div className="min-h-screen bg-[#0B0D12] flex items-center justify-center text-white">
=======
        <div className="min-h-screen bg-slate-950 flex items-center justify-center text-white">
>>>>>>> 61b2972b448ac5a9c065bd4be3a30a90d050db59
          <Loader2 className="w-8 h-8 animate-spin" />
        </div>
      }
    >
      <InviteJoinContent />
    </Suspense>
  );
}
