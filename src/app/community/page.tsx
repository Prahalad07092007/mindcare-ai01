'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { Flag, Heart, MessageSquare, ShieldAlert, Users } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { SetupNotice } from '@/components/SetupNotice';

interface PostItem {
  id: string;
  anonymous_alias: string;
  topic: string;
  title: string;
  content: string;
  support_count: number;
  created_at: string;
}

interface CommentItem {
  id: string;
  post_id: string;
  anonymous_alias: string;
  content: string;
  created_at: string;
}

export default function CommunitySupportPage() {
  const { user, pushToast, supabaseConfigured } = useApp();
  const [posts, setPosts] = useState<PostItem[]>([]);
  const [comments, setComments] = useState<CommentItem[]>([]);
  const [alias, setAlias] = useState('GentleOak');
  const [topic, setTopic] = useState<'general' | 'stress' | 'sleep' | 'anxiety' | 'gratitude' | 'encouragement'>('encouragement');
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [commentText, setCommentText] = useState<Record<string, string>>({});

  const loadCommunity = useCallback(async () => {
    const res = await fetch('/api/community');
    const d = await res.json();
    setPosts(d.posts || []);
    setComments(d.comments || []);
  }, []);

  useEffect(() => {
    loadCommunity();
  }, [loadCommunity]);

  async function createPost(e: React.FormEvent) {
    e.preventDefault();
    if (!user) {
      pushToast('info', 'Sign in to post anonymously.');
      return;
    }
    const res = await fetch('/api/community', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'create_post',
        anonymousAlias: alias,
        topic,
        title,
        content,
      }),
    });
    if (res.ok) {
      setTitle('');
      setContent('');
      pushToast('success', 'Posted anonymously to Community Support.');
      loadCommunity();
    } else {
      const d = await res.json();
      pushToast('error', d.error || 'Could not publish post.');
    }
  }

  async function reactSupport(postId: string) {
    if (!user) {
      pushToast('info', 'Sign in to send supportive reactions.');
      return;
    }
    await fetch('/api/community', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'react_support', postId }),
    });
    loadCommunity();
  }

  async function addComment(postId: string) {
    if (!user) {
      pushToast('info', 'Sign in to reply.');
      return;
    }
    const text = (commentText[postId] || '').trim();
    if (!text) return;
    const res = await fetch('/api/community', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'create_comment', postId, anonymousAlias: alias, content: text }),
    });
    if (res.ok) {
      setCommentText((prev) => ({ ...prev, [postId]: '' }));
      loadCommunity();
    }
  }

  async function reportPost(postId: string) {
    if (!user) {
      pushToast('info', 'Sign in to report content for moderation.');
      return;
    }
    const reason = prompt('Reason for reporting this post to MindCare moderators:');
    if (!reason) return;
    const res = await fetch('/api/community', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'report', postId, reason }),
    });
    if (res.ok) pushToast('success', 'Report submitted to moderators.');
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 space-y-6">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold flex items-center gap-2">
          <Users className="w-7 h-7 text-tealcare-600" /> Community Support
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          Share encouragement anonymously—your account email and real identity are never displayed publicly.
        </p>
      </div>

      <div className="rounded-2xl border border-amber-300 bg-amber-50 dark:bg-amber-950/30 p-4 flex items-start gap-3 text-xs text-amber-950 dark:text-amber-200">
        <ShieldAlert className="w-5 h-5 text-amber-600 shrink-0" />
        <span>
          <strong>Community Guidelines:</strong> Be kind, avoid medical advice or triggering details, and respect anonymity. This community is peer encouragement—<strong>not</strong> an emergency service or substitute for professional care. For urgent help, call <Link href="/emergency" className="underline font-semibold">14416 or 112</Link>.
        </span>
      </div>

      {!supabaseConfigured && (
        <SetupNotice
          title="Supabase Setup Required for Live Community"
          message="Configure Supabase in .env.local to post, comment, and moderate community threads."
        />
      )}

      <form onSubmit={createPost} className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-3 shadow-card">
        <h2 className="text-base font-bold">Share an Anonymous Post</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <input
            required
            value={alias}
            onChange={(e) => setAlias(e.target.value)}
            placeholder="Anonymous alias"
            className="rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
          />
          <select
            value={topic}
            onChange={(e) => setTopic(e.target.value as typeof topic)}
            className="rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
          >
            <option value="encouragement">Encouragement</option>
            <option value="gratitude">Gratitude</option>
            <option value="stress">Stress</option>
            <option value="sleep">Sleep</option>
            <option value="anxiety">Anxiety</option>
            <option value="general">General</option>
          </select>
          <input
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Post title"
            className="rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
          />
        </div>
        <textarea
          required
          rows={3}
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Share something supportive or ask how others unwind..."
          className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 p-3 text-sm"
        />
        <button type="submit" className="rounded-xl bg-tealcare-600 text-white px-5 py-2 text-xs font-semibold">
          Post Anonymously
        </button>
      </form>

      <div className="space-y-4">
        {posts.map((post) => {
          const postComments = comments.filter((c) => c.post_id === post.id);
          return (
            <div key={post.id} className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3">
              <div className="flex items-start justify-between">
                <div>
                  <span className="text-xs font-semibold text-tealcare-600 uppercase">{post.topic}</span>
                  <h3 className="text-lg font-bold">{post.title}</h3>
                  <p className="text-xs text-slate-500">By {post.anonymous_alias} • {new Date(post.created_at).toLocaleDateString()}</p>
                </div>
                <button type="button" onClick={() => reportPost(post.id)} className="text-xs text-slate-400 hover:text-rose-600 inline-flex items-center gap-1">
                  <Flag className="w-3.5 h-3.5" /> Report
                </button>
              </div>
              <p className="text-sm text-slate-700 dark:text-slate-300">{post.content}</p>
              <div className="flex items-center gap-4 pt-2 border-t border-slate-100 dark:border-slate-800 text-xs">
                <button type="button" onClick={() => reactSupport(post.id)} className="inline-flex items-center gap-1 text-rose-600 font-semibold">
                  <Heart className="w-4 h-4" /> Support ({post.support_count})
                </button>
                <span className="inline-flex items-center gap-1 text-slate-500">
                  <MessageSquare className="w-4 h-4" /> {postComments.length} Replies
                </span>
              </div>

              {postComments.length > 0 && (
                <div className="pl-4 border-l-2 border-slate-200 dark:border-slate-700 space-y-2 text-xs">
                  {postComments.map((c) => (
                    <div key={c.id}>
                      <span className="font-semibold">{c.anonymous_alias}: </span>
                      <span className="text-slate-600 dark:text-slate-300">{c.content}</span>
                    </div>
                  ))}
                </div>
              )}

              <div className="flex gap-2">
                <input
                  value={commentText[post.id] || ''}
                  onChange={(e) => setCommentText((prev) => ({ ...prev, [post.id]: e.target.value }))}
                  placeholder="Write a supportive reply..."
                  className="flex-1 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-1.5 text-xs"
                />
                <button type="button" onClick={() => addComment(post.id)} className="rounded-xl bg-slate-900 dark:bg-slate-800 text-white px-3 py-1.5 text-xs font-semibold">
                  Reply
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
