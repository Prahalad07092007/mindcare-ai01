'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Bot, PhoneCall, Send, ShieldAlert, Volume2 } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { SetupNotice } from '@/components/SetupNotice';

interface ChatMsg {
  role: 'user' | 'model';
  text: string;
}

const QUICK_PROMPTS = [
  'Guide me through a 2-minute box breathing exercise',
  'Suggest a 5-4-3-2-1 grounding technique for stress',
  'Give me 3 gentle sleep hygiene tips for tonight',
  'Share a calming journaling prompt',
];

export default function AIChatbotPage() {
  const { language } = useApp();
  const [messages, setMessages] = useState<ChatMsg[]>([
    {
      role: 'model',
      text: 'Hello! I am the MindCare Wellness Assistant. I am here to share grounding exercises, mindfulness ideas, sleep education, and helpline information. Please remember I am an AI wellness guide—not a doctor or therapist.',
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [missingConfig, setMissingConfig] = useState<string[] | null>(null);
  const [crisisBanner, setCrisisBanner] = useState<string | null>(null);

  function speakText(text: string) {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = language === 'kn' ? 'kn-IN' : language === 'hi' ? 'hi-IN' : 'en-IN';
    window.speechSynthesis.speak(utter);
  }

  async function sendMessage(textToSend: string) {
    const trimmed = textToSend.trim();
    if (!trimmed) return;
    setInput('');
    const nextHistory = [...messages, { role: 'user' as const, text: trimmed }];
    setMessages(nextHistory);
    setLoading(true);

    try {
      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          module: 'chatbot',
          language,
          message: trimmed,
          history: messages.slice(-8),
        }),
      });
      const data = await res.json();

      if (data.crisisCheck?.safetyBanner) {
        setCrisisBanner(data.crisisCheck.safetyBanner);
      }

      if (data.configured === false) {
        setMissingConfig(data.missingEnv || ['GEMINI_API_KEY']);
        setMessages((prev) => [
          ...prev,
          {
            role: 'model',
            text: `AI Provider Notice: ${data.error}`,
          },
        ]);
        return;
      }

      setMessages((prev) => [
        ...prev,
        {
          role: 'model',
          text: data.reply || data.error || 'Unable to reply right now.',
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        { role: 'model', text: 'Network error communicating with MindCare AI.' },
      ]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-5">
      <div className="space-y-1">
        <h1 className="text-2xl sm:text-3xl font-bold flex items-center gap-2">
          <Bot className="w-7 h-7 text-brand-600" /> AI Mental Wellness Chatbot
        </h1>
        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
          Educational & supportive wellness companion (English, ಕನ್ನಡ, हिन्दी). Not a substitute for a qualified doctor or therapist.
        </p>
      </div>

      {missingConfig && (
        <SetupNotice
          title="Google Gemini API Key Required"
          message="Add GEMINI_API_KEY in .env.local to activate live AI responses. MindCare never simulates or fakes AI replies."
          missingEnv={missingConfig}
        />
      )}

      {crisisBanner && (
        <div className="rounded-2xl border border-rose-300 bg-rose-50 dark:bg-rose-950/50 p-4 space-y-2 text-rose-900 dark:text-rose-100">
          <div className="flex items-center gap-2 font-bold text-sm">
            <ShieldAlert className="w-5 h-5 text-rose-600" /> Immediate Human Support Recommended
          </div>
          <p className="text-xs sm:text-sm">{crisisBanner}</p>
          <div className="flex flex-wrap gap-2">
            <a href="tel:14416" className="inline-flex items-center gap-1 rounded-lg bg-rose-600 text-white px-3 py-1.5 text-xs font-semibold">
              <PhoneCall className="w-3.5 h-3.5" /> Call Tele-MANAS 14416
            </a>
            <a href="tel:112" className="inline-flex items-center gap-1 rounded-lg bg-white text-rose-700 border border-rose-300 px-3 py-1.5 text-xs font-semibold">
              Call 112
            </a>
            <Link href="/emergency" className="text-xs font-semibold underline self-center">
              View All Emergency Resources
            </Link>
          </div>
        </div>
      )}

      {/* Quick Prompts */}
      <div className="flex flex-wrap gap-2">
        {QUICK_PROMPTS.map((q) => (
          <button
            key={q}
            type="button"
            onClick={() => sendMessage(q)}
            className="rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs hover:border-brand-500 transition"
          >
            {q}
          </button>
        ))}
      </div>

      {/* Chat Window */}
      <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-soft flex flex-col h-[480px]">
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {messages.map((m, idx) => (
            <div key={idx} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div
                className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm whitespace-pre-line ${
                  m.role === 'user'
                    ? 'bg-brand-600 text-white'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-100'
                }`}
              >
                {m.text}
                {m.role === 'model' && (
                  <button
                    type="button"
                    onClick={() => speakText(m.text)}
                    aria-label="Listen to response"
                    className="block mt-2 text-[11px] opacity-70 hover:opacity-100 inline-flex items-center gap-1"
                  >
                    <Volume2 className="w-3 h-3" /> Read aloud
                  </button>
                )}
              </div>
            </div>
          ))}
          {loading && <div className="text-xs text-slate-400">MindCare AI is thinking...</div>}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendMessage(input);
          }}
          className="border-t border-slate-200 dark:border-slate-800 p-3 flex gap-2"
        >
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Share what's on your mind or ask a wellness question..."
            className="flex-1 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            className="rounded-xl bg-brand-600 hover:bg-brand-700 disabled:opacity-50 text-white px-4 py-2.5 text-sm font-semibold inline-flex items-center gap-1.5"
          >
            <Send className="w-4 h-4" /> Send
          </button>
        </form>
      </div>
    </div>
  );
}
