import './globals.css';
import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import { Toaster } from "@/components/ui/toaster";
import Script from 'next/script';
import { GoogleAnalytics } from '@/components/seo/GoogleAnalytics';
import { MetaPixel } from '@/components/seo/MetaPixel';

const inter = Inter({ 
  subsets: ['latin'],
  variable: '--font-inter',
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://eficienciia.com.br';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  applicationName: 'Eficienci IA',
  title: {
    default: 'Eficienci IA | Consultoria e automação com IA para empresas',
    template: '%s | Eficienci IA'
  },
  description:
    'Identificamos onde a IA gera mais retorno no seu negócio e implementamos: atendimento no WhatsApp, CRM automático e processos internos sem trabalho manual. Diagnóstico por R$ 160.',
  keywords: [
    'agentes de IA',
    'agente autônomo',
    'automação com IA',
    'assistente virtual',
    'IA no WhatsApp',
    'integração CRM ERP',
    'remarketing automático',
    'coleta de dados',
    'dashboard de performance',
    'RPA',
    'LLM',
    'automação de atendimento',
    'automação de e-mail'
  ],
  authors: [{ name: 'Eficienci IA' }],
  creator: 'Eficienci IA',
  publisher: 'Eficienci IA',
  category: 'technology',
  openGraph: {
    type: 'website',
    url: siteUrl,
    siteName: 'Eficienci IA',
    title: 'Eficienci IA | Consultoria e automação com IA para empresas',
    description:
      'Identificamos onde a IA gera mais retorno no seu negócio e implementamos: atendimento no WhatsApp, CRM automático e processos internos sem trabalho manual. Diagnóstico por R$ 160.',
    locale: 'pt_BR',
    images: [
      {
        url: '/hero-illustration.png',
        width: 1200,
        height: 630,
        alt: 'Eficienci IA agentes de IA e automação empresarial'
      }
    ]
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Eficienci IA | Consultoria e automação com IA para empresas',
    description:
      'Identificamos onde a IA gera mais retorno no seu negócio e implementamos: atendimento no WhatsApp, CRM automático e processos internos sem trabalho manual. Diagnóstico por R$ 160.',
    images: ['/hero-illustration.png']
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-snippet': -1,
      'max-image-preview': 'large',
      'max-video-preview': -1
    }
  },
  alternates: {
    canonical: siteUrl
  },
  icons: {
    icon: '/favicon.ico'
  }
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="pt-BR" className="dark scroll-smooth">
      <body className={`${inter.className} ${inter.variable} antialiased selection:bg-primary/20 selection:text-foreground`}>
        {children}
        <Toaster />
        <GoogleAnalytics />
        <MetaPixel />
        <Script id="microsoft-clarity" strategy="afterInteractive">
          {`(function(c,l,a,r,i,t,y){
            c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};
            t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;
            y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);
          })(window, document, "clarity", "script", "zu9860y723");`}
        </Script>
        <Script
          id="ld-json-organization"
          type="application/ld+json"
          strategy="afterInteractive"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              '@context': 'https://schema.org',
              '@type': 'Organization',
              name: 'Eficienci IA',
              url: siteUrl,
              logo: `${siteUrl}/logo.png`,
              sameAs: [
                'https://www.linkedin.com/in/andre-de-faria/',
                'https://www.instagram.com/eficienci.ia/'
              ]
            })
          }}
        />
        <Script
          id="ld-json-website"
          type="application/ld+json"
          strategy="afterInteractive"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              '@context': 'https://schema.org',
              '@type': 'WebSite',
              name: 'Eficienci IA',
              url: siteUrl,
              inLanguage: 'pt-BR'
            })
          }}
        />
        <Script
          async
          src="https://testes-ackee.jqd7au.easypanel.host/tracker.js"
          data-ackee-server="https://testes-ackee.jqd7au.easypanel.host"
          data-ackee-domain-id="b53929ad-51e8-44d2-afd6-9f890751f49f"
        />
      </body>
    </html>
  );
}