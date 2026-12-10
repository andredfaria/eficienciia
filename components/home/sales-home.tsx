import { ArrowRight, BrainCircuit, Check, Compass, MessagesSquare, Workflow } from 'lucide-react';
import Link from 'next/link';
import { SiteFooter, SiteHeader } from './site-chrome';
import { site } from './content/shared';
import { fontVars } from './fonts';
import { ContentProvider } from './content-context';
import { LeadProvider } from './lead-context';
import { geral } from './content/geral';
import { FinalCta } from './final-cta';
import { WhatsAppFab } from './whatsapp-fab';

const products = [
  { name: 'SDR', note: 'Produto próprio da EficienciIA', href: '/sdr', description: 'Agente SDR no WhatsApp que conversa com leads, faz a qualificação e pode marcar reuniões conforme as regras da empresa.' },
  { name: 'TAG Link Pro', note: 'Produto próprio da EficienciIA' },
  { name: 'Rotina', note: 'Produto próprio da EficienciIA' },
];
const contact = (message = 'Olá! Quero conversar sobre soluções da EficienciIA para minha empresa.') =>
  `https://wa.me/${site.whatsappNumber}?text=${encodeURIComponent(message)}`;

const services = [
  {
    n: '01', icon: Compass, title: 'Consultoria Estratégica em Inteligência Artificial',
    text: 'Entendemos como sua empresa trabalha, mapeamos processos e identificamos onde IA e automação podem ajudar.',
    points: ['Levantamento de processos e gargalos', 'Oportunidades avaliadas por impacto e prioridade', 'Relatório estratégico e plano de ação'],
    cta: 'Planejar próximos passos',
  },
  {
    n: '02', icon: BrainCircuit, title: 'Assessoria Contínua em IA',
    text: 'Conte com uma parceira tecnológica para orientar decisões e transformar oportunidades em melhorias práticas, ao longo do tempo.',
    points: ['Acompanhamento periódico com gestores e equipes', 'Orientação para adoção de IA e novas ferramentas', 'Recomendações e evolução das iniciativas'],
    cta: 'Conversar sobre assessoria',
  },
  {
    n: '03', icon: Workflow, title: 'Implementação e Desenvolvimento de Sistemas',
    text: 'Tiramos melhorias do plano e construímos soluções alinhadas às necessidades e à realidade da sua operação.',
    points: ['Automações, agentes de IA e atendimento via WhatsApp', 'Integrações entre plataformas e sistemas internos', 'Dashboards, sistemas web e plataformas personalizadas'],
    cta: 'Descrever um desafio',
  },
];

export function SalesHome() {
  return (
    <div className={`ef ${fontVars} min-h-screen bg-ink text-white`}>
      <ContentProvider content={geral}>
      <LeadProvider>
      <SiteHeader />
      <main>
        <section id="hero" className="relative isolate overflow-hidden border-b border-ink-line">
          <div aria-hidden className="tech-grid absolute inset-0 -z-10 opacity-40" />
          <div className="mx-auto grid max-w-[1228px] gap-12 px-6 pb-20 pt-36 md:grid-cols-[1.1fr_.9fr] md:items-center md:pb-28 md:pt-44">
            <div>
              <p className="mb-5 text-sm font-bold uppercase tracking-[.18em] text-brand">Consultoria de IA e tecnologia para empresas</p>
              <h1 className="max-w-3xl text-4xl font-bold leading-[1.08] tracking-tight md:text-6xl">Mais eficiência para sua empresa, da estratégia à implementação.</h1>
              <p className="mt-6 max-w-2xl text-lg leading-8 text-slate-300">Entendemos seus processos, identificamos oportunidades e aplicamos inteligência artificial e tecnologia para tornar o trabalho da sua equipe mais eficiente.</p>
              <div className="mt-9 flex flex-col gap-3 sm:flex-row">
                <a href={contact()} target="_blank" rel="noreferrer" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-brand px-6 font-bold text-ink transition hover:bg-cyan-200">Vamos conversar <ArrowRight size={18} /></a>
                <a href="#produtos" className="inline-flex min-h-12 items-center justify-center rounded-xl border border-ink-line px-6 font-semibold transition hover:border-brand/70">Conheça nossas soluções</a>
              </div>
              <p className="mt-5 text-sm text-slate-400">Menos esforço, mais eficiência.</p>
            </div>
            <div className="rounded-3xl border border-ink-line bg-[#111a2e]/90 p-7 md:p-9">
              <p className="text-sm font-semibold uppercase tracking-widest text-brand">Pensar · Implementar · Evoluir</p>
              <div className="mt-7 space-y-5">
                {[
                  ['Pensar', 'Entender o negócio e encontrar oportunidades que façam sentido.'],
                  ['Implementar', 'Criar automações, agentes de IA e sistemas conectados à operação.'],
                  ['Evoluir', 'Acompanhar a adoção e melhorar as soluções com a equipe.'],
                ].map(([title, text]) => <div key={title} className="flex gap-4"><span className="mt-1 grid h-7 w-7 shrink-0 place-items-center rounded-full bg-brand/10 text-brand"><Check size={16} /></span><div><h2 className="font-bold">{title}</h2><p className="mt-1 text-sm leading-6 text-slate-300">{text}</p></div></div>)}
              </div>
            </div>
          </div>
        </section>

        <section id="problemas" className="border-b border-ink-line bg-[#0e1728] py-20 md:py-24">
          <div className="mx-auto max-w-[1228px] px-6">
            <p className="text-sm font-bold uppercase tracking-[.18em] text-brand">O que está travando sua operação?</p>
            <h2 className="mt-3 max-w-3xl text-3xl font-bold md:text-4xl">Sua equipe merece mais tempo para fazer o trabalho que importa.</h2>
            <div className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {['Tarefas manuais que se repetem todos os dias', 'Leads que demoram a receber atendimento', 'Processos comerciais difíceis de acompanhar', 'Informações espalhadas por ferramentas diferentes', 'Equipes ocupadas com atividades operacionais', 'Vontade de usar IA, sem saber por onde começar'].map((item) => <div key={item} className="flex gap-3 rounded-2xl border border-ink-line bg-ink p-5 text-slate-200"><span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-brand" />{item}</div>)}
            </div>
          </div>
        </section>

        <section id="servicos" className="py-20 md:py-24">
          <div className="mx-auto max-w-[1228px] px-6">
            <p className="text-sm font-bold uppercase tracking-[.18em] text-brand">Serviços</p>
            <div className="mt-3 flex flex-col justify-between gap-4 md:flex-row md:items-end"><h2 className="max-w-2xl text-3xl font-bold md:text-4xl">Da primeira análise à solução em funcionamento.</h2><p className="max-w-lg text-slate-300">Escolha o apoio que faz sentido para o momento da sua empresa.</p></div>
            <div className="mt-10 grid gap-5 lg:grid-cols-3">
              {services.map(({ n, icon: Icon, title, text, points, cta }) => <article key={n} className="flex h-full flex-col rounded-2xl border border-ink-line bg-[#111a2e] p-6 md:p-7"><div className="flex items-center justify-between"><span className="text-sm font-bold text-brand">{n}</span><Icon className="text-brand" size={23} /></div><h3 className="mt-6 text-xl font-bold leading-snug">{title}</h3><p className="mt-3 min-h-[88px] leading-7 text-slate-300">{text}</p><ul className="mt-5 space-y-3">{points.map((p) => <li key={p} className="flex gap-2 text-sm leading-6 text-slate-200"><Check className="mt-1 shrink-0 text-brand" size={16} />{p}</li>)}</ul><a href={contact(`Olá! Quero conversar sobre: ${title}.`)} target="_blank" rel="noreferrer" className="mt-7 inline-flex items-center gap-2 font-semibold text-brand hover:text-cyan-200">{cta} <ArrowRight size={17} /></a></article>)}
            </div>
          </div>
        </section>

        <section id="produtos" className="border-y border-ink-line bg-[#0e1728] py-20 md:py-24">
          <div className="mx-auto max-w-[1228px] px-6">
            <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end"><div><p className="text-sm font-bold uppercase tracking-[.18em] text-brand">Produtos EficienciIA</p><h2 className="mt-3 text-3xl font-bold md:text-4xl">Soluções próprias para conhecer.</h2></div><p className="max-w-xl leading-7 text-slate-300">Além dos projetos sob medida, temos produtos próprios. Fale com nossa equipe para conhecer cada solução e entender se ela atende ao que sua empresa precisa.</p></div>
            <div className="mt-9 grid gap-4 md:grid-cols-3">
              {products.map((product) => <article key={product.name} className="rounded-2xl border border-ink-line bg-ink p-6"><div className="mb-5 grid h-11 w-11 place-items-center rounded-xl bg-brand/10 text-brand"><MessagesSquare size={21} /></div><p className="text-xs font-bold uppercase tracking-widest text-brand">{product.note}</p><h3 className="mt-2 text-2xl font-bold">{product.name}</h3><p className="mt-3 text-sm leading-6 text-slate-300">{product.description ?? 'Conheça o propósito, os recursos disponíveis e as condições desta solução com nosso time.'}</p>{product.href ? <Link href={product.href} className="mt-6 inline-flex items-center gap-2 font-semibold text-brand hover:text-cyan-200">Conhecer {product.name} <ArrowRight size={17} /></Link> : <a href={contact(`Olá! Tenho interesse no produto ${product.name}.`)} target="_blank" rel="noreferrer" className="mt-6 inline-flex items-center gap-2 font-semibold text-brand hover:text-cyan-200">Conhecer {product.name} <ArrowRight size={17} /></a>}</article>)}
            </div>
          </div>
        </section>

        <section id="metodo" className="py-20 md:py-24">
          <div className="mx-auto max-w-[1228px] px-6"><p className="text-sm font-bold uppercase tracking-[.18em] text-brand">Como trabalhamos</p><h2 className="mt-3 max-w-2xl text-3xl font-bold md:text-4xl">Um caminho claro, construído com você.</h2><div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">{['Entendemos o negócio', 'Identificamos oportunidades', 'Definimos a solução', 'Implementamos a tecnologia', 'Acompanhamos a evolução'].map((step, i) => <div key={step} className="rounded-2xl border border-ink-line bg-[#111a2e] p-5"><span className="text-sm font-bold text-brand">0{i + 1}</span><p className="mt-4 font-semibold leading-6">{step}</p></div>)}</div></div>
        </section>

        <section className="border-y border-ink-line bg-[#0e1728] py-20 md:py-24"><div className="mx-auto grid max-w-[1228px] gap-10 px-6 md:grid-cols-[.8fr_1.2fr] md:items-center"><div><p className="text-sm font-bold uppercase tracking-[.18em] text-brand">Por que a EficienciIA</p><h2 className="mt-3 text-3xl font-bold md:text-4xl">Tecnologia guiada pelos desafios reais do negócio.</h2></div><ul className="grid gap-4 sm:grid-cols-2">{['Visão estratégica e técnica', 'Experiência em IA e automação', 'Soluções personalizadas', 'Integração entre sistemas', 'Foco em problemas reais', 'Acompanhamento próximo'].map((item) => <li key={item} className="flex items-center gap-3 rounded-xl border border-ink-line bg-ink p-4"><Check className="shrink-0 text-brand" size={18} />{item}</li>)}</ul></div></section>

        <FinalCta />
      </main>
      <SiteFooter />
      <WhatsAppFab />
      </LeadProvider>
      </ContentProvider>
    </div>
  );
}
