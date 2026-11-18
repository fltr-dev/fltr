# Design — FLTR (V5 escuro / V6 claro)

Registro do sistema visual como está no código (novembro de 2026). A fonte da verdade são
`src/styles/global.css` e os componentes; este arquivo explica o porquê e as regras.

## Mundo

"Software sem ruído", mostrado em vez de dito. Uma montanha noturna limpa; o ruído vira
caractere e sinal em volta dela. Linguagem de instrumento de precisão: miras, marcas de
registro `+` nos cantos, hachura a 45°, etiquetas navy em mono, coordenadas e um relógio
BRT. Vidro só sobre imagem ou outro plano, onde o desfoque tem o que ler.

Rejeita: hero com blob de gradiente centralizado, grade de três cards com ícone, prova
inventada (números, logos, depoimentos).

## Temas

Um conjunto de nomes, dois temas em `html[data-theme]`. O script inline do `<head>` decide
antes da primeira pintura: `data-pin` (rota `/light`) → escolha salva (`fltr-theme`) →
`prefers-color-scheme` → escuro.

| Token | Escuro (V5) | Claro (V6) | Uso |
| --- | --- | --- | --- |
| `--bg` | `#060709` | `#EEF1F6` | fundo |
| `--ink` | `#F4F5F7` | `#0B0D12` | títulos, texto forte |
| `--body` | `#9AA0AA` | `#4A5160` | texto corrido |
| `--mut` / `--mut2` | `#8A909A` / `#6F757E` | `#5C6372` / `#6B7282` | rótulos, números de apoio |
| `--sig` | `#7F95FF` | `#2A44F0` | o único acento: sinal, foco, seleção |
| `--line` / `--line2` | branco 9% / 18% | tinta 12% / 24% | divisórias |
| `--navy` / `--navy-ink` | `#14233F` / `#D6E0F5` | iguais | etiquetas `.tagn` |
| `--grid` | nenhum | grade 48px a 4% | papel quadriculado só no claro |

O azul é raro de propósito: aparece em sinal (linha do medidor, cume da rota, mira,
botão de seta), nunca como fundo de bloco.

## Tipografia

Geist Variable (texto) e Geist Mono Variable (rótulos, ASCII), self-hosted e com preload.

- Hero: 300, `clamp(60px, 9.4vw, 150px)`, entrelinha 0.9, tracking −0.06em.
- H2 de seção: 300, `clamp(42px, 5.2vw, 78px)`, tracking −0.045em, `text-wrap: balance`.
- H3: 300, 26–36px.
- Corpo: 16–17px, 1.55.
- Rótulo `.eb`: mono 500, 11px, caixa alta, tracking 0.08em, números tabulares.

## Átomos (global.css)

- `.tagn` etiqueta navy; `.tagd` variante tracejada para texto **não confirmado**.
- `.ph` placeholder entre colchetes: cor `--mut` e sublinhado tracejado. Tudo que o dono
  ainda não confirmou passa por `Txt.astro`, que marca os colchetes automaticamente.
- `.chip`; `label.tog` é checkbox/radio nativo vestido de chip (`:has(:checked)`).
- `.pbtn` primário (pílula sólida, moeda azul com seta que gira −45° no hover); `.gbtn`
  fantasma.
- `.gc` vidro (raio 24–36px); `.spot` holofote que segue o ponteiro.
- `.cx` marca de registro; `.hatch` / `.hatchb` hachura; `.band-note` rodapé tracejado.
- `SecHead.astro`: `[ 0n ] Rótulo` + hachura + H2.

## Layout

`.wrap` até 1312px com calha de 64px (20px abaixo de 900px). Grade de 12 colunas, gap
20px; abaixo de 900px tudo vira uma coluna. Seções com 120px de respiro (88px no mobile).
Ritmo alterna texto à esquerda (5 colunas) e peça à direita (6–7 colunas).

## Efeitos

Todos em Canvas 2D, com `aria-hidden` ou `aria-label`, pausados fora da tela.

| Onde | O que faz |
| --- | --- |
| Hero (`scripts/hero.ts`) | Halo ASCII só na montanha central, crescido do contorno real (`skyline.json`): `#` colado à crista, blocos de pontos mais longe, dissolução Bayer 4×4, respiração por ruído e um ping que sai do contorno. A mira converte a foto em caracteres. |
| Diagnóstico | Medidor: ruído fbm proporcional aos sintomas marcados, que se acalma numa linha de sinal azul. |
| Entrega | Comparador: ruído à esquerda, linhas ordenadas à direita, divisão segue o cursor. |
| Contato | Meia-tinta em pontos da foto ativa do hero, com uma onda lenta. |

`scripts/canvas.ts` concentra ruído, dimensionamento, tinta do tema e o laço (~20fps,
IntersectionObserver, ResizeObserver, troca de tema).

## Movimento

- Entrada: título palavra a palavra com blur (1.2s, `--ease = cubic-bezier(.2,.7,.2,1)`).
- Seções: `.rv` sobe 28px e tira o blur ao entrar na tela, com atraso escalonado
  (`--d`). Só é armado por JS e com movimento permitido.
- Rota: a linha do perfil se desenha (2.6s).
- Marquee da stack: 42–52s, pausa no hover.
- `prefers-reduced-motion`: estado final direto, canvases desenham um quadro parado.

## Imagem

Uma foto só, `hero-dark.jpg`. A clara é derivada dela (`scripts/hero-light.mjs`): céu de
papel acima do contorno, luminância mapeada de rocha ardósia a neve, névoa para baixo.
Assim o contorno e o halo servem aos dois temas. `og.jpg` sai de `scripts/og.mjs`.

## Acessibilidade

AA nos dois temas, foco visível em `--sig`, alvos de 44px, FAQ em `<details name>` nativo,
carrossel com `tablist` e setas do teclado, formulário com rótulos reais, `aria-invalid`
e `role=status`.
