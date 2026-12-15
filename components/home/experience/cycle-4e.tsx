'use client';

import dynamic from 'next/dynamic';
import { useCallback, useEffect, useRef, useState } from 'react';
import { motion, useMotionValueEvent, useScroll, useSpring } from 'framer-motion';
import { RotateCw } from 'lucide-react';
import type { RootState } from '@react-three/fiber';
import { cn } from '@/lib/utils';
import { detectQuality, hasWebGL, type QualityProfile } from '@/lib/three/quality';
import { useViewportPresence } from '@/hooks/use-viewport-presence';
import type { CycleSignals } from '@/components/3d/cycle/cycle-scene';
import { SceneBoundary } from '@/components/3d/shared/scene-boundary';
import { cycle } from '../content/experience';
import { EASE, useMediaQuery, useReducedClient } from '../primitives';

const CycleScene = dynamic(() => import('@/components/3d/cycle/cycle-scene'), { ssr: false });

export function Cycle4E() {
  const reduced = useReducedClient();
  const wide = useMediaQuery('(min-width: 1024px)');
  // no desktop a narrativa acompanha a rolagem; no celular/tablet (ou com movimento reduzido) é um seletor
  const scrollDriven = wide && !reduced;

  const section = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const signals = useRef<CycleSignals>({ c: 0.5, reduced: false, compact: false });
  const labels = useRef<(HTMLElement | null)[]>([]);
  const invalidate = useRef<() => void>(() => {});
  const [env, setEnv] = useState<{ quality: QualityProfile; webgl: boolean } | null>(null);
  const [ready, setReady] = useState(false);
  const [step, setStep] = useState(0);
  const { mounted: near, visible } = useViewportPresence(stage, { mountMargin: '1500px' });
  // a cena é criada quando o navegador fica ocioso depois de abrir a página, e não no meio da rolagem
  const [warm, setWarm] = useState(false);
  useEffect(() => {
    const w = window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number };
    const t = window.setTimeout(() => {
      if (w.requestIdleCallback) w.requestIdleCallback(() => setWarm(true), { timeout: 4000 });
      else setWarm(true);
    }, 2500);
    return () => window.clearTimeout(t);
  }, []);
  const mounted = near || warm;

  useEffect(() => {
    signals.current.compact = window.innerWidth < 768;
    setEnv({ quality: detectQuality(), webgl: hasWebGL() });
  }, []);
  useEffect(() => {
    signals.current.reduced = reduced;
    invalidate.current();
  }, [reduced]);

  const { scrollYProgress } = useScroll({ target: section, offset: ['start start', 'end end'] });
  const bar = useSpring(scrollYProgress, { stiffness: 120, damping: 30 });

  useMotionValueEvent(scrollYProgress, 'change', (p) => {
    if (!scrollDriven) return;
    // c de 0 a 4; no fim da última etapa o anel volta para "Escutar" (ver ringRotation)
    signals.current.c = p * 4;
    const s = Math.min(3, Math.floor(p * 4));
    setStep((prev) => (prev === s ? prev : s));
    invalidate.current();
  });

  // modo seletor: o anel gira até a etapa escolhida
  const choose = useCallback(
    (i: number) => {
      if (scrollDriven && section.current) {
        const el = section.current;
        const top = el.getBoundingClientRect().top + window.scrollY;
        const span = el.offsetHeight - window.innerHeight;
        window.scrollTo({ top: top + span * ((i + 0.45) / 4), behavior: 'smooth' });
        return;
      }
      setStep(i);
      signals.current.c = i + 0.5;
      invalidate.current();
    },
    [scrollDriven]
  );

  useEffect(() => {
    if (!scrollDriven) signals.current.c = step + 0.5;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scrollDriven]);

  const onReady = useCallback((state: RootState) => {
    invalidate.current = () => state.invalidate();
    requestAnimationFrame(() => setReady(true));
  }, []);

  const current = cycle.steps[step];

  return (
    <section
      ref={section}
      id="metodo"
      aria-labelledby="metodo-title"
      className={cn('relative border-y border-ink-line bg-[#070d19]', scrollDriven ? 'h-[320vh]' : 'py-20 md:py-28')}
    >
      <div className={cn(scrollDriven && 'sticky top-0 flex h-screen items-center overflow-hidden')}>
        <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_55%_50%_at_32%_55%,rgba(37,99,235,0.16),transparent_70%)]" />
        <div className="relative mx-auto grid w-full max-w-[1228px] gap-8 px-6 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:items-center lg:gap-x-10 lg:gap-y-8">
          {/* cabeçalho: no celular vem antes da cena; no desktop fica à direita, acima das etapas */}
          <div className="order-1 lg:col-start-2 lg:row-start-1 lg:self-end">
            <p className="ef-eyebrow mb-4">{cycle.eyebrow}</p>
            <h2 id="metodo-title" className="ef-h2 [font-size:clamp(30px,3.4vw,46px)]">
              {cycle.title}
            </h2>
            <p className="mt-4 max-w-[520px] text-[16.5px] leading-relaxed text-subtle-dark">{cycle.support}</p>
          </div>

          {/* etapas: todo o texto fica no HTML; a etapa atual se expande */}
          <div className="order-3 lg:col-start-2 lg:row-start-2 lg:self-start">
            <ol className="grid gap-1.5" aria-label="Etapas do Ciclo 4E">
              {cycle.steps.map((s, i) => {
                const on = i === step;
                return (
                  <li key={s.id} className="relative">
                    <button
                      type="button"
                      onClick={() => choose(i)}
                      aria-current={on ? 'step' : undefined}
                      aria-expanded={on}
                      className={cn(
                        'flex w-full items-center gap-4 rounded-xl border px-4 py-3 text-left transition-colors duration-300',
                        on ? 'border-brand/40 bg-brand/[0.07]' : 'border-transparent hover:bg-white/[0.03]'
                      )}
                    >
                      <span
                        className={cn(
                          'grid h-9 w-9 shrink-0 place-items-center rounded-full border font-mono text-[12px] transition-colors duration-300',
                          on ? 'border-brand bg-brand text-ink' : i < step ? 'border-brand/50 text-brand' : 'border-ink-line text-[#7f9bb3]'
                        )}
                      >
                        0{i + 1}
                      </span>
                      <span className="flex-1">
                        <span className={cn('block font-display text-[20px] font-bold leading-tight transition-colors', on ? 'text-white' : 'text-[#9fb3c8]')}>{s.title}</span>
                        <span className="block text-[12px] font-semibold uppercase tracking-[0.12em] text-[#5f7a93]">{s.kicker}</span>
                      </span>
                    </button>
                    <div className={cn('overflow-hidden pl-[68px] pr-4 transition-[max-height,opacity] duration-500 ease-expo', on ? 'max-h-[220px] opacity-100' : 'max-h-0 opacity-0')}>
                      <p className="pb-1 pt-2 text-[15.5px] leading-relaxed text-[#c6d4e1]">{s.text}</p>
                      <p className="flex items-center gap-2 pb-3 pt-1 text-[13.5px] font-semibold text-brand-soft">
                        {i === 3 ? <RotateCw className="h-3.5 w-3.5" aria-hidden /> : <span className="h-px w-4 bg-brand" aria-hidden />}
                        {s.out}
                      </p>
                    </div>
                  </li>
                );
              })}
            </ol>
          </div>

          {/* cena */}
          <div ref={stage} className="order-2 relative h-[340px] sm:h-[420px] lg:col-start-1 lg:row-span-2 lg:row-start-1 lg:h-[min(78vh,640px)]">
            {scrollDriven && (
              <div aria-hidden className="absolute left-0 top-1/2 hidden h-48 w-px -translate-y-1/2 bg-ink-line lg:block">
                <motion.div className="w-px origin-top bg-brand shadow-[0_0_10px_rgba(34,211,238,0.9)]" style={{ scaleY: bar, height: '100%' }} />
              </div>
            )}
            <div
              aria-hidden
              className={cn('pointer-events-none absolute left-1/2 top-1/2 h-40 w-40 -translate-x-1/2 -translate-y-1/2 rounded-full bg-brand/15 blur-2xl transition-opacity duration-700', ready ? 'opacity-0' : 'opacity-100')}
            />
            {env?.webgl && mounted && (
              <div className={cn('absolute inset-0 transition-opacity duration-1000', ready ? 'opacity-100' : 'opacity-0')}>
                <SceneBoundary fallback={<CycleFallback step={step} />}>
                  <CycleScene quality={env.quality} signals={signals} labels={labels} running={visible} onReady={onReady} />
                </SceneBoundary>
                <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
                  {cycle.steps.map((s, i) => (
                    <div key={s.id} ref={(el) => (labels.current[i] = el)} className="absolute left-0 top-0" style={{ opacity: 0 }}>
                      <span
                        className={cn(
                          'block whitespace-nowrap rounded-full border px-3 py-1 font-mono text-[11px] uppercase tracking-[0.14em] transition-colors duration-300',
                          i === step ? 'border-brand/70 bg-brand/15 text-white' : 'border-white/10 bg-[#070d19]/90 text-[#8aa4bb]'
                        )}
                      >
                        0{i + 1} · {s.title}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
            {env && !env.webgl && <CycleFallback step={step} />}

            {/* legenda da etapa atual, sobre a cena */}
            <div className="pointer-events-none absolute inset-x-0 bottom-0 flex justify-center">
              <motion.p
                  key={current.id}
                  aria-hidden
                  initial={{ opacity: 0, y: reduced ? 0 : 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.35, ease: EASE }}
                  className="rounded-full border border-white/10 bg-[#070d19]/90 px-4 py-1.5 font-mono text-[11px] uppercase tracking-[0.16em] text-[#9fb3c8]"
                >
                  {step === 3 ? 'Evoluir → de volta ao Escutar' : `${current.title} → ${cycle.steps[step + 1].title}`}
                </motion.p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/** Sem WebGL: o mesmo ciclo em SVG. */
function CycleFallback({ step }: { step: number }) {
  return (
    <svg viewBox="0 0 300 300" aria-hidden className="absolute inset-0 m-auto h-full max-h-[420px] w-full">
      <circle cx="150" cy="150" r="100" fill="none" stroke="#22304a" strokeWidth="3" />
      <circle
        cx="150"
        cy="150"
        r="100"
        fill="none"
        stroke="#22d3ee"
        strokeWidth="3"
        strokeDasharray={`${((step + 1) / 4) * 628} 628`}
        transform="rotate(-90 150 150)"
        className="transition-all duration-700"
      />
      {cycle.steps.map((s, i) => {
        const a = -Math.PI / 2 + (i * Math.PI) / 2;
        const x = 150 + Math.cos(a) * 100;
        const y = 150 + Math.sin(a) * 100;
        return (
          <g key={s.id}>
            <circle cx={x} cy={y} r={i === step ? 16 : 11} fill="#0d1729" stroke="#22d3ee" strokeOpacity={i === step ? 1 : 0.4} className="transition-all duration-500" />
            <text x={x} y={y + 4} textAnchor="middle" fontSize="10" fill="#e6f6ff" fontFamily="monospace">
              0{i + 1}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
