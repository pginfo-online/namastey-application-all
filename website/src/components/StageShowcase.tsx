import React, { useEffect, useRef, useState } from 'react';
import { SlidersHorizontal } from 'lucide-react';
import { STAGE_FEATURES } from '../data/tourData';
import { ConcertStage3D, StageCameraPreset } from './ConcertStage3D';

const CAMERA_PRESETS: { id: StageCameraPreset; label: string }[] = [
  { id: 'wide', label: 'Wide Stage' },
  { id: 'piano', label: 'Grand Piano' },
  { id: 'truss', label: 'Truss & LED' },
  { id: 'balcony', label: 'Balcony View' },
];

export const StageShowcase: React.FC = () => {
  const [cameraPreset, setCameraPreset] = useState<StageCameraPreset>('wide');
  const [spotlightsOn, setSpotlightsOn] = useState(true);
  const [dockOpen, setDockOpen] = useState(true);

  const sectionRef = useRef<HTMLElement | null>(null);
  const scrollProgressRef = useRef<number>(0.5);

  useEffect(() => {
    const updateScroll = () => {
      const el = sectionRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const total = window.innerHeight + rect.height;
      const raw = (window.innerHeight - rect.top) / Math.max(1, total);
      scrollProgressRef.current = Math.max(0, Math.min(1, raw));
    };

    updateScroll();
    window.addEventListener('scroll', updateScroll, { passive: true });
    return () => window.removeEventListener('scroll', updateScroll);
  }, []);

  return (
    <section
      id="stage"
      ref={sectionRef}
      className="relative overflow-hidden bg-[#11100F] text-[#F2E9D8] py-24 lg:py-32 border-t border-[#C9B99A]/18"
    >
      <div className="max-w-[1380px] mx-auto px-6 lg:px-12">
        {/* Editorial Section Heading */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-10">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.28em] text-[#C65D32] mb-2.5">
              Interactive 3D Stage Architecture
            </p>
            <h2
              className="font-display font-medium tracking-[-0.02em] text-[#F2E9D8] leading-[1.02]"
              style={{ fontSize: 'clamp(2.4rem, 4.4vw, 4rem)', textWrap: 'balance' }}
            >
              Scenography &amp; Acoustic Rig
            </h2>
          </div>

          <p className="text-sm text-[#C9B99A]/85 max-w-md leading-relaxed">
            Inspect the central concert grand piano, triptych harmonic walls, and
            moving-head burnt-orange light rig rendered live in spatial 3D.
          </p>
        </div>

        {/* Full-Width Unobstructed 3D Stage Viewport + Collapsible Bottom Dock */}
        <div className="relative h-[440px] sm:h-[540px] lg:h-[600px] border border-[#C9B99A]/25 bg-[#11100F] overflow-hidden">
          <ConcertStage3D
            mode="showcase"
            activeCity="Scenography"
            cameraPreset={cameraPreset}
            spotlightsOn={spotlightsOn}
            scrollProgressRef={scrollProgressRef}
          />

          {/* Compact Bottom Control Bar (Solid dark surface — zero backdrop-blur over WebGL) */}
          <div className="absolute bottom-4 left-4 right-4 flex flex-wrap items-center justify-between gap-3 pointer-events-none">
            <button
              type="button"
              onClick={() => setDockOpen((v) => !v)}
              className="pointer-events-auto inline-flex items-center gap-2 px-3.5 py-2 bg-[#11100F]/92 border border-[#C9B99A]/35 text-[10px] font-mono uppercase tracking-[0.2em] text-[#F2E9D8] hover:border-[#C65D32] transition-colors cursor-pointer"
            >
              <SlidersHorizontal className="w-3.5 h-3.5 text-[#C65D32]" />
              <span>{dockOpen ? 'Hide Camera Rig' : 'Camera Angles'}</span>
            </button>

            {dockOpen && (
              <div className="pointer-events-auto flex flex-wrap items-center gap-1.5 bg-[#11100F]/94 border border-[#C9B99A]/30 p-1.5">
                {CAMERA_PRESETS.map((preset) => {
                  const active = cameraPreset === preset.id;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => setCameraPreset(preset.id)}
                      className={`px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.16em] transition-colors cursor-pointer whitespace-nowrap ${
                        active
                          ? 'bg-[#C65D32] text-[#F2E9D8]'
                          : 'text-[#C9B99A] hover:text-[#F2E9D8]'
                      }`}
                    >
                      {preset.label}
                    </button>
                  );
                })}

                <span
                  aria-hidden="true"
                  className="hidden sm:inline-block w-[1px] h-4 bg-[#C9B99A]/25 mx-1"
                />

                <button
                  type="button"
                  onClick={() => setSpotlightsOn((v) => !v)}
                  className={`px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.16em] border transition-colors cursor-pointer whitespace-nowrap ${
                    spotlightsOn
                      ? 'border-[#C9B99A]/50 text-[#F2E9D8]'
                      : 'border-[#C9B99A]/20 text-[#C9B99A]/60'
                  }`}
                >
                  Beams: {spotlightsOn ? 'On' : 'Dim'}
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Hairline Architectural Specifications Row */}
        <div className="mt-10 grid grid-cols-1 md:grid-cols-3 border-t border-b border-[#C9B99A]/20 divide-y md:divide-y-0 md:divide-x divide-[#C9B99A]/20">
          {STAGE_FEATURES.map((item) => (
            <div key={item.index} className="py-7 md:px-7 first:md:pl-0 last:md:pr-0">
              <div className="flex items-baseline gap-3 mb-2.5">
                <span className="font-mono text-xs text-[#C65D32] tabular-nums">
                  {item.index}
                </span>
                <h3 className="font-display text-2xl font-medium text-[#F2E9D8]">
                  {item.title}
                </h3>
              </div>
              <p className="text-sm text-[#C9B99A]/80 leading-relaxed">
                {item.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
