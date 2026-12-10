import type { Metadata } from 'next';
import { SalesHome } from '@/components/home/sales-home';

export const metadata: Metadata = {
  title: 'EficienciIA | Consultoria de inteligência artificial para empresas',
  description:
    'Entendemos os processos da sua empresa, identificamos oportunidades de IA e implementamos automações, integrações e sistemas para uma operação mais eficiente.',
  alternates: { canonical: 'https://eficienciia.com.br/' },
  openGraph: {
    title: 'EficienciIA | Consultoria de inteligência artificial para empresas',
    description:
      'Da estratégia à implementação: consultoria, assessoria contínua e soluções tecnológicas para empresas.',
    type: 'website',
    url: 'https://eficienciia.com.br/',
    siteName: 'EficienciIA',
    locale: 'pt_BR',
  },
};

export default function Home() {
  return <SalesHome />;
}
