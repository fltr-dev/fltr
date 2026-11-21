# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Astro (TypeScript strict), saída estática, deploy na Vercel pela integração com o Git;
domínio `fltr.com.br`. Mantido no redesign de novembro de 2026: o site é de conteúdo e
no redesign dark tech os efeitos passaram a three.js (terreno topográfico e módulo), Canvas 2D,
SVG e CSS, ainda sem framework de UI. O único
trecho com servidor é a rota do formulário de contato (adaptador Vercel).

## Users

Donos de negócio, gestores e fundadores que vão contratar desenvolvimento de software.
Chegam em contexto profissional, muitas vezes com uma operação presa em planilhas,
mensagens e sistemas que não conversam, e decidem se vale abrir conversa. São
compradores avaliando competência, não usuários de um produto.

## Product Purpose

Site de uma página da FLTR, marca de Fernando, desenvolvedor que faz sistemas web e
aplicativos sob medida para empresas e empreendedores. O site tem dois trabalhos:

1. **Converter em contato.** Sucesso é um briefing enviado pelo formulário (nome,
   e-mail, tipo de projeto, problema em duas linhas, quando começar).
2. **Ser a prova de qualidade.** Quem abre deve sentir que o autor domina front-end,
   motion, performance e acabamento. A execução da página é a evidência principal
   enquanto não houver cases reais.

## Positioning

"Software sem ruído." Uma pessoa só, do banco de dados à interface: o mesmo
desenvolvedor entende o problema, desenha, codifica e entrega. Não é agência nem
intermediário.

Práticas confirmadas pelo dono (podem ser afirmadas sem placeholder):

- atendimento remoto a clientes de qualquer cidade;
- suporte pós-entrega incluído (o período ainda não foi definido).

**Não confirmadas** (só aparecem com placeholder "sugerido — confirmar"): ciclos de duas
semanas, código e repositório em nome do cliente desde o início, prazos, formato de
preço, disponibilidade de agenda.

## Operating Context

O visitante chega por indicação, busca pelo nome ou link do GitHub/LinkedIn. O processo
de trabalho proposto tem quatro etapas: Entendimento, Arquitetura, Código, Entrega. A
primeira conversa acontece por videochamada ou por escrito.

## Capabilities and Constraints

- Landing de uma página, em português do Brasil, só com tema escuro (decisão do dono no
  redesign dark tech; `/light` redireciona para `/`).
- Contato: formulário que envia o briefing por e-mail para `contato@fltr.com.br` (o
  endereço ainda precisa ser criado ou redirecionado pelo dono, e o domínio verificado
  no provedor de envio).
- Ofertas: sistemas web, apps mobile, painéis e ferramentas internas, integrações e
  automações, MVP.
- **Em aberto:** stack real por camada, preço, prazos, período de suporte, horário de
  resposta, agenda.

## Brand Commitments

- **Nome: "FLTR"**, sempre em maiúsculas (muda a grafia `fltr` do site anterior, por
  decisão do dono no briefing do redesign).
- **Assinatura:** "Software sem ruído."
- **Monograma:** F com traço de cursor azul (F_). A logo com tema de montanha está em
  escolha; usar o monograma até o arquivo final chegar em `public/brand/`.
- **Voz:** primeira pessoa do singular, frases curtas, verbos concretos, sem emoji e sem
  exclamação. Palavras proibidas: "disruptivo", "revolucionário", "soluções", "sinergia".
- **Perfis reais:** GitHub e LinkedIn, handle `fernandofilter`.

## Evidence on Hand

- Foto da montanha noturna: `src/assets/hero/hero-dark.jpg` (2400×1350). Saiu da página no
  redesign dark tech (o hero agora é o terreno em WebGL); segue só como base de `public/og.jpg`.
- Protótipos do redesign anterior: `referencias/design/V5.dc.html` e `V6.dc.html`. As
  referências do redesign dark tech (terreno topográfico, módulo explodido, seletor
  isométrico, pôster cyberpunk) foram passadas na conversa, não estão no repositório.

Não existe, e não deve ser inventado: cases, capturas de projetos, resultados numéricos,
depoimentos, logos de clientes, preços, prazos, stack por camada, foto do Fernando.
Onde faltar, placeholder visível entre colchetes com a tag "sugerido — confirmar".

## Product Principles

1. **Nada de prova fabricada.** Sem número, cliente ou prazo real, a página convence
   pela clareza da oferta e pela própria execução.
2. **A página demonstra o que promete.** Ruído vira sinal na tela: cada efeito precisa
   reforçar essa ideia, ou a precisão de engenharia, ou a subida à montanha.
3. **Comprador, não usuário.** Ele decide em segundos se é sério. Oferta, ação e prova
   ficam legíveis antes de qualquer espetáculo.
4. **Desempenho é parte da prova.** Um site lento ou que pula durante o carregamento
   desmente a promessa de "sem ruído".

## Accessibility & Inclusion

Contraste AA, foco visível, navegação por teclado, `prefers-reduced-motion`
respeitado em tudo (estado final já resolvido, sem animação), canvases decorativos com
`aria-hidden` ou `aria-label`. Responsivo de 360 px a 2560 px.
