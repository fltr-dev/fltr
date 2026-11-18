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
