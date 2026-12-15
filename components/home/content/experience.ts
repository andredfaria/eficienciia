// Conteúdo da home 3D (/). Os textos ficam aqui, em HTML real; as cenas 3D só ilustram.
// Nada aqui é estatística, cliente ou integração inventada: são descrições do que a EficienciIA faz.

import { site } from './shared';

export const waLink = (message = 'Olá! Quero conversar sobre soluções da EficienciIA para minha empresa.') =>
  `https://wa.me/${site.whatsappNumber}?text=${encodeURIComponent(message)}`;

/* ------------------------------------------------------------------
   Hero: ecossistema. A ordem define a posição de cada módulo na órbita.
------------------------------------------------------------------- */

export type ModuleId = 'whatsapp' | 'crm' | 'erp' | 'apis' | 'database' | 'automation' | 'agents';

export type EcoModule = {
  id: ModuleId;
  label: string;
  role: string;
  detail: string;
  examples: string[];
};

export const ecosystem: EcoModule[] = [
  {
    id: 'whatsapp',
    label: 'WhatsApp',
    role: 'Atendimento inteligente',
    detail: 'Canal onde o cliente já está. Agentes respondem, qualificam e encaminham conversas no horário e nas regras da sua empresa.',
    examples: ['Primeiro atendimento e triagem', 'Qualificação de leads', 'Agendamentos e lembretes'],
  },
  {
    id: 'crm',
    label: 'CRM',
    role: 'Gestão e qualificação de leads',
    detail: 'Cada conversa vira registro: contato, interesse e etapa do funil atualizados sem digitação manual.',
    examples: ['Cadastro automático de leads', 'Movimentação de etapas do funil', 'Tarefas de follow-up'],
  },
  {
    id: 'erp',
    label: 'ERP',
    role: 'Integração empresarial',
    detail: 'Pedidos, estoque e financeiro conversando com o restante da operação, sem retrabalho entre sistemas.',
    examples: ['Consulta de pedidos e status', 'Sincronização de cadastros', 'Lançamentos a partir de eventos'],
  },
  {
    id: 'apis',
    label: 'APIs',
    role: 'Comunicação entre sistemas',
    detail: 'A camada que liga as ferramentas que você já usa. Quando não existe conector pronto, desenvolvemos a integração.',
    examples: ['Integração entre plataformas', 'Webhooks e eventos', 'Conectores sob medida'],
  },
  {
    id: 'database',
    label: 'Banco de dados',
    role: 'Armazenamento e processamento',
    detail: 'Informação organizada e consultável, base para relatórios, dashboards e para que os agentes respondam com dados reais da empresa.',
    examples: ['Estruturação de dados dispersos', 'Bases de conhecimento para agentes', 'Dashboards e indicadores'],
  },
  {
    id: 'automation',
    label: 'Automação',
    role: 'Execução de processos',
    detail: 'Fluxos que executam tarefas repetitivas sozinhos, como os construídos em n8n, com regras claras e registro de cada passo.',
    examples: ['Fluxos em n8n', 'Rotinas agendadas', 'Notificações e aprovações'],
  },
  {
    id: 'agents',
    label: 'Agentes de IA',
    role: 'Interpretação e decisão',
    detail: 'Modelos de linguagem que entendem pedidos, consultam informações e decidem o próximo passo dentro dos limites que você define.',
    examples: ['Agentes de atendimento e SDR', 'Leitura e classificação de documentos', 'Assistentes internos para a equipe'],
  },
];

/* ------------------------------------------------------------------
   Serviços: três frentes
------------------------------------------------------------------- */

export type FrontId = 'consultoria' | 'implementacao' | 'solucoes';

export const fronts: {
  id: FrontId;
  n: string;
  title: string;
  short: string;
  text: string;
  examples: string[];
  cta: { label: string; message: string };
}[] = [
  {
    id: 'consultoria',
    n: '01',
    title: 'Consultoria estratégica',
    short: 'Diagnóstico e plano',
    text: 'Entendemos como sua empresa trabalha, mapeamos processos e apontamos onde IA e automação geram impacto, por prioridade. Depois, seguimos ao lado da gestão com assessoria contínua.',
    examples: [
      'Levantamento de processos e gargalos',
      'Oportunidades avaliadas por impacto e esforço',
      'Relatório estratégico e plano de ação',
      'Assessoria contínua para gestores e equipes',
    ],
    cta: { label: 'Planejar próximos passos', message: 'Olá! Quero conversar sobre consultoria estratégica em IA.' },
  },
  {
    id: 'implementacao',
    n: '02',
    title: 'Implementação e automação',
    short: 'Sistemas conectados',
    text: 'Tiramos as melhorias do papel: agentes de IA, automações e integrações construídos sobre os sistemas que você já usa, sem parar a operação.',
    examples: [
      'Agentes de IA e atendimento no WhatsApp',
      'Fluxos automatizados em n8n',
      'Integração com CRM, ERP, APIs e bancos de dados',
      'Dashboards e sistemas web sob medida',
    ],
    cta: { label: 'Descrever um desafio', message: 'Olá! Quero conversar sobre implementação de automações e integrações.' },
  },
  {
    id: 'solucoes',
    n: '03',
    title: 'Soluções e produtos',
    short: 'Prontos para usar',
    text: 'Produtos próprios da EficienciIA para problemas recorrentes das empresas, que podem ser adaptados às regras do seu negócio.',
    examples: [
      'SDR: agente comercial no WhatsApp',
      'TAG Link Pro',
      'Rotina',
      'Plataformas e ferramentas sob medida',
    ],
    cta: { label: 'Conhecer os produtos', message: 'Olá! Quero conhecer os produtos da EficienciIA.' },
  },
];

/* ------------------------------------------------------------------
   Ciclo 4E
------------------------------------------------------------------- */

export const cycle = {
  eyebrow: 'Metodologia · Ciclo 4E',
  title: 'Um ciclo, não uma linha de chegada.',
  support:
    'Comprar ferramenta é fácil. O difícil é saber o que automatizar, em que ordem, e como o time vai usar. Por isso começamos pelo negócio e só depois colocamos a IA para trabalhar.',
  steps: [
    {
      id: 'escutar',
      title: 'Escutar',
      kicker: 'Entrada',
      text: 'Mergulhamos no seu negócio: processos, gargalos e necessidades. Só avançamos quando entendemos onde a IA vai gerar impacto real.',
      out: 'Mapa da operação e dos problemas',
    },
    {
      id: 'explorar',
      title: 'Explorar',
      kicker: 'Diagnóstico',
      text: 'Analisamos processos, testamos hipóteses e desenhamos o plano certo para o seu contexto, priorizado por retorno.',
      out: 'Oportunidades priorizadas e plano de ação',
    },
    {
      id: 'executar',
      title: 'Executar',
      kicker: 'Construção',
      text: 'Construímos e integramos as soluções aos seus sistemas, em entregas curtas e sem parar a operação.',
      out: 'Automações, agentes e integrações em uso',
    },
    {
      id: 'evoluir',
      title: 'Evoluir',
      kicker: 'Melhoria contínua',
      text: 'Acompanhamos o uso, medimos, ajustamos o que não performa e ampliamos o que funciona. E o ciclo recomeça, mais informado.',
      out: 'Novas oportunidades: de volta ao Escutar',
    },
  ],
};

/* ------------------------------------------------------------------
   Demonstração ilustrativa de automação (WhatsApp → resposta)
------------------------------------------------------------------- */

export const demo = {
  eyebrow: 'Demonstração interativa',
  title: 'Como uma mensagem vira uma ação.',
  support:
    'Um exemplo de atendimento inteligente no WhatsApp. Selecione cada etapa para ver o que entra, o que sai e qual componente trabalha em cada momento.',
  disclaimer: 'Demonstração ilustrativa. Os dados são fictícios e o fluxo real é desenhado para cada empresa.',
  steps: [
    {
      id: 'msg',
      label: 'Mensagem',
      component: 'WhatsApp',
      title: 'O cliente envia uma mensagem',
      text: 'A conversa começa no canal que o cliente já usa, a qualquer hora.',
      input: 'Cliente digita no WhatsApp',
      output: '"Oi! Vocês fazem instalação em Poços? Queria um orçamento para sexta."',
    },
    {
      id: 'agent',
      label: 'Agente de IA',
      component: 'Agente de IA',
      title: 'O agente recebe e interpreta',
      text: 'O agente lê a mensagem com o contexto da empresa: serviços, regiões atendidas e regras de atendimento.',
      input: 'Texto da mensagem + histórico do contato',
      output: 'Pedido de orçamento · cidade: Poços de Caldas · data desejada: sexta',
    },
    {
      id: 'intent',
      label: 'Intenção',
      component: 'Classificação',
      title: 'O sistema identifica a intenção',
      text: 'A intenção define o caminho: orçamento, suporte, dúvida ou outro fluxo combinado com a empresa.',
      input: 'Dados extraídos pelo agente',
      output: 'intenção = orçamento · prioridade = alta · região atendida = sim',
    },
    {
      id: 'crm',
      label: 'CRM',
      component: 'CRM',
      title: 'O CRM recebe as informações',
      text: 'O lead é criado ou atualizado com origem, interesse e etapa, sem ninguém digitar nada.',
      input: 'Contato + intenção + dados do pedido',
      output: 'Lead "Orçamento instalação" na etapa Qualificado',
    },
    {
      id: 'automation',
      label: 'Automação',
      component: 'Automação',
      title: 'A automação executa a próxima ação',
      text: 'O fluxo consulta a agenda, reserva um horário e avisa a pessoa responsável pela visita.',
      input: 'Lead qualificado + agenda da equipe',
      output: 'Horário sexta 14h reservado · responsável notificado',
    },
    {
      id: 'reply',
      label: 'Resposta',
      component: 'WhatsApp',
      title: 'O cliente recebe a resposta',
      text: 'Em poucos segundos o cliente recebe a confirmação. Casos fora das regras vão para uma pessoa da equipe.',
      input: 'Confirmação do agendamento',
      output: '"Tudo certo! Reservei sexta às 14h para a visita técnica. Posso confirmar?"',
    },
  ],
};
