/**
 * Every string the page shows lives here, so copy can be edited (and checked
 * against PRODUCT.md's "do not invent" list) without opening a component.
 *
 * A value in [brackets] is a placeholder for a fact the owner has not supplied.
 * It renders as-is, visibly, until replaced.
 */

export const site = {
  name: 'FLTR',
  url: 'https://fltr.com.br',
  title: 'FLTR — Software sem ruído',
  description:
    'Sistemas web e aplicativos sob medida, do banco de dados à interface. Desenvolvimento de software por Fernando Filter.',
  signature: 'Software sem ruído.',
  email: 'contato@fltr.com.br',
  social: [
    { label: 'GitHub', href: 'https://github.com/fernandofilter' },
    { label: 'LinkedIn', href: 'https://www.linkedin.com/in/fernandofilter' },
  ],
} as const;

export const nav = {
  links: [
    { label: 'Soluções', href: '#solucoes' },
    { label: 'Projetos', href: '#projetos' },
    { label: 'Rota', href: '#rota' },
    { label: 'Perguntas', href: '#perguntas' },
  ],
  cta: { label: 'Contar meu projeto', href: '#contato' },
} as const;

export const hero = {
  title: ['Software', 'sem', 'ruído.'],
  lead: 'Sistemas e aplicativos sob medida, do banco de dados à interface.',
  body: 'Você descreve o problema. Eu entendo, desenho, construo e coloco no ar.',
  primary: { label: 'Contar meu projeto', href: '#contato' },
  secondary: { label: 'Ver como funciona', href: '#rota' },
  tagsLeft: ['FLTR · Desenvolvimento de software', 'Sistemas · Apps · Integrações'],
  tagsRight: ['Sob medida', 'Atendimento remoto'],
  photoAlt:
    'Montanha nevada à noite, com um pico central iluminado por luz fria e cordilheiras na névoa ao redor.',
  peakLabel: 'Pico · alvo',
  hud: {
    title: 'Ciclo de entrega',
    chip: '4 etapas',
    steps: ['Entendimento', 'Arquitetura', 'Código', 'Entrega'],
  },
} as const;

export const diagnostico = {
  n: '01',
  label: 'Diagnóstico',
  title: ['Quanto ruído', 'tem na sua', 'operação?'],
  body: 'Marque o que acontece hoje. O painel mede o ruído e aponta por onde eu começaria.',
  note: 'Leitura ilustrativa — não é diagnóstico',
  meter: 'Nível de ruído',
  start: 'Por onde eu começaria',
  empty: 'Marque o que acontece hoje',
  // Level by number of symptoms ticked (0..6), and its label.
  levels: [8, 26, 42, 58, 74, 88, 96],
  tags: ['Sem leitura', 'Ruído moderado', 'Ruído moderado', 'Ruído alto', 'Ruído alto', 'Ruído crítico', 'Ruído crítico'],
  symptoms: [
    { label: 'Planilhas e mensagens viraram o sistema', rec: 'Painéis e ferramentas internas' },
    { label: 'Digito o mesmo dado em vários lugares', rec: 'Integrações e automações' },
    { label: 'Meus sistemas não conversam entre si', rec: 'Integrações e automações' },
    { label: 'O sistema atual é lento ou instável', rec: 'Sistemas web (reforma por partes)' },
    { label: 'Minha equipe externa não acessa o que precisa', rec: 'Aplicativo mobile' },
    { label: 'Tenho uma ideia de produto ainda no papel', rec: 'MVP para produto novo' },
  ],
};

export const solucoes = {
  n: '02',
  label: 'Soluções',
  title: ['O que posso', 'construir para você.'],
  body: 'Cinco formas de trabalhar. Todas terminam com software no ar, não com documento.',
  note: 'Escopo e exemplos: sugestão — confirmar',
  more: 'Não achou o seu caso? Conte mesmo assim',
  items: [
    {
      title: 'Sistemas web sob medida',
      body: 'Gestão, pedidos, estoque, agendamento, portais de cliente. Começo pelo que mais pesa na sua rotina.',
      ex: 'Ex.: ERP leve · CRM · portal',
      art: [
        '+--------------------+',
        '| o o o              |',
        '+------+-------------+',
        '| ==== | #### ###    |',
        '| ==== | ....... ..  |',
        '| ==== | ####  ##    |',
        '+------+-------------+',
      ],
    },
    {
      title: 'Aplicativos mobile',
      body: 'iOS e Android a partir de uma base de código. Do protótipo à publicação nas lojas.',
      ex: 'Ex.: app de campo · app de clientes',
      art: [
        '   .------------.',
        '   | ========== |',
        '   | .......... |',
        '   | [####] [##]|',
        '   | .......... |',
        "   '-----(o)----'",
      ],
    },
    {
      title: 'Painéis e ferramentas internas',
      body: 'Troco planilhas por telas que seu time usa sem treinamento.',
      ex: 'Ex.: dashboards · backoffice',
      art: ['            #', '      #     #   #', '  #   #  #  #   #', '  #   #  #  ##  #', '  -----------------'],
    },
    {
      title: 'Integrações e automações',
      body: 'Conecto seu sistema a pagamentos, ERPs, e-mail, WhatsApp e APIs de terceiros.',
      ex: 'Ex.: APIs · webhooks · rotinas',
      art: [' [A] ---> [ API ] ---> [B]', '          |   ^', '          v   |', '         [  DB  ]'],
    },
    {
      title: 'MVP para produto novo',
      body: 'A primeira versão funcional da sua ideia, para validar com usuários reais.',
      ex: 'Ex.: startup · produto interno',
      art: [
        '          /\\',
        '     /\\  /  \\   /\\',
        '    /  \\/    \\_/  \\',
        '   /                 \\',
        '  /___________________\\',
      ],
    },
  ],
};

export const entrega = {
  n: '03',
  label: 'Entrega',
  title: ['O que fica', 'na sua mão.'],
  note: 'Texto sugerido — confirmar',
  root: 'fltr-projeto/',
  tree: [
    { dir: 'repositorio/', t: 'Código-fonte · [titularidade a confirmar]' },
    { dir: 'demo/', t: 'Versão no ar para você testar' },
    { dir: 'testes/', t: 'Regras que não podem falhar' },
    { dir: 'deploy/', t: 'Ambientes configurados' },
    { dir: 'docs/', t: 'Uso e manutenção, sem enrolação' },
    { dir: 'suporte/', t: 'Suporte pós-entrega · [período a definir]' },
  ],
  before: 'Hoje · planilhas, abas, mensagens',
  after: 'Com sistema · um lugar só',
  hint: 'Mova o cursor',
  alt: 'Comparação: à esquerda, ruído de caracteres que representa planilhas e mensagens soltas; à direita, linhas organizadas que representam um sistema.',
};

export const projetos = {
  n: '04',
  label: 'Projetos',
  title: ['Projetos', 'entregues.'],
  // Placeholders until real projects with real captures and results exist.
  items: [1, 2, 3].map((i) => ({
    name: `[Nome do projeto 0${i}]`,
    problem: '[O problema do cliente, em uma frase.]',
    result: '[Um número real: prazo, usuários ou tempo de resposta.]',
    stack: ['[tecnologia]', '[tecnologia]'],
    shot: `[Captura real — projeto 0${i}]`,
  })),
  more: '+ Projetos 04–06',
  rule: 'Só entram com captura e resultado reais',
};

export const rota = {
  n: '05',
  label: 'Rota',
  title: ['A rota até o cume.'],
  cycle: '[a definir]',
  alt: 'Perfil de elevação com quatro campos: entendimento, arquitetura, código e entrega, do campo base ao cume.',
  steps: [
    {
      camp: 'Campo base',
      t: 'Entendimento',
      body: 'Converso com quem usa o sistema, não só com quem paga. Saio com um escopo de uma página.',
    },
    { camp: 'Campo 1', t: 'Arquitetura', body: 'Desenho dados, telas e integrações. Você aprova antes de eu escrever código.' },
    {
      camp: 'Campo 2',
      t: 'Código',
      body: 'Construo em ciclos curtos, cada um com algo funcionando para você ver. [Duração do ciclo a definir]',
    },
    { camp: 'Cume', t: 'Entrega', body: 'Deploy, documentação e repasse. O suporte continua depois da entrega.' },
  ],
  note: 'Texto das etapas: sugestão — confirmar',
};

export const stack = {
  n: '06',
  label: 'Stack',
  title: ['Ferramentas', 'que eu uso.'],
  body: 'Escolho pelo que o projeto pede, não pela moda do momento.',
  // The real stack per layer has not been supplied yet.
  rows: ['Front-end', 'Back-end', 'Infra'].map((label) => ({ label, items: Array<string>(6).fill('[tecnologia]') })),
};

export const faq = {
  n: '07',
  label: 'Perguntas',
  title: ['Antes de', 'fechar.'],
  body: 'As dúvidas que costumam aparecer na primeira conversa.',
  note: 'Respostas sugeridas — confirmar',
  items: [
    {
      q: 'Quanto custa um sistema sob medida?',
      a: 'Depende do escopo. Depois da primeira conversa envio uma estimativa por escrito, com faixa de valor e de prazo. [Formato de preço a definir]',
    },
    {
      q: 'Quanto tempo leva?',
      a: 'O prazo total sai do escopo, e o primeiro ciclo já termina com algo funcionando. [Prazos a confirmar]',
    },
    { q: 'O código fica comigo?', a: '[Titularidade do repositório e dos acessos a confirmar]' },
    {
      q: 'Já tenho um sistema antigo. Dá para melhorar?',
      a: 'Dá. Primeiro mapeio o que existe, depois decido com você entre reformar por partes ou reescrever.',
    },
    {
      q: 'E se eu precisar de mudanças depois da entrega?',
      a: 'O suporte pós-entrega está incluído. Mudanças maiores entram em novos ciclos. [Período e condições a definir]',
    },
    {
      q: 'Atende clientes de outras cidades?',
      a: 'Sim. O atendimento é remoto: reuniões por videochamada, demos online e comunicação por escrito.',
    },
  ],
};

export const contato = {
  n: '08',
  label: 'Contato',
  title: 'Conte o problema.',
  title2: 'Eu tiro o ruído.',
  body: 'Um briefing de dois minutos já basta para eu responder com os próximos passos.',
  note: 'Texto sugerido — confirmar',
  reply: '[Resposta em até X horas — a definir]',
  prompt: 'fltr ~ novo-projeto',
  needs: ['Sistema web', 'Aplicativo', 'Integração', 'Painel', 'Ainda não sei'],
  whens: ['Agora', 'Em 1–2 meses', 'Sem pressa'],
  send: 'Enviar briefing',
  sending: 'Enviando…',
  ok: 'Briefing enviado. Respondo pelo e-mail que você deixou.',
  fail: 'Não consegui enviar agora. Tente de novo ou escreva para contato@fltr.com.br.',
};
