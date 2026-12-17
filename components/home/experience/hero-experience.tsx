'use client';

import dynamic from 'next/dynamic';
import Link from 'next/link';
import { Fragment, useCallback, useEffect, useRef, useState, type CSSProperties } from 'react';
import { motion, useMotionValueEvent, useScroll, useTransform } from 'framer-motion';
import { ArrowRight, Calculator, X } from 'lucide-react';
import type { RootState } from '@react-three/fiber';
import { cn } from '@/lib/utils';
import { detectQuality, hasWebGL, type QualityProfile } from '@/lib/three/quality';
import { useViewportPresence } from '@/hooks/use-viewport-presence';
import { createSignals, type HeroSignals } from '@/components/3d/hero/signals';
import { ecosystem, waLink, type ModuleId } from '../content/experience';
import { offer as offerContent, site } from '../content/shared';
import { CtaLink, EASE, useReducedClient } from '../primitives';
import { track } from '../track';
import { SceneBoundary } from '@/components/3d/shared/scene-boundary';
import { EcosystemFallback } from './ecosystem-fallback';
import { ModuleIcon } from './module-icons';

const HeroScene = dynamic(() => import('@/components/3d/hero/hero-scene'), { ssr: false });

const TITLE = 'Sua equipe no que importa. A operação cuidando do resto.';

type Env = { quality: QualityProfile; webgl: boolean; compact: boolean };

export function HeroExperience() {
  const section = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const signals = useRef<HeroSignals>(createSignals());
  const labels = useRef<Partial<Record<ModuleId, HTMLElement | null>>>({});
  const invalidate = useRef<() => void>(() => {});
  const reduced = useReducedClient();

  const [env, setEnv] = useState<Env | null>(null);
  const [ready, setReady] = useState(false);
  const [hovered, setHovered] = useState<ModuleId | null>(null);
  const [active, setActive] = useState<ModuleId | null>(null);
  const { visible } = useViewportPresence(section, { mountMargin: '0px' });
  const [idle, setIdle] = useState(false);

  // ambiente decidido só no cliente (qualidade, WebGL, celular)
  useEffect(() => {
    const compact = window.innerWidth < 1024; // abaixo de lg a cena é um bloco próprio, sem deslocamento
    signals.current.compact = compact;
    setEnv({ quality: detectQuality(), webgl: hasWebGL(), compact });
    // o 3D entra depois da primeira pintura, quando a thread principal está livre
    const w = window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number };
    if (w.requestIdleCallback) w.requestIdleCallback(() => setIdle(true), { timeout: 1500 });
    else window.setTimeout(() => setIdle(true), 400);
  }, []);

  useEffect(() => {
    signals.current.reduced = reduced;
    invalidate.current();
  }, [reduced]);

  const hover = useCallback((id: ModuleId | null) => {
    signals.current.hovered = id;
    setHovered(id);
    invalidate.current();
  }, []);

  const select = useCallback((id: ModuleId | null) => {
    signals.current.active = id;
    setActive(id);
    invalidate.current();
    if (id) track('cta_click', { location: 'hero_ecosystem', module: id });
  }, []);

  // mouse → câmera (só com mouse e sem redução de movimento)
  useEffect(() => {
    if (reduced || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    const onMove = (e: PointerEvent) => {
      signals.current.pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      signals.current.pointer.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, [reduced]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && signals.current.active && select(null);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [select]);

  // rolagem → câmera sobe e a órbita se achata, enquanto a cena esmaece
  const { scrollYProgress } = useScroll({ target: section, offset: ['start start', 'end start'] });
  useMotionValueEvent(scrollYProgress, 'change', (v) => {
    signals.current.scroll = v;
    invalidate.current();
  });
  const stageOpacity = useTransform(scrollYProgress, [0, 0.85], [1, 0.1]);
  const copyY = useTransform(scrollYProgress, [0, 1], [0, reduced ? 0 : -80]);

  const onReady = useCallback((state: RootState) => {
    invalidate.current = () => state.invalidate();
    // espera o primeiro quadro pintado para entrar com fade
    requestAnimationFrame(() => setReady(true));
  }, []);

  const shown = active ?? hovered;
  const mod = ecosystem.find((m) => m.id === shown) ?? ecosystem[0];
  const words = TITLE.split(' ');
  const use3d = env?.webgl === true;

  return (
    <section
      ref={section}
      id="hero"
      aria-labelledby="hero-title"
      className="relative isolate flex min-h-[100svh] flex-col overflow-hidden border-b border-ink-line bg-[#060b16] lg:max-h-[1000px] lg:min-h-[720px]"
    >
      {/* fundo: luz volumétrica discreta + grade técnica */}
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-20">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_70%_60%_at_68%_45%,rgba(37,99,235,0.22),transparent_70%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_40%_35%_at_68%_45%,rgba(34,211,238,0.12),transparent_70%)]" />
        <div className="tech-grid absolute inset-0 opacity-25" />
      </div>

      {/* palco 3D: atrás do texto no desktop, bloco próprio no celular */}
      <motion.div
        ref={stage}
        style={{ opacity: stageOpacity }}
        className="order-2 relative -z-10 h-[400px] w-full sm:h-[460px] lg:absolute lg:inset-0 lg:order-none lg:h-auto"
      >
        {/* espera do carregamento: brilho do núcleo em CSS */}
        <div
          aria-hidden
          className={cn(
            'pointer-events-none absolute left-1/2 top-1/2 h-40 w-40 -translate-x-1/2 -translate-y-1/2 rounded-full bg-brand/20 blur-2xl transition-opacity duration-700 lg:left-[71%]',
            ready || (env && !use3d) ? 'opacity-0' : 'opacity-100 motion-safe:animate-pulse'
          )}
        />
        {env && use3d && idle && (
          <div className={cn('absolute inset-0 transition-opacity duration-[1400ms] ease-expo', ready ? 'opacity-100' : 'opacity-0')}>
            <SceneBoundary fallback={<EcosystemFallback highlighted={shown} onHover={hover} onSelect={select} />}>
              <HeroScene
                quality={env.quality}
                signals={signals}
                labels={labels}
                running={visible}
                onHover={hover}
                onSelect={select}
                onReady={onReady}
              />
            </SceneBoundary>
            {env.quality.labels && (
              <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
                {ecosystem.map((m) => (
                  <div
                    key={m.id}
                    ref={(el) => (labels.current[m.id] = el)}
                    className="absolute left-0 top-0 will-change-transform"
                    style={{ opacity: 0 }}
                  >
                    <span
                      className={cn(
                        'block whitespace-nowrap rounded-full border px-2.5 py-1 font-mono text-[11px] font-medium uppercase tracking-[0.12em] transition-colors duration-300',
                        shown === m.id ? 'border-brand/70 bg-brand/15 text-white' : 'border-white/10 bg-[#060b16]/85 text-[#a5c4d4]'
                      )}
                    >
                      {m.label}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
        {env && !use3d && <EcosystemFallback highlighted={shown} onHover={hover} onSelect={select} />}
      </motion.div>

      {/* véu para legibilidade do texto sobre a cena (desktop) */}
      <div aria-hidden className="pointer-events-none absolute inset-y-0 left-0 -z-10 hidden w-[62%] bg-gradient-to-r from-[#060b16] via-[#060b16]/75 to-transparent lg:block" />

      {/* texto comercial: HTML real */}
      <motion.div style={{ y: copyY }} className="order-1 mx-auto w-full max-w-[1228px] px-6 pt-28 lg:pointer-events-none lg:flex lg:flex-1 lg:items-center lg:pb-6 lg:pt-28">
        <div className="max-w-[620px] lg:pointer-events-auto">
          <p className="ef-rise mb-6 inline-flex items-center gap-2.5 rounded-full border border-white/10 bg-[#0b1426]/85 px-3.5 py-2 text-[12px] font-bold uppercase tracking-[0.14em] text-brand-soft">
            <span className="ef-pulse relative h-2 w-2 shrink-0 rounded-full bg-brand" aria-hidden />
            Consultoria de IA e tecnologia para empresas
          </p>
          <h1 id="hero-title" className="ef-h1 text-white [font-size:clamp(36px,4.1vw,58px)]">
            {words.map((w, i) => (
              <Fragment key={i}>
                <span className={cn('ef-word', (w === 'importa.' || w === 'resto.') && 'bg-gradient-to-r from-[#67e8f9] to-[#60a5fa] bg-clip-text text-transparent')} style={{ '--i': i } as CSSProperties}>
                  {w}
                </span>
                {i < words.length - 1 ? ' ' : ''}
              </Fragment>
            ))}
          </h1>
          <p className="ef-rise mt-6 max-w-[540px] text-[18px] leading-[1.6] text-subtle-dark" style={{ '--d': '480ms' } as CSSProperties}>
            Da estratégia à implementação: entendemos seus processos, identificamos oportunidades de IA e automatizamos o trabalho repetitivo para devolver tempo à equipe.
          </p>
          <div className="ef-rise mt-9 flex flex-col gap-3 sm:flex-row" style={{ '--d': '600ms' } as CSSProperties}>
            <CtaLink href="#contato" location="hero_diagnostico" size="lg" arrow magnetic>
              Quero meu diagnóstico
            </CtaLink>
            <CtaLink href={waLink()} location="hero_whatsapp" size="lg" variant="ghostDark" className="bg-[#060b16]/70 text-brand-soft">
              Chame no WhatsApp
            </CtaLink>
          </div>
          <div className="ef-rise mt-5 space-y-1.5 text-[13px] leading-relaxed text-subtle-dark" style={{ '--d': '700ms' } as CSSProperties}>
            <p><span className="font-bold text-white">Diagnóstico por {offerContent.diagnostic.price}</span> · 100% abatido na implementação · pronto em até 7 dias.</p>
            <p>{offerContent.guarantee.text}</p>
          </div>
          <Link
            href={site.calculatorHref}
            className="ef-rise mt-4 inline-flex min-h-11 items-center gap-2 text-[14px] font-semibold text-brand-soft underline decoration-brand/50 underline-offset-4 transition-colors hover:text-white"
            style={{ '--d': '780ms' } as CSSProperties}
          >
            <Calculator className="h-4 w-4" aria-hidden="true" />
            Calcular quanto estou perdendo
          </Link>
        </div>
      </motion.div>

      {/* doca do ecossistema: navegação por teclado/toque e informação fora do canvas */}
      <div className="order-3 relative mx-auto w-full max-w-[1228px] px-6 pb-6 lg:pb-8">
        <div>
          <div className="ef-rise" style={{ '--d': '900ms' } as CSSProperties}>
            <p id="eco-label" className="mb-3 flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.18em] text-[#7f9bb3]">
              <span className="h-px w-6 bg-brand/60" aria-hidden />
              Ecossistema que conectamos
            </p>
            <ul aria-labelledby="eco-label" className="ef-noscroll -mx-6 flex gap-2 overflow-x-auto px-6 pb-1 md:mx-0 md:flex-wrap md:overflow-visible md:px-0">
              {ecosystem.map((m) => {
                const on = active === m.id;
                return (
                  <li key={m.id} className="shrink-0">
                    <button
                      type="button"
                      aria-pressed={on}
                      aria-controls="eco-panel"
                      onMouseEnter={() => hover(m.id)}
                      onMouseLeave={() => hover(null)}
                      onFocus={() => hover(m.id)}
                      onBlur={() => hover(null)}
                      onClick={() => select(on ? null : m.id)}
                      className={cn(
                        'group inline-flex min-h-[40px] items-center gap-2 rounded-full border px-3.5 text-[13px] font-semibold transition-all duration-300 ease-expo',
                        on
                          ? 'border-brand bg-brand text-ink'
                          : shown === m.id
                            ? 'border-brand/60 bg-brand/10 text-white'
                            : 'border-white/10 bg-[#0b1426]/85 text-[#c6d4e1] hover:border-white/25'
                      )}
                    >
                      <ModuleIcon id={m.id} className="h-4 w-4" />
                      {m.label}
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </div>

      {/* painel contextual: à direita, acima da doca no desktop (o módulo em foco vem para a esquerda do núcleo); abaixo da doca no celular */}
      <div className="order-4 mx-auto flex w-full max-w-[1228px] px-6 pb-10 lg:pointer-events-none lg:absolute lg:inset-x-0 lg:bottom-[118px] lg:justify-end lg:pb-0">
        <div className="w-full lg:pointer-events-auto lg:w-[340px]">
          <ModulePanel module={mod} expanded={!!active && mod?.id === active} onClose={() => select(null)} />
        </div>
      </div>
    </section>
  );
}

/** Painel contextual: prévia no hover, explicação completa no clique. */
function ModulePanel({
  module: m,
  expanded,
  onClose,
}: {
  module: (typeof ecosystem)[number] | null;
  expanded: boolean;
  onClose: () => void;
}) {
  const reduced = useReducedClient();
  return (
    <div id="eco-panel" aria-live="polite" className="relative min-h-[40px] w-full">
      {m ? (
          <motion.div
            key={m.id + (expanded ? '-x' : '')}
            initial={reduced ? { opacity: 0 } : { opacity: 0, y: 14, clipPath: 'inset(0% 0% 100% 0% round 18px)' }}
            animate={{ opacity: 1, y: 0, clipPath: 'inset(0% 0% 0% 0% round 18px)' }}
            transition={{ duration: 0.5, ease: EASE }}
            className="rounded-[18px] border border-white/10 bg-[#0b1426]/95 p-5 shadow-[0_20px_60px_-20px_rgba(34,211,238,0.25)]"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="grid h-9 w-9 place-items-center rounded-xl border border-brand/30 bg-brand/10 text-brand">
                  <ModuleIcon id={m.id} className="h-[18px] w-[18px]" />
                </span>
                <div>
                  <p className="font-display text-[17px] font-bold leading-tight text-white">{m.label}</p>
                  <p className="text-[13px] text-brand-soft">{m.role}</p>
                </div>
              </div>
              {expanded && (
                <button type="button" onClick={onClose} aria-label="Fechar detalhes" className="grid h-9 w-9 place-items-center rounded-full text-[#9fb3c8] transition hover:bg-white/10 hover:text-white">
                  <X size={16} />
                </button>
              )}
            </div>
            {expanded ? (
              <>
                <p className="mt-4 text-[14.5px] leading-relaxed text-[#c6d4e1]">{m.detail}</p>
                <ul className="mt-4 grid gap-1.5">
                  {m.examples.map((ex, i) => (
                    <motion.li
                      key={ex}
                      initial={{ opacity: 0, x: reduced ? 0 : -8 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.15 + i * 0.06, duration: 0.4, ease: EASE }}
                      className="flex items-center gap-2 text-[13.5px] text-[#dbe7f2]"
                    >
                      <span className="h-1 w-1 rounded-full bg-brand" aria-hidden />
                      {ex}
                    </motion.li>
                  ))}
                </ul>
                <a
                  href={waLink(`Olá! Quero conversar sobre ${m.label} (${m.role.toLowerCase()}) na minha empresa.`)}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => track('whatsapp_click', { location: `hero_module_${m.id}` })}
                  className="mt-5 inline-flex items-center gap-1.5 text-[14px] font-bold text-brand transition hover:text-[#67e8f9]"
                >
                  Conversar sobre {m.label} <ArrowRight size={15} />
                </a>
              </>
            ) : (
              <p className="mt-3 text-[13.5px] leading-relaxed text-[#9fb3c8]">
                {m.detail.split('. ')[0]}.
              </p>
            )}
          </motion.div>
        ) : (
          <motion.p
            key="hint"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="hidden pt-2 text-right font-mono text-[11px] uppercase tracking-[0.16em] text-[#5f7a93] lg:block"
          >
            Diagnóstico pronto em até 7 dias
          </motion.p>
        )}
    </div>
  );
}
