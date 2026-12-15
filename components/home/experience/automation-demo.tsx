'use client';

import { useCallback, useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { motion, useInView } from 'framer-motion';
import { ArrowRight, Bot, CalendarCheck, ChevronLeft, ChevronRight, Filter, Info, MessageCircle, Pause, Play, ScanSearch, Workflow } from 'lucide-react';
import { cn } from '@/lib/utils';
import { demo, waLink } from '../content/experience';
import { EASE, Stagger, StaggerItem, useReducedClient } from '../primitives';
import { track } from '../track';

const ICONS = [MessageCircle, Bot, ScanSearch, Filter, Workflow, CalendarCheck];
const STEP_MS = 3400;

export function AutomationDemo() {
  const reduced = useReducedClient();
  const [current, setCurrent] = useState(0);
  const [prev, setPrev] = useState(0);
  const [playing, setPlaying] = useState(false);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const root = useRef<HTMLElement>(null);
  const inView = useInView(root, { amount: 0.45, once: true });
  const steps = demo.steps;
  const step = steps[current];

  const currentRef = useRef(0);
  currentRef.current = current;
  const go = useCallback((i: number) => {
    setPrev(currentRef.current);
    setCurrent(i);
  }, []);

  // reproduz sozinho uma vez quando a seção aparece; qualquer clique assume o controle
  useEffect(() => {
    if (inView && !reduced) setPlaying(true);
  }, [inView, reduced]);

  useEffect(() => {
    if (!playing) return;
    const id = window.setTimeout(() => {
      if (current >= steps.length - 1) setPlaying(false);
      else go(current + 1);
    }, STEP_MS);
    return () => window.clearTimeout(id);
  }, [playing, current, steps.length, go]);

  const manual = (i: number) => {
    setPlaying(false);
    go(i);
  };

  const onKey = (e: KeyboardEvent) => {
    const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
    if (!d) return;
    e.preventDefault();
    const next = (current + d + steps.length) % steps.length;
    manual(next);
    tabs.current[next]?.focus();
  };

  const forward = current >= prev;
  const isChat = step.id === 'msg' || step.id === 'reply';

  return (
    <section ref={root} id="demonstracao" aria-labelledby="demo-title" className="relative overflow-hidden border-t border-ink-line bg-[#080f1d] py-24 md:py-32">
      <div aria-hidden className="ef-dots pointer-events-none absolute inset-0 opacity-60" />
      <div className="relative mx-auto max-w-[1228px] px-6">
        <Stagger className="grid gap-6 md:grid-cols-[1.2fr_1fr] md:items-end">
          <StaggerItem>
            <p className="ef-eyebrow mb-4">{demo.eyebrow}</p>
            <h2 id="demo-title" className="ef-h2">
              {demo.title}
            </h2>
          </StaggerItem>
          <StaggerItem>
            <p className="text-[17px] leading-relaxed text-subtle-dark">{demo.support}</p>
            <p className="mt-4 inline-flex items-start gap-2 rounded-xl border border-amber-300/20 bg-amber-300/[0.06] px-3 py-2 text-[13px] leading-snug text-amber-100/90">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-200" aria-hidden />
              {demo.disclaimer}
            </p>
          </StaggerItem>
        </Stagger>

        <div className="mt-12 rounded-3xl border border-ink-line bg-gradient-to-b from-[#0d1729] to-[#0a1221] p-4 sm:p-6 md:p-8">
          {/* pipeline */}
          <div role="tablist" aria-label="Etapas do fluxo" onKeyDown={onKey} className="grid grid-cols-3 gap-2 md:flex md:items-center md:gap-0">
            {steps.map((s, i) => {
              const Icon = ICONS[i];
              const on = i === current;
              const done = i < current;
              return (
                <div key={s.id} className="contents md:flex md:flex-1 md:items-center md:last:flex-none">
                  <button
                    ref={(el) => (tabs.current[i] = el)}
                    role="tab"
                    id={`demo-tab-${s.id}`}
                    aria-selected={on}
                    aria-controls="demo-panel"
                    tabIndex={on ? 0 : -1}
                    onClick={() => manual(i)}
                    className={cn(
                      'group relative flex flex-col items-center gap-2 rounded-2xl border px-2 py-3 transition-all duration-300 md:w-[112px] md:shrink-0',
                      on ? 'border-brand/60 bg-brand/[0.08]' : 'border-transparent hover:border-white/10 hover:bg-white/[0.03]'
                    )}
                  >
                    <span
                      className={cn(
                        'relative grid h-12 w-12 place-items-center rounded-2xl border transition-all duration-300',
                        on ? 'border-brand bg-brand text-ink shadow-[0_0_28px_rgba(34,211,238,0.45)]' : done ? 'border-brand/50 bg-brand/10 text-brand' : 'border-ink-line bg-ink text-[#7f9bb3]'
                      )}
                    >
                      <Icon className="h-5 w-5" strokeWidth={1.8} aria-hidden />
                      {on && !reduced && <span aria-hidden className="absolute inset-0 animate-ping rounded-2xl border border-brand/60 [animation-duration:1.8s]" />}
                    </span>
                    <span className="font-mono text-[10px] tracking-[0.14em] text-[#5f7a93]">0{i + 1}</span>
                    <span className={cn('text-center text-[13px] font-semibold leading-tight', on ? 'text-white' : 'text-[#9fb3c8]')}>{s.label}</span>
                  </button>
                  {i < steps.length - 1 && (
                    <div aria-hidden className="relative mx-1 hidden h-px flex-1 bg-ink-line md:block">
                      <div className={cn('absolute inset-y-0 left-0 bg-brand/70 transition-[width] duration-700 ease-expo', i < current ? 'w-full' : 'w-0')} />
                      {/* pacote de dados atravessando a conexão que acabou de ser usada */}
                      {i === current - 1 && forward && !reduced && (
                        <motion.span
                          key={`pkt-${current}`}
                          className="absolute -top-[3px] h-[7px] w-[7px] rounded-full bg-white shadow-[0_0_12px_3px_rgba(34,211,238,0.9)]"
                          initial={{ left: '0%', opacity: 0 }}
                          animate={{ left: '100%', opacity: [0, 1, 1, 0] }}
                          transition={{ duration: 0.8, ease: 'easeInOut' }}
                        />
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* barra de progresso do fluxo */}
          <div aria-hidden className="mt-5 h-[2px] overflow-hidden rounded-full bg-ink-line">
            <motion.div className="h-full bg-brand" animate={{ width: `${((current + 1) / steps.length) * 100}%` }} transition={{ duration: 0.6, ease: EASE }} />
          </div>

          {/* detalhe da etapa */}
          <div id="demo-panel" role="tabpanel" aria-labelledby={`demo-tab-${step.id}`} aria-live="polite" className="mt-8">
            <motion.div
                key={step.id}
                initial={{ opacity: 0, x: reduced ? 0 : forward ? 24 : -24 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.4, ease: EASE }}
                className="grid gap-6 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.5fr)] lg:gap-10"
              >
                <div>
                  <p className="inline-flex items-center gap-2 rounded-full border border-brand/30 bg-brand/10 px-3 py-1 text-[12px] font-semibold uppercase tracking-[0.12em] text-brand-soft">
                    Etapa 0{current + 1} · {step.component}
                  </p>
                  <h3 className="mt-4 font-display text-[26px] font-bold leading-tight text-white">{step.title}</h3>
                  <p className="mt-3 text-[16px] leading-relaxed text-subtle-dark">{step.text}</p>
                </div>

                <div className="grid items-stretch gap-3 md:grid-cols-[minmax(0,1fr)_40px_minmax(0,1fr)]">
                  <DataCard kind="Entrada" text={step.input} />
                  <div aria-hidden className="relative hidden items-center justify-center md:flex">
                    <div className="h-px w-full bg-ink-line" />
                    {!reduced && (
                      <motion.span
                        key={`flow-${step.id}`}
                        className="absolute h-2 w-2 rounded-full bg-brand shadow-[0_0_10px_2px_rgba(34,211,238,0.8)]"
                        initial={{ left: '0%' }}
                        animate={{ left: ['0%', '100%'] }}
                        transition={{ duration: 1.2, repeat: Infinity, ease: 'easeInOut', delay: 0.3 }}
                      />
                    )}
                    <ArrowRight className="absolute right-0 h-4 w-4 text-brand" />
                  </div>
                  <DataCard kind="Saída" text={step.output} highlight chat={isChat} />
                </div>
              </motion.div>
          </div>

          {/* controles */}
          <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-ink-line pt-6">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => manual(Math.max(0, current - 1))}
                disabled={current === 0}
                aria-label="Etapa anterior"
                className="grid h-11 w-11 place-items-center rounded-full border border-ink-line text-white transition hover:border-brand/60 disabled:opacity-30"
              >
                <ChevronLeft size={18} />
              </button>
              <button
                type="button"
                onClick={() => manual(Math.min(steps.length - 1, current + 1))}
                disabled={current === steps.length - 1}
                aria-label="Próxima etapa"
                className="grid h-11 w-11 place-items-center rounded-full border border-ink-line text-white transition hover:border-brand/60 disabled:opacity-30"
              >
                <ChevronRight size={18} />
              </button>
              <button
                type="button"
                onClick={() => {
                  if (playing) setPlaying(false);
                  else {
                    if (current === steps.length - 1) go(0);
                    setPlaying(true);
                  }
                }}
                className="ml-1 inline-flex min-h-[44px] items-center gap-2 rounded-full border border-ink-line px-4 text-[14px] font-semibold text-white transition hover:border-brand/60"
              >
                {playing ? <Pause size={15} aria-hidden /> : <Play size={15} aria-hidden />}
                {playing ? 'Pausar' : current === steps.length - 1 ? 'Ver de novo' : 'Reproduzir fluxo'}
              </button>
            </div>
            <a
              href={waLink('Olá! Vi a demonstração no site e quero entender como seria uma automação assim na minha empresa.')}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => track('whatsapp_click', { location: 'demo' })}
              className="group inline-flex min-h-[48px] items-center gap-2 rounded-[14px] bg-brand px-6 font-bold text-ink transition-colors hover:bg-[#67E8F9]"
            >
              Quero um fluxo assim
              <ArrowRight className="h-[18px] w-[18px] transition-transform group-hover:translate-x-1" aria-hidden />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

function DataCard({ kind, text, highlight, chat }: { kind: string; text: string; highlight?: boolean; chat?: boolean }) {
  return (
    <div className={cn('rounded-2xl border p-4', highlight ? 'border-brand/30 bg-brand/[0.05]' : 'border-ink-line bg-ink/60')}>
      <p className="font-mono text-[10.5px] uppercase tracking-[0.16em] text-[#7f9bb3]">{kind}</p>
      {chat ? (
        <p className="mt-3 inline-block rounded-2xl rounded-tl-sm bg-[#1a2a45] px-3.5 py-2.5 text-[14.5px] leading-snug text-white">{text}</p>
      ) : (
        <p className={cn('mt-3 font-mono text-[13px] leading-relaxed', highlight ? 'text-[#dbe7f2]' : 'text-[#9fb3c8]')}>{text}</p>
      )}
    </div>
  );
}
