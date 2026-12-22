import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { Pause, Play } from 'lucide-react';
import { PRESS_QUOTES, PREVIEW_TRACKS, PreviewTrack } from '../data/tourData';

interface ListeningSectionProps {
  externalPlaySignal: number;
}

const WAVEFORM_HEIGHTS = [
  28, 46, 72, 54, 88, 62, 40, 78, 95, 68, 48, 84, 58, 92,
  74, 42, 66, 86, 52, 76, 94, 60, 44, 70, 82, 50, 64, 36,
];

export const ListeningSection: React.FC<ListeningSectionProps> = ({
  externalPlaySignal,
}) => {
  const [activeTrackId, setActiveTrackId] = useState<string>(PREVIEW_TRACKS[0].id);
  const [isPlaying, setIsPlaying] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);

  const audioCtxRef = useRef<AudioContext | null>(null);
  const oscNodesRef = useRef<OscillatorNode[]>([]);
  const gainNodeRef = useRef<GainNode | null>(null);
  const timerRef = useRef<number | null>(null);

  const stopSynth = () => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    try {
      if (gainNodeRef.current && audioCtxRef.current) {
        const now = audioCtxRef.current.currentTime;
        gainNodeRef.current.gain.cancelScheduledValues(now);
        gainNodeRef.current.gain.setTargetAtTime(0.0001, now, 0.08);
      }
      oscNodesRef.current.forEach((osc) => {
        try {
          osc.stop(audioCtxRef.current ? audioCtxRef.current.currentTime + 0.25 : 0);
        } catch {
          // Ignore already stopped oscillators
        }
      });
    } catch {
      // Ignore Web Audio cleanup errors
    }
    oscNodesRef.current = [];
  };

  const startSynth = (track: PreviewTrack) => {
    stopSynth();
    try {
      const AudioContextCtor =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;

      if (AudioContextCtor) {
        if (!audioCtxRef.current) {
          audioCtxRef.current = new AudioContextCtor();
        }
        const ctx = audioCtxRef.current;
        if (ctx.state === 'suspended') {
          void ctx.resume();
        }

        const masterGain = ctx.createGain();
        masterGain.gain.setValueAtTime(0.0001, ctx.currentTime);
        masterGain.gain.exponentialRampToValueAtTime(0.045, ctx.currentTime + 0.6);

        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(780, ctx.currentTime);

        filter.connect(masterGain);
        masterGain.connect(ctx.destination);
        gainNodeRef.current = masterGain;

        const createdOscs = track.frequencies.map((freq, idx) => {
          const osc = ctx.createOscillator();
          osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
          osc.frequency.setValueAtTime(freq, ctx.currentTime);
          osc.detune.setValueAtTime((idx - 1.5) * 4, ctx.currentTime);
          osc.connect(filter);
          osc.start();
          return osc;
        });

        oscNodesRef.current = createdOscs;
      }
    } catch {
      // Visual playback timer still proceeds if audio is blocked
    }

    setIsPlaying(true);
    timerRef.current = window.setInterval(() => {
      setElapsedSec((prev) => {
        if (prev + 1 >= 24) {
          stopSynth();
          setIsPlaying(false);
          return 0;
        }
        return prev + 1;
      });
    }, 1000);
  };

  const handleToggleTrack = (track: PreviewTrack) => {
    if (activeTrackId === track.id && isPlaying) {
      stopSynth();
      setIsPlaying(false);
      return;
    }
    setActiveTrackId(track.id);
    setElapsedSec(0);
    startSynth(track);
  };

  useEffect(() => {
    if (externalPlaySignal > 0) {
      const firstTrack = PREVIEW_TRACKS[0];
      setActiveTrackId(firstTrack.id);
      setElapsedSec(0);
      startSynth(firstTrack);
    }
  }, [externalPlaySignal]);

  useEffect(() => {
    return () => {
      stopSynth();
    };
  }, []);

  const activeTrack =
    PREVIEW_TRACKS.find((t) => t.id === activeTrackId) || PREVIEW_TRACKS[0];
  const progressRatio = Math.min(1, elapsedSec / 24);

  return (
    <section
      id="listening"
      className="relative overflow-hidden bg-[#F2E9D8] text-[#11100F] py-24 lg:py-32 border-t border-[#11100F]/12"
    >
      <div className="max-w-[1380px] mx-auto px-6 lg:px-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Left: Luxury Minimal Audio Player & Animated Waveform (7 cols) */}
          <div className="lg:col-span-7">
            <p className="text-[11px] font-mono uppercase tracking-[0.28em] text-[#A7472D] mb-2.5">
              Music Experience · Harmonic Prelude
            </p>
            <h2
              className="font-display font-medium tracking-[-0.02em] text-[#11100F] leading-[1.02] mb-8"
              style={{ fontSize: 'clamp(2.3rem, 4vw, 3.6rem)', textWrap: 'balance' }}
            >
              Listen to the Score Motifs
            </h2>

            {/* Active Console */}
            <div className="bg-[#FAF5EB] border border-[#11100F]/20 p-6 sm:p-7 mb-8">
              <div className="flex items-center justify-between gap-4">
                <div className="min-w-0">
                  <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#C65D32] tabular-nums">
                    {isPlaying ? 'Playing Harmonic Preview' : 'Selected Movement'} ·{' '}
                    {activeTrack.number}
                  </p>
                  <p className="font-display text-3xl sm:text-4xl font-medium text-[#11100F] truncate mt-1">
                    {activeTrack.title}
                  </p>
                  <p className="text-xs font-mono text-[#11100F]/60 truncate mt-1">
                    {activeTrack.instrumentation}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => handleToggleTrack(activeTrack)}
                  aria-label={
                    isPlaying
                      ? `Pause ${activeTrack.title}`
                      : `Play ${activeTrack.title}`
                  }
                  className={`w-14 h-14 inline-flex items-center justify-center shrink-0 transition-colors duration-200 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#11100F] ${
                    isPlaying
                      ? 'bg-[#11100F] text-[#F2E9D8]'
                      : 'bg-[#C65D32] hover:bg-[#A7472D] text-[#F2E9D8]'
                  }`}
                >
                  {isPlaying ? (
                    <Pause className="w-5 h-5" />
                  ) : (
                    <Play className="w-5 h-5 ml-0.5" />
                  )}
                </button>
              </div>

              {/* Animated Burnt Orange & Champagne Waveform */}
              <div
                aria-hidden="true"
                className="mt-7 h-16 flex items-end justify-between gap-1.5 px-0.5"
              >
                {WAVEFORM_HEIGHTS.map((heightPct, idx) => {
                  const isChampagne = idx % 3 === 0;
                  const playedThreshold = idx / WAVEFORM_HEIGHTS.length <= progressRatio;
                  return (
                    <motion.span
                      key={idx}
                      animate={
                        isPlaying
                          ? {
                              scaleY: [0.32, 1, 0.44, 0.9, 0.32],
                            }
                          : { scaleY: 0.35 }
                      }
                      transition={
                        isPlaying
                          ? {
                              duration: 0.9 + (idx % 5) * 0.16,
                              delay: (idx % 7) * 0.06,
                              repeat: Infinity,
                              ease: 'easeInOut',
                            }
                          : { duration: 0.25 }
                      }
                      style={{
                        height: `${heightPct}%`,
                        transformOrigin: 'bottom',
                      }}
                      className={`flex-1 transition-colors duration-200 ${
                        playedThreshold || isPlaying
                          ? isChampagne
                            ? 'bg-[#A7472D]'
                            : 'bg-[#C65D32]'
                          : 'bg-[#11100F]/18'
                      }`}
                    />
                  );
                })}
              </div>

              {/* Progress Line */}
              <div className="mt-5">
                <div className="h-[2px] w-full bg-[#11100F]/15 overflow-hidden">
                  <div
                    className="h-full bg-[#C65D32] transition-transform duration-300 origin-left"
                    style={{
                      transform: `scaleX(${Math.max(0.02, progressRatio)})`,
                    }}
                  />
                </div>
                <div className="mt-2.5 flex items-center justify-between text-[11px] font-mono text-[#11100F]/60 tabular-nums">
                  <span>00:{String(elapsedSec).padStart(2, '0')}</span>
                  <span>Full Set Duration · {activeTrack.duration}</span>
                </div>
              </div>
            </div>

            {/* Minimal Tracklist Rows */}
            <div className="divide-y divide-[#11100F]/15 border-t border-b border-[#11100F]/15">
              {PREVIEW_TRACKS.map((track) => {
                const isCurrent = track.id === activeTrackId;
                const playingThis = isCurrent && isPlaying;

                return (
                  <button
                    key={track.id}
                    type="button"
                    onClick={() => handleToggleTrack(track)}
                    className={`w-full text-left py-4 px-4 flex items-center justify-between gap-4 transition-colors cursor-pointer ${
                      isCurrent ? 'bg-[#FAF5EB]' : 'hover:bg-[#FAF5EB]/60'
                    }`}
                  >
                    <div className="flex items-baseline gap-5 min-w-0">
                      <span
                        className={`font-mono text-xs tabular-nums shrink-0 ${
                          isCurrent ? 'text-[#C65D32] font-semibold' : 'text-[#11100F]/50'
                        }`}
                      >
                        {track.number}
                      </span>
                      <div className="min-w-0">
                        <p className="font-display text-xl sm:text-2xl font-medium text-[#11100F] truncate">
                          {track.title}
                        </p>
                        <p className="text-xs text-[#11100F]/65 truncate mt-0.5">
                          {track.note}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-4 shrink-0">
                      <span className="font-mono text-xs text-[#11100F]/65 tabular-nums">
                        {track.duration}
                      </span>
                      <span
                        className={`w-9 h-9 border inline-flex items-center justify-center transition-colors ${
                          playingThis
                            ? 'bg-[#C65D32] text-[#F2E9D8] border-[#C65D32]'
                            : 'border-[#11100F]/25 text-[#11100F]'
                        }`}
                      >
                        {playingThis ? (
                          <Pause className="w-3.5 h-3.5" />
                        ) : (
                          <Play className="w-3.5 h-3.5 ml-0.5" />
                        )}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right: Critical Reception (5 cols) */}
          <div className="lg:col-span-5 lg:pt-16 space-y-6">
            <h3 className="text-[11px] font-mono text-[#A7472D] uppercase tracking-[0.26em]">
              Critical Reception
            </h3>

            <div className="space-y-6">
              {PRESS_QUOTES.map((item, idx) => (
                <motion.blockquote
                  key={item.id}
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-40px' }}
                  transition={{ duration: 0.5, delay: idx * 0.1 }}
                  className="p-7 bg-[#FAF5EB] border border-[#11100F]/15"
                >
                  <p className="font-display italic text-2xl sm:text-[28px] leading-snug text-[#11100F] mb-5">
                    “{item.quote}”
                  </p>
                  <footer className="pt-4 border-t border-[#11100F]/12 text-xs text-[#11100F]/75">
                    <span className="font-semibold text-[#C65D32]">{item.author}</span>
                    <span aria-hidden="true" className="mx-2 text-[#11100F]/30">
                      /
                    </span>
                    <span className="font-mono text-[11px]">
                      {item.role}, {item.publication}
                    </span>
                  </footer>
                </motion.blockquote>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
