'use client';

import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Pause, Play, RotateCcw, Volume2, VolumeX, Wind } from 'lucide-react';

type AmbienceType = 'none' | 'brown_noise' | 'rain' | 'ocean';

export default function RelaxationRoomPage() {
  const [secondsLeft, setSecondsLeft] = useState(300);
  const [running, setRunning] = useState(false);
  const [presetMinutes, setPresetMinutes] = useState(5);
  const [breathingPhase, setBreathingPhase] = useState<'Inhale (4s)' | 'Hold (4s)' | 'Exhale (6s)'>('Inhale (4s)');
  const [ambience, setAmbience] = useState<AmbienceType>('none');

  const audioCtxRef = useRef<AudioContext | null>(null);
  const sourceRef = useRef<AudioBufferSourceNode | null>(null);

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      setSecondsLeft((s) => {
        if (s <= 1) {
          setRunning(false);
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [running]);

  useEffect(() => {
    const phases: ('Inhale (4s)' | 'Hold (4s)' | 'Exhale (6s)')[] = [
      'Inhale (4s)',
      'Hold (4s)',
      'Exhale (6s)',
    ];
    let idx = 0;
    const id = setInterval(() => {
      idx = (idx + 1) % phases.length;
      setBreathingPhase(phases[idx]);
    }, 4500);
    return () => clearInterval(id);
  }, []);

  function stopAudio() {
    try {
      sourceRef.current?.stop();
      sourceRef.current?.disconnect();
    } catch {}
    sourceRef.current = null;
  }

  function startAmbience(kind: AmbienceType) {
    stopAudio();
    setAmbience(kind);
    if (kind === 'none') return;

    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    if (!audioCtxRef.current) audioCtxRef.current = new AudioCtx();
    const ctx = audioCtxRef.current;
    if (ctx.state === 'suspended') ctx.resume();

    // Synthesize gentle noise buffer (100% original client-side Web Audio asset)
    const bufferSize = ctx.sampleRate * 3;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let lastOut = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      if (kind === 'brown_noise' || kind === 'ocean') {
        data[i] = (lastOut + 0.02 * white) / 1.02;
        lastOut = data[i];
        data[i] *= kind === 'ocean' ? 2.5 * (0.6 + 0.4 * Math.sin(i / (ctx.sampleRate * 0.4))) : 2.2;
      } else {
        data[i] = white * 0.15;
      }
    }

    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = kind === 'rain' ? 1200 : kind === 'ocean' ? 500 : 350;

    const gain = ctx.createGain();
    gain.gain.value = 0.25;

    source.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    source.start();
    sourceRef.current = source;
  }

  useEffect(() => {
    return () => {
      stopAudio();
      audioCtxRef.current?.close().catch(() => {});
    };
  }, []);

  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="space-y-1 text-center">
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white flex items-center justify-center gap-2">
          <Wind className="w-7 h-7 text-tealcare-600" /> Virtual Relaxation Room
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          Slow down with guided breathing, meditation & focus timers, and synthesized nature ambience.
        </p>
      </div>

      <div className="rounded-3xl bg-gradient-to-br from-brand-900 via-tealcare-900 to-lavender-900 text-white p-8 sm:p-12 shadow-soft flex flex-col items-center space-y-8">
        <motion.div
          animate={{
            scale: breathingPhase.startsWith('Inhale')
              ? 1.25
              : breathingPhase.startsWith('Hold')
              ? 1.25
              : 0.9,
          }}
          transition={{ duration: 4, ease: 'easeInOut' }}
          className="w-44 h-44 rounded-full bg-white/15 backdrop-blur-md border border-white/30 flex flex-col items-center justify-center text-center shadow-lg"
        >
          <span className="text-sm font-semibold text-tealcare-200">{breathingPhase}</span>
          <span className="text-3xl font-mono font-bold mt-1">
            {mins}:{secs}
          </span>
        </motion.div>

        <div className="flex flex-wrap justify-center gap-2">
          {[3, 5, 10, 15].map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => {
                setRunning(false);
                setPresetMinutes(m);
                setSecondsLeft(m * 60);
              }}
              className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold border ${
                presetMinutes === m ? 'bg-white text-slate-900 border-white' : 'border-white/30 text-white'
              }`}
            >
              {m} min
            </button>
          ))}
        </div>

        <div className="flex gap-3">
          <button
            type="button"
            onClick={() => setRunning((r) => !r)}
            className="inline-flex items-center gap-2 rounded-xl bg-tealcare-500 hover:bg-tealcare-600 px-6 py-2.5 text-sm font-semibold"
          >
            {running ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            {running ? 'Pause' : 'Start Session'}
          </button>
          <button
            type="button"
            onClick={() => {
              setRunning(false);
              setSecondsLeft(presetMinutes * 60);
            }}
            className="inline-flex items-center gap-2 rounded-xl bg-white/15 hover:bg-white/25 px-4 py-2.5 text-sm font-semibold"
          >
            <RotateCcw className="w-4 h-4" /> Reset
          </button>
        </div>

        {/* Synthesized Nature Ambience */}
        <div className="w-full max-w-lg border-t border-white/20 pt-6 space-y-3 text-center">
          <p className="text-xs uppercase tracking-wider text-white/75 font-semibold flex items-center justify-center gap-1.5">
            {ambience === 'none' ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            Synthesized Calming Ambience
          </p>
          <div className="flex flex-wrap justify-center gap-2">
            {(
              [
                { id: 'none', label: 'Mute' },
                { id: 'rain', label: 'Soft Rain' },
                { id: 'ocean', label: 'Ocean Waves' },
                { id: 'brown_noise', label: 'Warm Brown Noise' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => startAmbience(opt.id)}
                className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                  ambience === opt.id
                    ? 'bg-white text-slate-900'
                    : 'bg-white/10 hover:bg-white/20 text-white'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
