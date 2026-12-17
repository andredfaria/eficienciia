import { ArrowRight, MessagesSquare } from 'lucide-react';
import Link from 'next/link';
import { OrganizationStructuredData } from '@/components/seo/StructuredData';
import { SiteFooter, SiteHeader } from './site-chrome';
import { proof, site } from './content/shared';
import { waLink } from './content/experience';
import { fontVars } from './fonts';
import { ContentProvider } from './content-context';
import { LeadProvider } from './lead-context';
import { geral } from './content/geral';
import { FinalCta } from './final-cta';
import { WhatsAppFab } from './whatsapp-fab';
import { SmoothScroll } from './smooth-scroll';
import { Stagger, StaggerItem } from './primitives';
import { Testimonials } from './testimonials';
import { HeroExperience } from './experience/hero-experience';
import { AutomationDemo, Cycle4E, ServicesExperience } from './experience/lazy';

const products = [
  { name: 'SDR', note: 'Produto próprio da EficienciIA', href: '/sdr', description: 'Agente de IA que conversa com leads no WhatsApp, aplica seus critérios de qualificação e pode marcar reuniões conforme as regras da empresa.' },
];

const problems = [
  'Tarefas manuais que se repetem todos os dias',
  'Leads que demoram a receber atendimento',
  'Processos comerciais difíceis de acompanhar',
  'Informações espalhadas por ferramentas diferentes',
  'Equipes ocupadas com atividades operacionais',
  'Vontade de usar IA, sem saber por onde começar',
];

function ClientProofBar() {
  return (
    <section aria-label="Clientes e resultados" className="border-b border-ink-line bg-[#080e19]">
      <div className="mx-auto grid max-w-[1228px] gap-8 px-6 py-8 md:py-9 xl:grid-cols-[.8fr_1.2fr] xl:items-center">
        <div>
          <p className="mb-4 text-[11px] font-bold uppercase tracking-[0.15em] text-[#7f9bb3]">{proof.clientsLabel}</p>
          <ul className="flex flex-wrap gap-2.5" aria-label="Clientes">
            {proof.clients.map((client) => (
              <li key={client} className="inline-flex min-h-11 items-center rounded-xl border border-white/10 bg-white/[0.025] px-4 font-display text-[15px] font-bold tracking-[-0.02em] text-white/85 transition-colors hover:border-brand/35 hover:text-white">
                {client}
              </li>
            ))}
          </ul>
        </div>

        <div>
          <p className="mb-4 text-[11px] font-bold uppercase tracking-[0.15em] text-[#7f9bb3]">Impacto observado</p>
          <Stagger as="ul" className="grid gap-3 sm:grid-cols-3" amount={0.3}>
            {proof.stats.map((stat) => {
              const value = stat.static ?? `${stat.prefix ?? ''}${stat.value ?? ''}${stat.suffix ?? ''}`;
              return (
                <StaggerItem as="li" key={stat.text} className="border-l border-brand/35 pl-4">
                  <p className="font-display text-[23px] font-bold leading-none tracking-[-0.03em] text-brand">{value}</p>
                  <p className="mt-2 text-[12px] leading-[1.45] text-subtle-dark">{stat.text}</p>
                </StaggerItem>
              );
            })}
          </Stagger>
        </div>
      </div>
    </section>
  );
}

/**
 * Home (/): narrativa em sequência
 * ecossistema 3D → prova social → problemas → serviços → demonstração → Ciclo 4E → produtos → depoimentos → contato.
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
            <ClientProofBar />
            <AutomationDemo />

            <section id="problemas" aria-labelledby="problemas-title" className="relative border-b border-ink-line bg-[#0a1221] py-16 md:py-20">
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
                <div className="mt-8 flex flex-col gap-3 border-t border-ink-line pt-6 sm:flex-row sm:items-center sm:justify-between">
                  <p className="text-[15px] text-subtle-dark">
                    Reconheceu <strong className="text-white">2 ou mais</strong>? Veja quanto isso custa.
                  </p>
                  <Link href={site.calculatorHref} className="inline-flex min-h-11 items-center gap-2 font-semibold text-brand transition-colors hover:text-white">
                    Calcular quanto estou perdendo <ArrowRight size={17} aria-hidden />
                  </Link>
                </div>
              </div>
            </section>

            <ServicesExperience />

            <Cycle4E />

            <section id="produtos" aria-labelledby="produtos-title" className="border-b border-ink-line bg-[#0a1221] py-24 md:py-28">
              <div className="mx-auto max-w-[1228px] px-6">
                <Stagger className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
                  <StaggerItem>
                    <p className="ef-eyebrow mb-4">Produtos EficienciIA</p>
                    <h2 id="produtos-title" className="ef-h2">
                      Um produto próprio para conversas comerciais.
                    </h2>
                  </StaggerItem>
                  <StaggerItem as="p" className="max-w-xl text-[17px] leading-relaxed text-subtle-dark">
                    Um agente de IA para atender, qualificar e encaminhar leads no WhatsApp seguindo as regras da sua empresa.
                  </StaggerItem>
                </Stagger>
                <Stagger className="mt-10 grid max-w-[760px] gap-4">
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
                          {product.description}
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
                            Chame no WhatsApp <ArrowRight size={17} aria-hidden />
                          </a>
                        )}
                      </article>
                    </StaggerItem>
                  ))}
                </Stagger>
              </div>
            </section>

            <Testimonials />

            <FinalCta />
          </main>
          <SiteFooter />
          <WhatsAppFab />
        </LeadProvider>
      </ContentProvider>
    </div>
  );
}
