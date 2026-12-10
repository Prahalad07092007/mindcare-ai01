'use client';

import React, { useRef, useState } from 'react';
import { Mic, ShieldCheck, Sparkles, Square } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { SetupNotice } from '@/components/SetupNotice';

export default function VoiceWellnessAssessmentPage() {
  const { language, pushToast } = useApp();
  const [recording, setRecording] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [moodScore, setMoodScore] = useState(6);
  const [stressScore, setStressScore] = useState(5);
  const [sleepHours, setSleepHours] = useState('7');
  const [consentSave, setConsentSave] = useState(true);
  const [audioBase64, setAudioBase64] = useState<string | null>(null);
  const [audioMime, setAudioMime] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [summary, setSummary] = useState<string | null>(null);
  const [missingEnv, setMissingEnv] = useState<string[] | null>(null);

  const recognitionRef = useRef<{ stop: () => void } | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);

  async function startVoiceCapture() {
    setSummary(null);
    setAudioBase64(null);

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      const chunks: BlobPart[] = [];
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunks.push(e.data);
      };
      recorder.onstop = () => {
        const blob = new Blob(chunks, { type: recorder.mimeType || 'audio/webm' });
        setAudioMime(blob.type);
        const reader = new FileReader();
        reader.onloadend = () => {
          const result = String(reader.result || '');
          const base64 = result.split(',')[1] || null;
          setAudioBase64(base64);
        };
        reader.readAsDataURL(blob);
        stream.getTracks().forEach((t) => t.stop());
      };
      recorder.start();
      recorderRef.current = recorder;

      // Also attempt Web Speech API live transcription if supported in browser
      const win = window as unknown as {
        SpeechRecognition?: new () => {
          lang: string;
          continuous: boolean;
          interimResults: boolean;
          onresult: (ev: { results: ArrayLike<{ 0: { transcript: string } }> }) => void;
          start: () => void;
          stop: () => void;
        };
        webkitSpeechRecognition?: new () => {
          lang: string;
          continuous: boolean;
          interimResults: boolean;
          onresult: (ev: { results: ArrayLike<{ 0: { transcript: string } }> }) => void;
          start: () => void;
          stop: () => void;
        };
      };
      const SpeechRec = win.SpeechRecognition || win.webkitSpeechRecognition;
      if (SpeechRec) {
        const rec = new SpeechRec();
        rec.lang = language === 'kn' ? 'kn-IN' : language === 'hi' ? 'hi-IN' : 'en-IN';
        rec.continuous = true;
        rec.interimResults = true;
        rec.onresult = (ev) => {
          let text = '';
          for (let i = 0; i < ev.results.length; i++) {
            text += ev.results[i][0].transcript + ' ';
          }
          setTranscript(text.trim());
        };
        rec.start();
        recognitionRef.current = rec;
      }

      setRecording(true);
      pushToast('info', 'Microphone active. Speak naturally, then click Stop to review your transcript.');
    } catch {
      pushToast('error', 'Microphone permission denied or unavailable.');
    }
  }

  function stopVoiceCapture() {
    recognitionRef.current?.stop();
    recorderRef.current?.stop();
    setRecording(false);
  }

  async function submitAssessment(e: React.FormEvent) {
    e.preventDefault();
    if (!transcript.trim() && !audioBase64) {
      pushToast('error', 'Please record your voice or enter your self-reflection transcript first.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          module: 'voice_assessment',
          language,
          message:
            transcript.trim() ||
            'Please transcribe the attached spoken wellness reflection and provide gentle educational wellness suggestions.',
          audioBase64: audioBase64 || undefined,
          audioMimeType: audioMime || undefined,
          saveToHistory: consentSave,
          contextData: {
            moodScore,
            stressScore,
            sleepHours: Number(sleepHours),
          },
        }),
      });
      const data = await res.json();
      if (data.configured === false) {
        setMissingEnv(data.missingEnv || ['GEMINI_API_KEY']);
        pushToast('error', data.error);
        return;
      }
      if (!res.ok) {
        pushToast('error', data.error || 'Could not generate assessment.');
        return;
      }
      setSummary(data.reply);
      pushToast('success', 'Wellness summary generated.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 space-y-6">
      <div className="space-y-2">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-tealcare-50 dark:bg-tealcare-950/60 text-tealcare-700 dark:text-tealcare-300 px-3 py-1 text-xs font-semibold">
          <ShieldCheck className="w-4 h-4" /> Non-Diagnostic Self-Reflection Tool
        </span>
        <h1 className="text-3xl font-bold">AI Voice Wellness Assessment</h1>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          Speak in English, Kannada, or Hindi, review and edit your transcript, and combine it with self-reported mood, stress, and sleep questions. MindCare never diagnoses from voice pitch, accent, speed, or tone.
        </p>
      </div>

      {missingEnv && (
        <SetupNotice
          title="Gemini Multimodal AI Configuration Needed"
          message="Add GEMINI_API_KEY in .env.local to transcribe audio and generate personalized educational wellness summaries."
          missingEnv={missingEnv}
        />
      )}

      <form
        onSubmit={submitAssessment}
        className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8 shadow-soft space-y-6"
      >
        <div className="flex flex-wrap items-center gap-3">
          {!recording ? (
            <button
              type="button"
              onClick={startVoiceCapture}
              className="inline-flex items-center gap-2 rounded-xl bg-brand-600 hover:bg-brand-700 text-white px-5 py-2.5 text-sm font-semibold"
            >
              <Mic className="w-4 h-4" /> Record Voice Reflection
            </button>
          ) : (
            <button
              type="button"
              onClick={stopVoiceCapture}
              className="inline-flex items-center gap-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white px-5 py-2.5 text-sm font-semibold animate-pulse"
            >
              <Square className="w-4 h-4" /> Stop Recording
            </button>
          )}
          {audioBase64 && <span className="text-xs text-tealcare-600 font-medium">Audio clip captured ready for review.</span>}
        </div>

        <div>
          <label className="block text-sm font-medium mb-1.5">
            Review or Edit Transcript (Guided Prompt: “How have your energy, stress, and sleep felt this week?”)
          </label>
          <textarea
            rows={4}
            value={transcript}
            onChange={(e) => setTranscript(e.target.value)}
            placeholder="Your speech-to-text transcript appears here—feel free to edit or type directly..."
            className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 p-3 text-sm"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-medium mb-1">Self-Reported Mood (1-10): {moodScore}</label>
            <input type="range" min={1} max={10} value={moodScore} onChange={(e) => setMoodScore(Number(e.target.value))} className="w-full" />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Self-Reported Stress (1-10): {stressScore}</label>
            <input type="range" min={1} max={10} value={stressScore} onChange={(e) => setStressScore(Number(e.target.value))} className="w-full" />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Recent Sleep (hours)</label>
            <input
              type="number"
              step="0.5"
              value={sleepHours}
              onChange={(e) => setSleepHours(e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-1.5 text-sm"
            />
          </div>
        </div>

        <label className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-400 cursor-pointer">
          <input type="checkbox" checked={consentSave} onChange={(e) => setConsentSave(e.target.checked)} />
          I consent to save this reflection summary to my private assessment history.
        </label>

        <button
          type="submit"
          disabled={submitting}
          className="inline-flex items-center gap-2 rounded-xl bg-tealcare-600 hover:bg-tealcare-700 text-white px-6 py-2.5 text-sm font-semibold"
        >
          <Sparkles className="w-4 h-4" />
          {submitting ? 'Generating Summary...' : 'Generate Wellness Summary'}
        </button>
      </form>

      {summary && (
        <div className="rounded-3xl border border-tealcare-200 dark:border-tealcare-800 bg-tealcare-50/60 dark:bg-tealcare-950/30 p-6 space-y-2">
          <h2 className="text-lg font-bold">Personalized Educational Wellness Summary</h2>
          <p className="text-sm whitespace-pre-line leading-relaxed">{summary}</p>
        </div>
      )}
    </div>
  );
}
