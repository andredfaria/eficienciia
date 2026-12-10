import Link from 'next/link';
import { ArrowDown, ArrowRight, Bot, CalendarDays, Check, Headphones, LockKeyhole, MessageSquareText, Settings2, Users } from 'lucide-react';
import { SiteFooter, SiteHeader } from '@/components/home/site-chrome';
import { fontVars } from '@/components/home/fonts';
import { site } from '@/components/home/content/shared';

const whatsapp = `https://wa.me/${site.whatsappNumber}?text=${encodeURIComponent('Olá! Quero conhecer o produto SDR da EficienciIA.')}`;

const features = [
  {
    icon: Bot,
    title: 'Conversa, qualifica e encaminha',
    text: 'O agente conversa com o lead pelo WhatsApp, responde dúvidas com base nas informações da empresa, registra dados e identifica quando é hora de chamar uma pessoa.',
    bullets: ['Regras do sistema controlam qualificação, agenda e mensagens obrigatórias', 'Não agenda leads que não atendem aos critérios', 'Registra informações, consulta a base da empresa e transfere quando necessário'],
  },
  {
    icon: CalendarDays,
    title: 'Agenda conectada à equipe',
    text: 'O SDR consulta horários livres na agenda Google dos consultores e agenda reuniões conforme as políticas configuradas pela empresa.',
    bullets: ['Considera disponibilidade real e reuniões já marcadas', 'Configure duração, dias, horários, feriados e período de busca', 'Distribui reuniões entre consultores; pode criar link do Google Meet e enviar confirmação'],
  },
  {
    icon: Headphones,
    title: 'Pessoas no controle da conversa',
    text: 'A equipe acompanha as conversas em uma central e pode assumir ou devolver o atendimento à IA com um clique. Quando uma pessoa assume, ela tem prioridade.',
    bullets: ['Filtros de conversas por IA, atendimento humano, agendamentos e grupos', 'Resumo da conversa e dados coletados sobre o lead', 'Copiloto com resumo e três sugestões de resposta para o operador'],
  },
  {
    icon: Settings2,
    title: 'Agente configurado para sua empresa',
    text: 'Ajuste objetivo, tom de voz, regras, perguntas frequentes e objeções. Escolha se o agente deve buscar reuniões ou apenas conversar.',
    bullets: ['Teste conversas simuladas sem enviar mensagens reais', 'Histórico de versões e opção de restaurar configurações', 'Consulta a informações da empresa em planilhas Google publicadas'],
  },
];

export function SdrPage() {
  return (
    <div className={`ef ${fontVars} min-h-screen bg-ink text-white`}>
      <SiteHeader />
      <main>
        <section className="relative isolate overflow-hidden border-b border-ink-line">
          <div aria-hidden className="tech-grid absolute inset-0 -z-10 opacity-40" />
          <div className="mx-auto grid max-w-[1228px] gap-12 px-6 pb-20 pt-36 md:grid-cols-[1.1fr_.9fr] md:items-center md:pb-28 md:pt-44">
            <div>
              <Link href="/#produtos" className="text-sm font-semibold text-brand hover:text-cyan-200">← Produtos EficienciIA</Link>
              <p className="mb-5 mt-7 text-sm font-bold uppercase tracking-[.18em] text-brand">SDR · Agente de IA para WhatsApp</p>
              <h1 className="max-w-3xl text-4xl font-bold leading-[1.08] tracking-tight md:text-6xl">Seu primeiro atendimento comercial, pronto para conversar.</h1>
              <p className="mt-6 max-w-2xl text-lg leading-8 text-slate-300">O SDR conversa com seus leads no WhatsApp, entende o que procuram, aplica seus critérios de qualificação e pode marcar reuniões. Quando é preciso, passa o atendimento para sua equipe.</p>
              <div className="mt-9 flex flex-col gap-3 sm:flex-row">
                <a href={whatsapp} target="_blank" rel="noreferrer" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-brand px-6 font-bold text-ink transition hover:bg-cyan-200">Quero conhecer o SDR <ArrowRight size={18} /></a>
                <a href="#como-funciona" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-ink-line px-6 font-semibold transition hover:border-brand/70">Ver como funciona <ArrowDown size={17} /></a>
              </div>
              <p className="mt-5 text-sm text-slate-400">Atendimento automatizado com regras claras e sua equipe no controle.</p>
            </div>
            <div className="rounded-3xl border border-ink-line bg-[#111a2e]/90 p-7 md:p-9">
              <div className="flex items-center gap-3"><span className="grid h-11 w-11 place-items-center rounded-xl bg-brand/10 text-brand"><MessageSquareText size={21} /></span><div><p className="font-bold">Atendimento comercial</p><p className="text-sm text-slate-400">Uma conversa, do primeiro contato à reunião</p></div></div>
              <div className="mt-7 space-y-4 text-sm leading-6">
                <div className="max-w-[90%] rounded-2xl rounded-tl-sm bg-[#1c2940] p-4 text-slate-200">Oi! Tenho interesse e queria saber mais.</div>
                <div className="ml-auto max-w-[90%] rounded-2xl rounded-tr-sm bg-cyan-950/70 p-4 text-slate-100">Claro. Posso entender um pouco do que você procura e verificar se faz sentido agendarmos uma conversa?</div>
                <div className="max-w-[90%] rounded-2xl rounded-tl-sm bg-[#1c2940] p-4 text-slate-200">Sim, gostaria de conversar com alguém.</div>
                <div className="ml-auto flex max-w-[90%] items-start gap-2 rounded-2xl rounded-tr-sm bg-cyan-950/70 p-4 text-slate-100"><Users className="mt-1 shrink-0 text-brand" size={16} />Vou encaminhar você para a equipe.</div>
              </div>
              <p className="mt-5 text-xs leading-5 text-slate-500">Exemplo ilustrativo. As mensagens e regras são configuradas para cada empresa.</p>
            </div>
          </div>
        </section>

        <section id="como-funciona" className="border-b border-ink-line bg-[#0e1728] py-20 md:py-24">
          <div className="mx-auto max-w-[1228px] px-6">
            <p className="text-sm font-bold uppercase tracking-[.18em] text-brand">Como o SDR ajuda</p>
            <h2 className="mt-3 max-w-3xl text-3xl font-bold md:text-4xl">Menos contatos esperando. Mais conversas bem encaminhadas.</h2>
            <p className="mt-4 max-w-3xl text-lg leading-8 text-slate-300">A IA conduz a conversa; regras do sistema controlam qualificação, agenda e mensagens obrigatórias. O agente atende a qualquer hora, coleta informações importantes e segue os critérios definidos pela empresa. Sua equipe acompanha o contexto e assume quando a conversa pede atenção humana.</p>
            <p className="mt-4 max-w-3xl text-sm leading-6 text-slate-400">O SDR espera o lead concluir a mensagem antes de responder, evita respostas duplicadas entre agentes e se protege de ciclos de conversa com outros bots.</p>
            <div className="mt-10 grid gap-5 md:grid-cols-2">
              {features.map(({ icon: Icon, title, text, bullets }) => <article key={title} className="rounded-2xl border border-ink-line bg-ink p-6 md:p-8"><span className="grid h-11 w-11 place-items-center rounded-xl bg-brand/10 text-brand"><Icon size={22} /></span><h3 className="mt-5 text-xl font-bold">{title}</h3><p className="mt-3 leading-7 text-slate-300">{text}</p><ul className="mt-5 space-y-3">{bullets.map((bullet) => <li key={bullet} className="flex gap-2 text-sm leading-6 text-slate-200"><Check className="mt-1 shrink-0 text-brand" size={16} />{bullet}</li>)}</ul></article>)}
            </div>
          </div>
        </section>

        <section className="py-20 md:py-24">
          <div className="mx-auto grid max-w-[1228px] gap-10 px-6 md:grid-cols-[.8fr_1.2fr] md:items-center">
            <div><p className="text-sm font-bold uppercase tracking-[.18em] text-brand">Integração e controle</p><h2 className="mt-3 text-3xl font-bold md:text-4xl">A operação continua visível para sua equipe.</h2><p className="mt-5 leading-7 text-slate-300">Acompanhe canais, conversas, agendamentos e atividade do agente em um painel. Pause ou reative o atendimento automatizado e intervenha sempre que precisar.</p></div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl border border-ink-line bg-[#111a2e] p-5"><MessageSquareText className="text-brand" size={22} /><h3 className="mt-4 font-bold">Canais de WhatsApp</h3><p className="mt-2 text-sm leading-6 text-slate-300">Conecte pela WhatsApp Cloud API oficial, WAHA, Evolution API ou Quepasa. Veja o estado do canal, pause ou reative e receba um alerta quando houver desconexão. O atendimento também pode incluir grupos, fotos, vídeos e áudios.</p></div>
              <div className="rounded-2xl border border-ink-line bg-[#111a2e] p-5"><Users className="text-brand" size={22} /><h3 className="mt-4 font-bold">Acesso por equipe</h3><p className="mt-2 text-sm leading-6 text-slate-300">Empresas e seus dados ficam separados. Papéis de Dono, Admin e Operador definem o acesso ao painel.</p></div>
              <div className="rounded-2xl border border-ink-line bg-[#111a2e] p-5"><LockKeyhole className="text-brand" size={22} /><h3 className="mt-4 font-bold">Credenciais protegidas</h3><p className="mt-2 text-sm leading-6 text-slate-300">Tokens de conexão são armazenados cifrados. O acesso conta com sessão segura e registro de eventos de login.</p></div>
              <div className="rounded-2xl border border-ink-line bg-[#111a2e] p-5"><CalendarDays className="text-brand" size={22} /><h3 className="mt-4 font-bold">Google Calendar</h3><p className="mt-2 text-sm leading-6 text-slate-300">Conecte a agenda dos membros da equipe, configure horários permitidos, duração, feriados e opções de reunião.</p></div>
            </div>
          </div>
        </section>

        <section className="border-y border-ink-line bg-[#0e1728] py-20 md:py-24"><div className="mx-auto max-w-4xl px-6 text-center"><p className="text-sm font-bold uppercase tracking-[.18em] text-brand">Conheça o SDR</p><h2 className="mt-3 text-3xl font-bold md:text-5xl">Veja como ele pode se encaixar no seu processo comercial.</h2><p className="mx-auto mt-5 max-w-2xl text-lg leading-8 text-slate-300">Converse com a EficienciIA sobre seus canais, regras de atendimento e agenda. A equipe ajuda a avaliar a solução para a sua operação.</p><a href={whatsapp} target="_blank" rel="noreferrer" className="mt-8 inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-brand px-7 font-bold text-ink transition hover:bg-cyan-200">Falar sobre o SDR <ArrowRight size={18} /></a></div></section>
      </main>
      <SiteFooter />
    </div>
  );
}
