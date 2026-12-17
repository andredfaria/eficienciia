import type { Metadata } from 'next';
import { SalesHome } from '@/components/home/sales-home';

export const metadata: Metadata = {
  title: 'EficienciIA | Consultoria de inteligência artificial para empresas',
  description:
    'Automatize tarefas manuais e devolva tempo à sua equipe. Conectamos IA, WhatsApp, CRM e processos. Diagnóstico de R$ 160, abatido na implementação.',
  alternates: { canonical: 'https://eficienciia.com.br/' },
  openGraph: {
    title: 'EficienciIA | Consultoria de inteligência artificial para empresas',
    description:
      'Mais tempo para sua equipe e menos trabalho repetitivo. Diagnóstico por R$ 160, 100% abatido na implementação.',
    type: 'website',
    url: 'https://eficienciia.com.br/',
    siteName: 'EficienciIA',
    locale: 'pt_BR',
  },
};

export default function Home() {
  return <SalesHome />;
}
