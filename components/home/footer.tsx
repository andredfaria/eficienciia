'use client';

import Link from 'next/link';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { footer, landingPages, site, whatsappHref } from './content/shared';
import { Container, Logo } from './primitives';
import { track } from './track';

export function Footer() {
  const year = new Date().getFullYear();
  const legal = [site.cnpj && `CNPJ ${site.cnpj}`, site.cityUf, `© ${year}`].filter(Boolean).join(' · ');
  const links = site.email
    ? [footer.links[0], { label: site.email, href: `mailto:${site.email}`, external: true }, ...footer.links.slice(1)]
    : footer.links;
  const usefulLinks = links.filter((link) => !link.href.startsWith('https://wa.me/'));

  return (
    <footer className="ef-footer relative isolate overflow-hidden border-t border-ink-line bg-[#080E19] text-white">
      <div className="ef-footer__glow" aria-hidden="true" />
      <Container className="relative z-10 py-12 md:py-16">
        <div className="flex flex-col justify-between gap-8 md:flex-row md:items-end">
          <div className="max-w-[440px]">
            <p className="ef-eyebrow mb-4 !text-[11px] !tracking-[0.16em]">Tecnologia aplicada a negócios</p>
            <Logo className="!text-[27px]" />
            <p className="mt-4 max-w-[360px] text-[14px] leading-6 text-subtle-dark">{site.tagline}</p>
          </div>

          <div className="flex flex-col items-start gap-4 md:items-end">
            <span className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-subtle-dark">
              <span className="ef-footer__status" aria-hidden="true" />
              Prontos para o próximo desafio
            </span>
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => track('whatsapp_click', { location: 'footer' })}
              className="ef-footer__cta group inline-flex min-h-12 items-center gap-3 rounded-full border border-brand/30 bg-brand/[0.04] px-5 text-[14px] font-semibold text-brand-soft transition-colors duration-300 hover:border-brand/60 hover:bg-brand/10"
            >
              Chame no WhatsApp
              <ArrowUpRight className="h-4 w-4 text-cyan-300 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
            </a>
          </div>
        </div>

        <div className="my-9 h-px bg-gradient-to-r from-cyan-300/35 via-white/10 to-transparent md:my-11" />

        <div className="grid gap-9 sm:grid-cols-2 md:grid-cols-[1.15fr_1fr_1fr] md:gap-12">
          <nav aria-label="Soluções">
            <p className="mb-3 text-[11px] font-bold uppercase tracking-[0.14em] text-white/50">Soluções</p>
            <ul className="flex flex-col">
              {landingPages.map((page) => (
                <li key={page.href}>
                  <Link href={page.href} className="ef-footer__link group/link inline-flex min-h-9 items-center gap-2 text-[14px] text-subtle-dark">
                    <span>{page.label}</span>
                    <ArrowRight className="h-3.5 w-3.5 -translate-x-1 text-cyan-300 opacity-0 transition-all duration-300 group-hover/link:translate-x-0 group-hover/link:opacity-100" aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label="Links úteis e redes sociais">
            <p className="mb-3 text-[11px] font-bold uppercase tracking-[0.14em] text-white/50">Explore</p>
            <ul className="flex flex-col">
              {usefulLinks.map((link) => (
                <li key={link.label}>
                  {link.external ? (
                    <a
                      href={link.href}
                      target={link.href.startsWith('mailto:') ? undefined : '_blank'}
                      rel="noopener noreferrer"
                      className="ef-footer__link group/link inline-flex min-h-9 items-center gap-2 text-[14px] text-subtle-dark"
                    >
                      <span>{link.label}</span>
                      <ArrowUpRight className="h-3.5 w-3.5 -translate-y-0.5 text-cyan-300 opacity-0 transition-opacity duration-300 group-hover/link:opacity-100" aria-hidden="true" />
                    </a>
                  ) : (
                    <Link href={link.href} className="ef-footer__link group/link inline-flex min-h-9 items-center gap-2 text-[14px] text-subtle-dark">
                      <span>{link.label}</span>
                      <ArrowRight className="h-3.5 w-3.5 -translate-x-1 text-cyan-300 opacity-0 transition-all duration-300 group-hover/link:translate-x-0 group-hover/link:opacity-100" aria-hidden="true" />
                    </Link>
                  )}
                </li>
              ))}
            </ul>
          </nav>

          <div className="md:justify-self-end">
            <p className="mb-3 text-[11px] font-bold uppercase tracking-[0.14em] text-white/50">Onde estamos</p>
            <p className="text-[14px] text-subtle-dark">{site.cityUf}</p>
            <p className="mt-1 text-[13px] text-white/40">Atendemos empresas em todo o Brasil.</p>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-3 border-t border-white/[0.08] pt-5 text-[12px] text-white/40 sm:flex-row sm:items-center sm:justify-between">
          <p>{legal}</p>
          <p className="tracking-wide">Feito para simplificar o que pode ser melhor.</p>
        </div>
      </Container>
    </footer>
  );
}
