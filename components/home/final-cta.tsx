'use client';

import { useRef, useState, type FormEvent, type ReactNode } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, ChevronDown, Loader2, MessageCircle, Quote } from 'lucide-react';
import { cn } from '@/lib/utils';
import { isValidBRPhone, maskBRPhone } from '@/lib/calculator/validate';
import { useContent } from './content-context';
import { offer, site, whatsappHref } from './content/shared';
import { useLead } from './lead-context';
import { Container, CtaLink, DrawCheck, EASE, Reveal, Stagger, StaggerItem, useReduced } from './primitives';
import { track } from './track';

type Field = 'name' | 'phone' | 'company';
type Errors = Partial<Record<Field, string>>;

const PRIVACY = 'Política de Privacidade';

const UTM_KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'gclid', 'fbclid'];

const formContext: Record<string, { eyebrow: string; title: string; support: string; nextStep: string }> = {
  geral: {
    eyebrow: 'Vamos começar pelo seu cenário',
    title: 'O que pode ficar mais simples na sua empresa?',
    support: 'Conte um pouco sobre a operação. A gente ajuda a encontrar por onde começar.',
    nextStep: 'Onde está o principal desafio?',
  },
  whatsapp: {
    eyebrow: 'Um primeiro passo para o seu atendimento',
    title: 'Como estão as conversas com seus leads?',
    support: 'Vamos entender o seu WhatsApp e descobrir onde a automação pode ajudar.',
    nextStep: 'O que acontece hoje no seu atendimento?',
  },
  crm: {
    eyebrow: 'Vamos olhar para o seu funil',
    title: 'Seus leads estão avançando como deveriam?',
    support: 'Conte como sua equipe organiza contatos, oportunidades e follow-ups.',
    nextStep: 'Qual parte do comercial mais precisa de atenção?',
  },
  processos: {
    eyebrow: 'Vamos olhar para a sua operação',
    title: 'Qual tarefa repetitiva você tiraria da frente?',
    support: 'Com algumas informações, já podemos mapear onde sua equipe ganha tempo.',
    nextStep: 'Em qual área o trabalho manual pesa mais?',
  },
  sdr: {
    eyebrow: 'Vamos falar sobre seu time comercial',
    title: 'Como sua equipe transforma leads em conversas?',
    support: 'Conte como funciona a qualificação e o primeiro contato com seus leads.',
    nextStep: 'Onde o processo comercial mais trava?',
  },
};

export function FinalCta() {
  const { finalCta, leaks, slug, testimonials } = useContent();
  const f = finalCta.form;
  const copy = formContext[slug] ?? formContext.geral;
  const [lgpdBefore, lgpdAfter] = f.lgpd.split(PRIVACY);
  const reduced = useReduced();
  const { marked } = useLead();
  const formRef = useRef<HTMLFormElement>(null);
  const [values, setValues] = useState({ name: '', phone: '', company: '', team: '', source: '' });
  const [errors, setErrors] = useState<Errors>({});
  const [touched, setTouched] = useState<Partial<Record<Field, boolean>>>({});
  const [status, setStatus] = useState<'idle' | 'sending' | 'done' | 'error'>('idle');
  const [step, setStep] = useState<0 | 1>(0);

  const validate = (v = values): Errors => {
    const e: Errors = {};
    if (v.name.trim().length < 2) e.name = f.errors.name;
    if (!isValidBRPhone(v.phone)) e.phone = f.errors.phone;
    if (v.company.trim().length < 2) e.company = f.errors.company;
    return e;
  };

  const advanceStep = () => {
    const stepErrors: Errors = {};
    if (values.name.trim().length < 2) stepErrors.name = f.errors.name;
    if (values.company.trim().length < 2) stepErrors.company = f.errors.company;
    setTouched((current) => ({ ...current, name: true, company: true }));
    setErrors((current) => ({ ...current, name: stepErrors.name, company: stepErrors.company }));
    const first = (['name', 'company'] as Field[]).find((key) => stepErrors[key]);
    if (first) {
      formRef.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }
    setStep(1);
  };

  const set = <K extends keyof typeof values>(key: K, value: (typeof values)[K]) => {
    const next = { ...values, [key]: value };
    setValues(next);
    if (touched[key as Field]) setErrors(validate(next));
  };

  const blur = (key: Field) => {
    setTouched((t) => ({ ...t, [key]: true }));
    setErrors((prev) => ({ ...prev, [key]: validate()[key] }));
  };

  const leakTexts = marked.map((i) => leaks.items[i]);
  const miniTestimonial = testimonials.items[0];
  const miniQuote = miniTestimonial.quote.split('. ')[0];

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (step === 0) {
      advanceStep();
      return;
    }
    const errs = validate();
    setErrors(errs);
    setTouched({ name: true, phone: true, company: true });
    const first = (['name', 'phone', 'company'] as Field[]).find((k) => errs[k]);
    if (first) {
      formRef.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }

    setStatus('sending');
    const params = new URLSearchParams(window.location.search);
    const utms = Object.fromEntries(UTM_KEYS.filter((k) => params.get(k)).map((k) => [k, params.get(k)]));
    const payload = {
      origem: 'home-diagnostico',
      landing: slug,
      respostas: { [f.team]: values.team, [f.source]: values.source },
      nome: values.name.trim(),
      whatsapp: values.phone,
      empresa: values.company.trim(),
      pessoas_atendimento: values.team,
      origem_leads: values.source,
      lgpd_aceite: true,
      vazamentos: leakTexts,
      ...utms,
      pagina_origem: window.location.href,
      referrer: document.referrer || undefined,
      enviado_em: new Date().toISOString(),
      // compatibilidade com o fluxo atual do n8n
      name: values.name.trim(),
      telefone: values.phone,
    };

    try {
      const res = await fetch(site.webhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error(String(res.status));
      track('generate_lead', { location: 'final_cta' });
      setStatus('done');
    } catch {
      setStatus('error');
    }
  };

  const done = status === 'done';

  return (
    <section id="contato" aria-labelledby="contato-title" className="ef-section bg-ink text-white">
      <Container className="grid items-start gap-12 lg:grid-cols-[1fr_1fr] lg:gap-16">
        <Reveal>
          <h2 id="contato-title" className="ef-h2">
            {finalCta.title}
          </h2>
          <p className="mt-5 max-w-[520px] text-[17px] text-subtle-dark md:text-[18px]">{finalCta.support}</p>
          <Stagger as="ul" className="mt-8 flex flex-col gap-4">
            {finalCta.checks.map((c, i) => (
              <StaggerItem as="li" key={c} className="flex gap-3 text-[17px]">
                <DrawCheck className="mt-0.5 text-brand" delay={0.1 + i * 0.08} />
                {c}
              </StaggerItem>
            ))}
          </Stagger>
          <figure className="mt-8 max-w-[560px] rounded-2xl border border-white/10 bg-white/[0.035] p-5">
            <Quote className="h-5 w-5 text-brand" aria-hidden="true" />
            <blockquote className="mt-3 text-[14px] leading-6 text-white/90">“{miniQuote}.”</blockquote>
            <figcaption className="mt-3 text-[12px] leading-5 text-subtle-dark">
              <span className="font-bold text-white">{miniTestimonial.name}</span> · {miniTestimonial.role}
            </figcaption>
          </figure>
          <p className="mt-8 text-[16px] text-subtle-dark">
            {finalCta.whatsappLead}{' '}
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => track('whatsapp_click', { location: 'final_cta' })}
              className="inline-flex min-h-[44px] items-center gap-1.5 font-bold text-brand-soft underline decoration-brand decoration-2 underline-offset-4 hover:text-brand"
            >
              <MessageCircle className="h-4 w-4" strokeWidth={2} aria-hidden />
              {finalCta.whatsappLink}
            </a>
          </p>
        </Reveal>

        <Reveal delay={0.1}>
          <div className="[perspective:1400px]">
            <motion.div
              className="relative [transform-style:preserve-3d]"
              initial={false}
              animate={{ rotateY: done && !reduced ? 180 : 0 }}
              transition={{ duration: 0.8, ease: EASE }}
            >
              {/* frente: formulário */}
              <div
                className={cn(
                  'ef-light rounded-[24px] bg-surface p-6 text-copy transition-[visibility] [backface-visibility:hidden] md:p-8',
                  // some do tab order depois que o card vira (meio do flip)
                  done && 'invisible',
                  done && !reduced && 'delay-[400ms]'
                )}
              >
                <p className="mb-2 text-[11px] font-bold uppercase tracking-[0.14em] text-brand-ink">{copy.eyebrow}</p>
                <h3 className="max-w-[420px] font-display text-[25px] font-bold leading-tight tracking-[-0.03em] md:text-[28px]">{copy.title}</h3>
                <p className="mt-2 max-w-[430px] text-[14px] leading-6 text-subtle">{copy.support}</p>
                <div className="mt-4 rounded-[14px] border border-brand-ink/15 bg-[#F0FDFA] px-4 py-3.5">
                  <p className="text-[14px] font-bold text-copy">
                    Diagnóstico por {offer.diagnostic.price}
                    <span className="ml-1 font-medium text-subtle">· 100% abatido na implementação</span>
                  </p>
                  <p className="mt-1 text-[12px] leading-[1.55] text-subtle">
                    Pronto em até 7 dias. {offer.guarantee.text}
                  </p>
                </div>
                <form ref={formRef} onSubmit={onSubmit} noValidate className="mt-6 flex flex-col gap-4">
                  <input type="hidden" name="vazamentos" value={leakTexts.join(' | ')} />
                  <div>
                    <div className="mb-2 flex items-center justify-between text-[11px] font-semibold text-subtle">
                      <span>{step === 0 ? '01 · Sobre você' : '02 · Seu desafio'}</span>
                      <span>{step + 1} de 2</span>
                    </div>
                    <div
                      className="h-1 overflow-hidden rounded-full bg-[#E2E8F0]"
                      role="progressbar"
                      aria-label="Progresso do formulário"
                      aria-valuemin={0}
                      aria-valuemax={2}
                      aria-valuenow={step + 1}
                    >
                      <motion.div
                        className="h-full rounded-full bg-brand-ink"
                        animate={{ width: step === 0 ? '50%' : '100%' }}
                        transition={{ duration: reduced ? 0 : 0.35, ease: EASE }}
                      />
                    </div>
                  </div>

                  <AnimatePresence mode="wait" initial={false}>
                    {step === 0 ? (
                      <motion.div
                        key="about"
                        initial={reduced ? false : { opacity: 0, x: 14 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={reduced ? undefined : { opacity: 0, x: -10 }}
                        transition={{ duration: reduced ? 0 : 0.22, ease: EASE }}
                        className="flex flex-col gap-4"
                      >
                        <TextField
                          name="name"
                          label={f.name}
                          autoComplete="name"
                          value={values.name}
                          error={errors.name}
                          onChange={(v) => set('name', v)}
                          onBlur={() => blur('name')}
                        />
                        <TextField
                          name="company"
                          label={f.company}
                          autoComplete="organization"
                          value={values.company}
                          error={errors.company}
                          onChange={(v) => set('company', v)}
                          onBlur={() => blur('company')}
                        />
                        <SelectField name="team" label={f.team} placeholder={f.selectPlaceholder} options={f.teamOptions} value={values.team} onChange={(v) => set('team', v)} />
                        <button
                          type="button"
                          onClick={advanceStep}
                          className="mt-1 inline-flex min-h-[54px] items-center justify-center gap-2 rounded-[14px] bg-brand px-6 text-[15px] font-bold text-ink transition-colors duration-200 hover:bg-[#67E8F9]"
                        >
                          Continuar
                          <ArrowRight className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </motion.div>
                    ) : (
                      <motion.div
                        key="challenge"
                        initial={reduced ? false : { opacity: 0, x: 14 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={reduced ? undefined : { opacity: 0, x: -10 }}
                        transition={{ duration: reduced ? 0 : 0.22, ease: EASE }}
                        className="flex flex-col gap-4"
                      >
                        <TextField
                          name="phone"
                          label={f.phone}
                          type="tel"
                          inputMode="tel"
                          autoComplete="tel-national"
                          placeholder={f.phonePlaceholder}
                          value={values.phone}
                          error={errors.phone}
                          onChange={(v) => set('phone', maskBRPhone(v))}
                          onBlur={() => blur('phone')}
                        />
                        <fieldset>
                          <legend className="text-[14px] font-semibold text-copy">{copy.nextStep}</legend>
                          <p className="mt-1 text-[12px] text-subtle">Escolha a opção que mais se aproxima. Você pode explicar melhor na conversa.</p>
                          <div className="mt-3 grid gap-2 sm:grid-cols-2">
                            {f.sourceOptions.map((option) => {
                              const selected = values.source === option;
                              return (
                                <label
                                  key={option}
                                  className={cn(
                                    'flex min-h-[46px] cursor-pointer items-center gap-2.5 rounded-[12px] border px-3 py-2 text-[13px] leading-5 transition-colors focus-within:ring-2 focus-within:ring-brand-ink/30',
                                    selected ? 'border-brand-ink bg-[#ECFEFF] text-copy' : 'border-[#CBD5E1] bg-white text-subtle hover:border-[#94A3B8]'
                                  )}
                                >
                                  <input
                                    className="sr-only"
                                    type="radio"
                                    name="source"
                                    value={option}
                                    checked={selected}
                                    onChange={() => set('source', option)}
                                  />
                                  <span className={cn('flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-full border', selected ? 'border-brand-ink' : 'border-[#94A3B8]')} aria-hidden="true">
                                    {selected && <span className="h-2 w-2 rounded-full bg-brand-ink" />}
                                  </span>
                                  <span>{option}</span>
                                </label>
                              );
                            })}
                          </div>
                        </fieldset>

                        <p className="text-[12px] leading-[1.55] text-subtle">
                          {lgpdBefore}
                          <Link href="/privacidade" className="font-semibold text-brand-ink underline underline-offset-2">
                            {PRIVACY}
                          </Link>
                          {lgpdAfter}
                        </p>

                        <div className="mt-1 grid grid-cols-[auto_1fr] gap-3">
                          <button
                            type="button"
                            onClick={() => setStep(0)}
                            className="inline-flex min-h-[54px] items-center justify-center gap-1 rounded-[14px] border border-[#CBD5E1] px-4 text-[14px] font-semibold text-copy transition-colors hover:bg-[#F1F5F9]"
                          >
                            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                            Voltar
                          </button>
                          <button
                            type="submit"
                            disabled={status === 'sending'}
                            className="inline-flex min-h-[54px] items-center justify-center gap-2 rounded-[14px] bg-brand px-4 text-[15px] font-bold text-ink transition-colors duration-200 hover:bg-[#67E8F9] disabled:opacity-70"
                          >
                            {status === 'sending' && <Loader2 className="h-5 w-5 animate-spin" aria-hidden />}
                            {f.submit}
                          </button>
                        </div>
                        <p className="text-center text-[13px] text-subtle" role="status">
                          {status === 'error' ? <span className="font-semibold text-red-700">{f.errors.submit}</span> : f.micro}
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </form>
              </div>

              {/* verso: sucesso */}
              <div
                className={cn(
                  'ef-light absolute inset-0 flex flex-col items-center justify-center rounded-[24px] bg-surface p-8 text-center text-copy',
                  !reduced && '[backface-visibility:hidden] [transform:rotateY(180deg)]',
                  !done && 'invisible'
                )}
              >
                <AnimatePresence>{done && <SuccessCheck reduced={reduced} />}</AnimatePresence>
                <p className="mt-6 max-w-[320px] font-display text-[26px] font-bold leading-tight tracking-[-0.02em]" role="status">
                  {done ? f.success : ''}
                </p>
                <CtaLink href={whatsappHref} location="form_success" className="mt-8" arrow>
                  {f.successCta}
                </CtaLink>
              </div>
            </motion.div>
          </div>
        </Reveal>
      </Container>
    </section>
  );
}

function SuccessCheck({ reduced }: { reduced: boolean }) {
  return (
    <svg viewBox="0 0 64 64" className="h-16 w-16 text-brand-ink" fill="none" aria-hidden>
      <motion.circle
        cx="32"
        cy="32"
        r="29"
        stroke="currentColor"
        strokeWidth="3"
        initial={{ pathLength: reduced ? 1 : 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: reduced ? 0 : 0.6, delay: reduced ? 0 : 0.6, ease: EASE }}
      />
      <motion.path
        d="M20 33l8 8 16-17"
        stroke="currentColor"
        strokeWidth="3.4"
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={{ pathLength: reduced ? 1 : 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: reduced ? 0 : 0.45, delay: reduced ? 0 : 1.05, ease: EASE }}
      />
    </svg>
  );
}

const inputBase =
  'mt-1.5 h-12 w-full rounded-[12px] border bg-surface px-4 text-[16px] text-copy outline-none transition-colors duration-200 placeholder:text-[#64748B]';

function TextField({
  name,
  label,
  value,
  error,
  onChange,
  onBlur,
  type = 'text',
  ...rest
}: {
  name: Field;
  label: string;
  value: string;
  error?: string;
  onChange: (v: string) => void;
  onBlur: () => void;
  type?: string;
  inputMode?: 'tel';
  autoComplete?: string;
  placeholder?: string;
}) {
  const id = `f-${name}`;
  return (
    <div>
      <label htmlFor={id} className="text-[14px] font-semibold text-copy">
        {label} <span className="text-subtle" aria-hidden>*</span>
      </label>
      <input
        id={id}
        name={name}
        type={type}
        required
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onBlur={onBlur}
        aria-invalid={!!error}
        aria-describedby={error ? `err-${name}` : undefined}
        className={cn(inputBase, error ? 'border-red-600' : 'border-[#CBD5E1] focus:border-brand-ink')}
        {...rest}
      />
      <FieldError id={`err-${name}`}>{error}</FieldError>
    </div>
  );
}

function SelectField({
  name,
  label,
  placeholder,
  options,
  value,
  onChange,
}: {
  name: string;
  label: string;
  placeholder: string;
  options: string[];
  value: string;
  onChange: (v: string) => void;
}) {
  const id = `f-${name}`;
  return (
    <div>
      <label htmlFor={id} className="text-[14px] font-semibold text-copy">
        {label}
      </label>
      <div className="relative">
        <select
          id={id}
          name={name}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className={cn(inputBase, 'appearance-none border-[#CBD5E1] pr-10 focus:border-brand-ink', !value && 'text-[#64748B]')}
        >
          <option value="">{placeholder}</option>
          {options.map((o) => (
            <option key={o} value={o} className="text-copy">
              {o}
            </option>
          ))}
        </select>
        <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 mt-[3px] h-4 w-4 -translate-y-1/2 text-subtle" aria-hidden />
      </div>
    </div>
  );
}

function FieldError({ id, children }: { id: string; children?: ReactNode }) {
  return (
    <AnimatePresence initial={false}>
      {children && (
        <motion.p
          id={id}
          initial={{ opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="mt-1.5 text-[13px] font-semibold text-red-700"
        >
          {children}
        </motion.p>
      )}
    </AnimatePresence>
  );
}
