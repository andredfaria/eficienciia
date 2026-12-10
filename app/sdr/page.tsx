import type { Metadata } from 'next';
import { SdrPage } from '@/components/products/sdr-page';

export const metadata: Metadata = {
  title: 'SDR com agente de IA no WhatsApp | EficienciIA',
  description:
    'Conheça o SDR da EficienciIA: agente de IA no WhatsApp que conversa com leads, aplica critérios de qualificação, consulta agenda e encaminha para sua equipe.',
  alternates: { canonical: 'https://eficienciia.com.br/sdr' },
  openGraph: {
    title: 'SDR com agente de IA no WhatsApp | EficienciIA',
    description:
      'Atendimento comercial com IA, regras de qualificação, agenda conectada e acompanhamento pela equipe.',
    type: 'website',
    url: 'https://eficienciia.com.br/sdr',
    siteName: 'EficienciIA',
    locale: 'pt_BR',
  },
};

export default function SdrProductPage() {
  return <SdrPage />;
}
