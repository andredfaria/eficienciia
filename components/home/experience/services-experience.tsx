'use client';

import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { motion, useInView } from 'framer-motion';
import { ArrowRight, Check } from 'lucide-react';
import { cn } from '@/lib/utils';
import { fronts, waLink, type FrontId } from '../content/experience';
import { EASE, Stagger, StaggerItem, useReducedClient } from '../primitives';
import { track } from '../track';
import { ConsultingVisual, ImplementationVisual, ProductsVisual, VisualPlaying } from './service-visuals';

const visuals: Record<FrontId, () => JSX.Element> = {
  consultoria: ConsultingVisual,
  implementacao: ImplementationVisual,
  solucoes: ProductsVisual,
};

export function ServicesExperience() {
  const [current, setCurrent] = useState<FrontId>('consultoria');
  const [autoPaused, setAutoPaused] = useState(false);
  const section = useRef<HTMLElement>(null);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const stage = useRef<HTMLDivElement>(null);
  const inSection = useInView(section, { amount: 0.2 });
  const playing = useInView(stage, { amount: 0.15 });
  const reduced = useReducedClient();
  const index = fronts.findIndex((f) => f.id === current);
  const Visual = visuals[current];

  useEffect(() => {
    if (!inSection || reduced || autoPaused) return;
    const timer = window.setInterval(() => {
      setCurrent((active) => fronts[(fronts.findIndex((f) => f.id === active) + 1) % fronts.length].id);
    }, 9000);
    return () => window.clearInterval(timer);
  }, [autoPaused, inSection, reduced]);

  // setas do teclado entre as abas (padrão WAI-ARIA)
  const onKey = (e: KeyboardEvent) => {
    const delta = e.key === 'ArrowDown' || e.key === 'ArrowRight' ? 1 : e.key === 'ArrowUp' || e.key === 'ArrowLeft' ? -1 : 0;
    if (!delta) return;
    e.preventDefault();
    setAutoPaused(true);
    const next = (index + delta + fronts.length) % fronts.length;
    setCurrent(fronts[next].id);
    tabs.current[next]?.focus();
  };

  return (
    <section ref={section} id="servicos" aria-labelledby="servicos-title" className="relative overflow-hidden py-20 md:py-24">
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_50%_40%_at_80%_30%,rgba(37,99,235,0.12),transparent_70%)]" />
      <div className="mx-auto max-w-[1228px] px-6">
        <Stagger className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <StaggerItem>
            <p className="ef-eyebrow mb-4">Serviços · três frentes</p>
            <h2 id="servicos-title" className="ef-h2 max-w-2xl">
              Da primeira análise à solução em funcionamento.
            </h2>
          </StaggerItem>
          <StaggerItem as="p" className="max-w-md text-[17px] leading-relaxed text-subtle-dark">
            As três frentes se alternam para mostrar as possibilidades. Selecione uma para explorar no seu ritmo.
          </StaggerItem>
        </Stagger>

        <div className="mt-10 grid gap-6 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.4fr)] lg:gap-8">
          {/* seletor */}
          <div role="tablist" aria-label="Frentes de atuação" aria-orientation="vertical" className="flex flex-col gap-3" onKeyDown={onKey} onPointerEnter={() => setAutoPaused(true)} onFocusCapture={() => setAutoPaused(true)}>
            {fronts.map((f, i) => {
              const on = f.id === current;
              return (
                <button
                  key={f.id}
                  ref={(el) => (tabs.current[i] = el)}
                  role="tab"
                  id={`tab-${f.id}`}
                  aria-selected={on}
                  aria-controls={`panel-${f.id}`}
                  tabIndex={on ? 0 : -1}
                  onClick={() => {
                    setAutoPaused(true);
                    setCurrent(f.id);
                  }}
                  className={cn(
                    'group relative overflow-hidden rounded-2xl border p-5 text-left transition-colors duration-300 md:p-6',
                    on ? 'border-brand/50 bg-[#0f1b31]' : 'border-ink-line bg-ink-2/60 hover:border-white/20 hover:bg-ink-2'
                  )}
                >
                  {on && (
                    <motion.span
                      layoutId="front-glow"
                      aria-hidden
                      className="absolute inset-y-0 left-0 w-[3px] bg-brand shadow-[0_0_18px_rgba(34,211,238,0.8)]"
                      transition={{ duration: reduced ? 0 : 0.45, ease: EASE }}
                    />
                  )}
                  <span className="flex items-baseline justify-between gap-4">
                    <span className={cn('font-mono text-[12px] tracking-[0.16em]', on ? 'text-brand' : 'text-[#5f7a93]')}>{f.n}</span>
                    <span className={cn('text-[12px] font-semibold uppercase tracking-[0.12em]', on ? 'text-brand-soft' : 'text-[#5f7a93]')}>{f.short}</span>
                  </span>
                  <span className={cn('mt-3 block font-display text-[22px] font-bold leading-tight md:text-[24px]', on ? 'text-white' : 'text-[#c6d4e1]')}>
                    {f.title}
                  </span>
                </button>
              );
            })}
          </div>

          {/* palco: visual + conteúdo da frente selecionada */}
          <div className="relative overflow-hidden rounded-3xl border border-ink-line bg-gradient-to-b from-[#0d1729] to-[#0a1221]">
            <div ref={stage} aria-hidden className="relative h-[220px] border-b border-ink-line bg-[radial-gradient(ellipse_at_center,rgba(34,211,238,0.07),transparent_70%)] sm:h-[260px]">
              <div aria-hidden className="ef-dots absolute inset-0" />
              <motion.div
                  key={`${current}-${playing}`}
                  className="absolute inset-0 p-4 sm:p-6"
                  initial={{ opacity: 0, filter: reduced ? 'none' : 'blur(6px)' }}
                  animate={{ opacity: 1, filter: 'blur(0px)' }}
                  transition={{ duration: 0.35, ease: EASE }}
                >
                  <VisualPlaying.Provider value={playing}>
                    <Visual />
                  </VisualPlaying.Provider>
                </motion.div>
            </div>

            {fronts.map((f) => {
              const on = f.id === current;
              return (
                <div key={f.id} role="tabpanel" id={`panel-${f.id}`} aria-labelledby={`tab-${f.id}`} hidden={!on} tabIndex={0} className="p-6 outline-none md:p-8">
                  {on && (
                    <motion.div initial={{ opacity: 0, y: reduced ? 0 : 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45, ease: EASE }}>
                      <h3 className="font-display text-[26px] font-bold leading-tight text-white">{f.title}</h3>
                      <p className="mt-3 max-w-[620px] text-[16.5px] leading-relaxed text-subtle-dark">{f.text}</p>
                      <p className="mt-6 font-mono text-[11px] uppercase tracking-[0.16em] text-[#7f9bb3]">O que pode ser desenvolvido</p>
                      <ul className="mt-3 grid gap-2.5 sm:grid-cols-2">
                        {f.examples.map((ex) => (
                          <li key={ex} className="flex gap-2.5 text-[15px] leading-snug text-[#dbe7f2]">
                            <Check className="mt-0.5 h-4 w-4 shrink-0 text-brand" aria-hidden />
                            {ex}
                          </li>
                        ))}
                      </ul>
                      <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3">
                        <a
                          href={waLink(f.cta.message)}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={() => track('whatsapp_click', { location: `servicos_${f.id}` })}
                          className="group inline-flex min-h-[48px] items-center gap-2 rounded-[14px] bg-brand px-6 font-bold text-ink transition-colors hover:bg-[#67E8F9]"
                        >
                          {f.cta.label}
                          <ArrowRight className="h-[18px] w-[18px] transition-transform duration-200 group-hover:translate-x-1" aria-hidden />
                        </a>
                        {f.id === 'solucoes' && (
                          <a href="#produtos" className="inline-flex min-h-[44px] items-center gap-1.5 font-semibold text-brand hover:text-[#67E8F9]">
                            Ver produtos <ArrowRight size={16} aria-hidden />
                          </a>
                        )}
                      </div>
                    </motion.div>
                  )}
                  {/* texto sempre no HTML (indexável), mesmo com a aba fechada */}
                  {!on && (
                    <div>
                      <h3>{f.title}</h3>
                      <p>{f.text}</p>
                      <ul>
                        {f.examples.map((ex) => (
                          <li key={ex}>{ex}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
