import { ArrowRight, Check, MessagesSquare } from 'lucide-react';
import Link from 'next/link';
import { OrganizationStructuredData } from '@/components/seo/StructuredData';
import { SiteFooter, SiteHeader } from './site-chrome';
import { site } from './content/shared';
import { waLink } from './content/experience';
import { fontVars } from './fonts';
import { ContentProvider } from './content-context';
import { LeadProvider } from './lead-context';
import { geral } from './content/geral';
import { FinalCta } from './final-cta';
import { WhatsAppFab } from './whatsapp-fab';
import { SmoothScroll } from './smooth-scroll';
import { Reveal, Stagger, StaggerItem } from './primitives';
import { HeroExperience } from './experience/hero-experience';
import { AutomationDemo, Cycle4E, ServicesExperience } from './experience/lazy';

const products = [
  { name: 'SDR', note: 'Produto próprio da EficienciIA', href: '/sdr', description: 'Agente SDR no WhatsApp que conversa com leads, faz a qualificação e pode marcar reuniões conforme as regras da empresa.' },
  { name: 'TAG Link Pro', note: 'Produto próprio da EficienciIA' },
  { name: 'Rotina', note: 'Produto próprio da EficienciIA' },
];

const problems = [
  'Tarefas manuais que se repetem todos os dias',
  'Leads que demoram a receber atendimento',
  'Processos comerciais difíceis de acompanhar',
  'Informações espalhadas por ferramentas diferentes',
  'Equipes ocupadas com atividades operacionais',
  'Vontade de usar IA, sem saber por onde começar',
];

const reasons = [
  'Visão estratégica e técnica',
  'Experiência em IA e automação',
  'Soluções personalizadas',
  'Integração entre sistemas',
  'Foco em problemas reais',
  'Acompanhamento próximo',
];

/**
 * Home (/): narrativa em sequência
 * ecossistema 3D → problemas → três frentes → demonstração → Ciclo 4E → produtos → por que → contato.
 */
export function SalesHome() {
  return (
    <div className={`ef ${fontVars} min-h-screen bg-ink text-white`}>
      <OrganizationStructuredData
        name="Eficienci IA"
        url={site.url}
        logo={`${site.url}/logo.png`}
        description={site.tagline}
        address={{
          streetAddress: 'Rua Assis Figueiredo, 1000',
          addressLocality: 'Poços de Caldas',
          addressRegion: 'MG',
          postalCode: '37701-000',
          addressCountry: 'BR',
        }}
        contactPoint={{ telephone: '+55-35-99140-4064', contactType: 'customer service' }}
      />
      {/* sem JS, nada fica escondido esperando animação */}
      <noscript>
        <style>{`.ef [style*="opacity:0"],.ef [style*="opacity: 0"]{opacity:1!important;transform:none!important}`}</style>
      </noscript>
      <SmoothScroll smooth={false} />
      <ContentProvider content={geral}>
        <LeadProvider>
          <SiteHeader />
          <main>
            <HeroExperience />

            <section id="problemas" aria-labelledby="problemas-title" className="relative border-b border-ink-line bg-[#0a1221] py-24 md:py-28">
              <div className="mx-auto max-w-[1228px] px-6">
                <Stagger className="grid gap-6 md:grid-cols-[1.1fr_1fr] md:items-end">
                  <StaggerItem>
                    <p className="ef-eyebrow mb-4">O que está travando sua operação?</p>
                    <h2 id="problemas-title" className="ef-h2 max-w-3xl">
                      Sua equipe merece mais tempo para o trabalho que importa.
                    </h2>
                  </StaggerItem>
                  <StaggerItem as="p" className="max-w-md text-[17px] leading-relaxed text-subtle-dark md:justify-self-end">
                    Se algum destes pontos é familiar, existe espaço para IA e automação na sua operação.
                  </StaggerItem>
                </Stagger>
                <Stagger as="ul" className="mt-12 grid gap-px overflow-hidden rounded-2xl border border-ink-line bg-ink-line sm:grid-cols-2 lg:grid-cols-3">
                  {problems.map((item, i) => (
                    <StaggerItem as="li" key={item} className="group flex gap-4 bg-[#0a1221] p-6 transition-colors duration-300 hover:bg-[#0e1a2f]">
                      <span className="font-mono text-[12px] tracking-[0.14em] text-[#5f7a93] transition-colors group-hover:text-brand">0{i + 1}</span>
                      <span className="text-[16.5px] leading-snug text-[#dbe7f2]">{item}</span>
                    </StaggerItem>
                  ))}
                </Stagger>
              </div>
            </section>

            <ServicesExperience />

            <AutomationDemo />

            <Cycle4E />

            <section id="produtos" aria-labelledby="produtos-title" className="border-b border-ink-line bg-[#0a1221] py-24 md:py-28">
              <div className="mx-auto max-w-[1228px] px-6">
                <Stagger className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
                  <StaggerItem>
                    <p className="ef-eyebrow mb-4">Produtos EficienciIA</p>
                    <h2 id="produtos-title" className="ef-h2">
                      Soluções próprias para conhecer.
                    </h2>
                  </StaggerItem>
                  <StaggerItem as="p" className="max-w-xl text-[17px] leading-relaxed text-subtle-dark">
                    Além dos projetos sob medida, temos produtos próprios. Fale com nossa equipe para conhecer cada solução e entender se ela atende ao que sua empresa precisa.
                  </StaggerItem>
                </Stagger>
                <Stagger className="mt-12 grid gap-4 md:grid-cols-3">
                  {products.map((product) => (
                    <StaggerItem key={product.name}>
                      <article className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-ink-line bg-ink p-6 transition-colors duration-300 hover:border-brand/40 md:p-7">
                        <div aria-hidden className="pointer-events-none absolute -right-16 -top-16 h-40 w-40 rounded-full bg-brand/10 opacity-0 blur-3xl transition-opacity duration-500 group-hover:opacity-100" />
                        <div className="mb-6 grid h-11 w-11 place-items-center rounded-xl border border-brand/25 bg-brand/10 text-brand">
                          <MessagesSquare size={20} aria-hidden />
                        </div>
                        <p className="text-[11.5px] font-bold uppercase tracking-[0.14em] text-brand-soft">{product.note}</p>
                        <h3 className="mt-2 font-display text-[26px] font-bold">{product.name}</h3>
                        <p className="mt-3 flex-1 text-[15px] leading-relaxed text-subtle-dark">
                          {product.description ?? 'Conheça o propósito, os recursos disponíveis e as condições desta solução com nosso time.'}
                        </p>
                        {product.href ? (
                          <Link href={product.href} className="mt-6 inline-flex min-h-[44px] items-center gap-2 font-semibold text-brand hover:text-[#67e8f9]">
                            Conhecer {product.name} <ArrowRight size={17} aria-hidden />
                          </Link>
                        ) : (
                          <a
                            href={waLink(`Olá! Tenho interesse no produto ${product.name}.`)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="mt-6 inline-flex min-h-[44px] items-center gap-2 font-semibold text-brand hover:text-[#67e8f9]"
                          >
                            Conhecer {product.name} <ArrowRight size={17} aria-hidden />
                          </a>
                        )}
                      </article>
                    </StaggerItem>
                  ))}
                </Stagger>
              </div>
            </section>

            <section aria-labelledby="porque-title" className="py-24 md:py-28">
              <div className="mx-auto grid max-w-[1228px] gap-10 px-6 md:grid-cols-[.8fr_1.2fr] md:items-center">
                <Reveal>
                  <p className="ef-eyebrow mb-4">Por que a EficienciIA</p>
                  <h2 id="porque-title" className="ef-h2">
                    Tecnologia guiada pelos desafios reais do negócio.
                  </h2>
                </Reveal>
                <Stagger as="ul" className="grid gap-3 sm:grid-cols-2">
                  {reasons.map((item) => (
                    <StaggerItem as="li" key={item} className="flex items-center gap-3 rounded-xl border border-ink-line bg-ink-2/60 p-4 text-[16px]">
                      <Check className="shrink-0 text-brand" size={18} aria-hidden />
                      {item}
                    </StaggerItem>
                  ))}
                </Stagger>
              </div>
            </section>

            <FinalCta />
          </main>
          <SiteFooter />
          <WhatsAppFab />
        </LeadProvider>
      </ContentProvider>
    </div>
  );
}
