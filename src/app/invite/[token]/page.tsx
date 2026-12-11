'use client';

import React, { Suspense, useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { auth } from '@/lib/firebase';
import { Loader2, Users, CheckCircle2, AlertCircle } from 'lucide-react';

function InviteJoinContent() {
  const params = useParams<{ token: string }>();
  const router = useRouter();
  const [status, setStatus] = useState<'loading' | 'joined' | 'error'>('loading');
  const [message, setMessage] = useState('Joining group...');

  useEffect(() => {
    const joinGroup = async () => {
      try {
        // Check current user from Supabase or Firebase
        const { data: supaSession } = await supabase.auth.getSession();
        const userId =
          supaSession.session?.user?.id || auth?.currentUser?.uid;

        if (!userId) {
          setStatus('error');
          setMessage('Please sign in to Dingdong first, then open this invite link again.');
          return;
        }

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
      }
    };

    joinGroup();
  }, [params.token, router]);

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4 text-slate-100">
      <div className="max-w-sm w-full bg-slate-900 border border-slate-800 rounded-2xl p-8 text-center space-y-4">
        <div className="w-14 h-14 mx-auto rounded-2xl bg-emerald-500/20 flex items-center justify-center">
          {status === 'loading' && (
            <Loader2 className="w-7 h-7 text-emerald-400 animate-spin" />
          )}
          {status === 'joined' && (
            <CheckCircle2 className="w-7 h-7 text-emerald-400" />
          )}
          {status === 'error' && (
            <AlertCircle className="w-7 h-7 text-red-400" />
          )}
        </div>
        <div className="flex items-center justify-center gap-2 text-lg font-semibold">
          <Users className="w-5 h-5 text-emerald-400" />
          <span>Dingdong Group Invite</span>
        </div>
        <p className="text-sm text-slate-400">{message}</p>
        {status === 'error' && (
          <button
            onClick={() => router.push('/')}
            className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold cursor-pointer"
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
        <div className="min-h-screen bg-slate-950 flex items-center justify-center text-emerald-400">
          <Loader2 className="w-8 h-8 animate-spin" />
        </div>
      }
    >
      <InviteJoinContent />
    </Suspense>
  );
}
