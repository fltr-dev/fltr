---
name: FLTR
description: Software sem ruído. Folha de levantamento de um só sistema, lida do terreno ao cume.
colors:
  signal: "#3d8bff"
  signal-hi: "#8cc8ff"
  z0: "#030406"
  z1: "#07090c"
  z2: "#0c0f14"
  z3: "#141820"
  z4: "#1e232c"
  z5: "#2c323d"
  z6: "#454c58"
  z7: "#6e7581"
  z8: "#9aa0aa"
  z9: "#c9cdd3"
  z10: "#f2f4f7"
  muted: "#858c97"
  line: "rgba(201, 205, 211, 0.1)"
  line-strong: "rgba(201, 205, 211, 0.22)"
  error: "#ff8a8a"
typography:
  display:
    fontFamily: "'Big Shoulders Display Variable', 'Geist Variable', sans-serif"
    fontSize: "clamp(76px, 12.2vw, 196px)"
    fontWeight: 600
    lineHeight: 0.88
    letterSpacing: "-0.005em"
  headline:
    fontFamily: "'Big Shoulders Display Variable', 'Geist Variable', sans-serif"
    fontSize: "clamp(48px, 5.8vw, 92px)"
    fontWeight: 500
    lineHeight: 0.9
    letterSpacing: "-0.01em"
  title:
    fontFamily: "'Big Shoulders Display Variable', 'Geist Variable', sans-serif"
    fontSize: "32px"
    fontWeight: 600
    lineHeight: 0.95
  lead:
    fontFamily: "'Geist Variable', ui-sans-serif, sans-serif"
    fontSize: "20px"
    fontWeight: 400
    lineHeight: 1.35
  body:
    fontFamily: "'Geist Variable', ui-sans-serif, sans-serif"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: 1.6
  label:
    fontFamily: "'Geist Mono Variable', ui-monospace, monospace"
    fontSize: "11px"
    fontWeight: 500
    lineHeight: 1.2
    letterSpacing: "0.08em"
    fontFeature: "tnum"
  button:
    fontFamily: "'Geist Mono Variable', ui-monospace, monospace"
    fontSize: "13px"
    fontWeight: 500
    lineHeight: 1
    letterSpacing: "0.08em"
rounded:
  control: "2px"
  bar: "6px"
  plate: "8px"
  panel: "10px"
spacing:
  gutter: "56px"
  gutter-mobile: "20px"
  grid-gap: "24px"
  lattice: "24px"
  section: "140px"
  section-mobile: "96px"
  container: "1328px"
components:
  button-primary:
    backgroundColor: "{colors.signal}"
    textColor: "#ffffff"
    typography: "{typography.button}"
    rounded: "{rounded.control}"
    padding: "0 26px"
    height: "52px"
  button-ghost:
    backgroundColor: "rgba(3, 4, 6, 0.35)"
    textColor: "{colors.z10}"
    typography: "{typography.button}"
    rounded: "{rounded.control}"
    padding: "0 24px"
    height: "52px"
  button-ghost-hover:
    textColor: "{colors.signal-hi}"
  chip:
    backgroundColor: "rgba(3, 4, 6, 0.4)"
    textColor: "{colors.z9}"
    typography: "{typography.label}"
    rounded: "{rounded.control}"
    padding: "0 12px"
    height: "32px"
  chip-toggle-checked:
    backgroundColor: "rgba(61, 139, 255, 0.12)"
    textColor: "{colors.z10}"
    rounded: "{rounded.control}"
    padding: "10px 16px 10px 36px"
    height: "42px"
  input-field:
    backgroundColor: "transparent"
    textColor: "{colors.z10}"
    rounded: "0"
    padding: "12px 0 14px"
  nav-bar:
    textColor: "{colors.z8}"
    rounded: "{rounded.bar}"
    padding: "0 8px 0 12px"
    height: "60px"
  glass-plate:
    textColor: "{colors.z10}"
    rounded: "{rounded.panel}"
---

# Design System: FLTR

## Overview

**Creative North Star: "A Folha de Levantamento"**

A página é uma folha técnica de um único sistema, lida do terreno ao cume. O chão é um campo topográfico vivo em WebGL (curvas de nível brancas, finas, sobre preto quase absoluto) que fica fixo atrás de tudo; a câmera é função da rolagem: vista oblíqua baixa no hero, planta vista de cima sob o conteúdo, subida pela rota até o cume, vista alta atrás do briefing. Todo o resto é instrumento sobre esse chão: placas de vidro de HUD, marcas de registro nos cantos, malha de pontos, réguas, leituras em mono com números tabulares, linha isométrica.

O tom vem só da rampa de zonas z0–z10; a única matiz é o azul elétrico do sinal. Ruído vira sinal na tela: o título decodifica de glifos para letras, o medidor do Diagnóstico se acalma numa linha azul, o módulo da Entrega se monta peça a peça. A densidade é de prancha de engenharia: muita informação pequena e medida em volta de poucos títulos enormes, condensados, em caixa alta.

Rejeita o hero com blob de gradiente, a grade de cards com ícone e qualquer prova inventada. Um só tema, escuro; não existe variante clara.

**Key Characteristics:**
- Terreno topográfico em WebGL como mundo persistente, atrás de todas as seções.
- Rampa neutra de 11 passos (z0–z10) e um único azul de sinal.
- Big Shoulders Display condensada em caixa alta para títulos; Geist para texto; Geist Mono para medida, rótulos e botões.
- Vidro só onde há camada viva atrás; botões quadrados com colchetes de canto; fantasmas tracejados.
- Seções fixadas (sticky) que transformam rolagem em progresso.
- `prefers-reduced-motion` resolve tudo no estado final.

## Colors

Preto azulado em onze degraus e um azul elétrico que aparece pouco e sempre como sinal.

### Primary
- **Azul de Sinal** (`signal`): o único acento. Preenchimento do botão primário, foco, seleção de texto, cursor de texto, barras de progresso, bloco selecionado da planta, quadrado do `note`, traço do cursor no monograma, anel de varredura e trilha da rota no terreno, ênfase do título do Contato.
- **Azul de Leitura** (`signal-hi`): a versão clara do sinal para texto e traço sobre o escuro, onde o azul cheio ficaria fraco: leituras ao vivo (coordenadas X/Z/H do hero), número ativo, mira do pico, hover do botão fantasma e dos links do rodapé.

### Neutral
- **Fundo Absoluto** (`z0`): fundo da página, `theme-color`, base do rodapé.
- **Grafites** (`z1`–`z4`): fundos de vidro e de painel, em gradientes translúcidos de z3 para z1.
- **Trilho** (`z5`): barra de rolagem.
- **Cinza de Ênfase Recuada** (`z7`): segunda linha dos títulos de seção (`em`), borda das caixas de seleção em repouso.
- **Texto Corrido** (`z8`): parágrafos e links da navegação.
- **Texto de Chip** (`z9`): chips; também a base rgb (201, 205, 211) de todas as linhas, pontos e hachuras.
- **Tinta** (`z10`): títulos, texto forte, colchetes do botão.
- **Rótulo** (`muted`): rótulos mono, placeholders de campo e placeholders `[entre colchetes]`.
- **Linha** (`line`) e **Linha Forte** (`line-strong`): divisórias finas, borda do vidro, borda de chip e de campo.
- **Erro** (`error`): só na borda inferior de campo inválido, com um véu de 6%. Não é segunda matiz da marca.

### Named Rules
**The One Signal Rule.** O azul é sinal, nunca superfície: aparece em traço, ponto, barra, foco e no botão primário, e nunca como fundo de bloco ou seção. Uma tela com dois blocos azuis grandes está errada.

**The Zone Ramp Rule.** Todo tom vem de z0–z10 ou de rgb(201, 205, 211) em alfa. Não introduza cinzas fora da rampa nem uma segunda matiz decorativa.

## Typography

**Display Font:** Big Shoulders Display Variable (com Geist Variable, sans-serif)
**Body Font:** Geist Variable (com ui-sans-serif, sans-serif)
**Label/Mono Font:** Geist Mono Variable (com ui-monospace, monospace)

**Character:** Condensada industrial em caixa alta, de letreiro de prancha, contra uma sans neutra e uma mono de instrumento. As três são self-hosted com preload do subconjunto latino.

### Hierarchy
- **Display** (600, `clamp(76px, 12.2vw, 196px)`, 0.88; no mobile `clamp(64px, 21vw, 110px)`): só o título do hero. A última palavra é contornada (preenchimento transparente, traço de 1.5px em tinta).
- **Headline** (500, `clamp(48px, 5.8vw, 92px)`, 0.9, caixa alta, `text-wrap: balance`): títulos de seção. A última linha recua para `z7`; só o título do Contato a leva em azul.
- **Title** (600, 32px, 0.95, caixa alta): títulos de etapa dentro de painéis (Rota).
- **Numerais** (Big Shoulders, números tabulares, 18–128px): contadores `01`–`05`, nível do medidor, altitude da subida.
- **Lead** (400, 20px, 1.35): a frase de oferta do hero, em tinta.
- **Body** (400, 16px, 1.6, máx. 62ch, `text-wrap: pretty`): texto corrido em `z8`; 15–17px conforme o contexto.
- **Label** (Mono 500, 11px, 0.08em, caixa alta, números tabulares): rótulos, legendas de figura, leituras, prompts do formulário (`$ Seu nome`).
- **Button** (Mono 500, 13px, 0.08em, caixa alta): botões e o prompt do menu.

### Named Rules
**The Measurement Mono Rule.** Mono é para medida e comando: coordenadas, contagens, códigos de folha, prompts e botões. Nunca para parágrafo nem para título.

**The Condensed Caps Rule.** Todo título é Big Shoulders em caixa alta com entrelinha abaixo de 1. Geist nunca faz papel de display.

## Layout

Contêiner `.wrap` de até 1328px com calha de 56px (20px abaixo de 900px). Grade de 12 colunas com 24px de gap; abaixo de 900px tudo vira uma coluna com 40px entre linhas. Seções com 140px de respiro vertical (96px no mobile); `scroll-padding-top` de 88px para a navegação fixa.

O ritmo alterna texto à esquerda (cerca de 5 colunas) e a peça à direita (colunas 6 a 12): planta isométrica, módulo, lista do FAQ. O hero ocupa no mínimo `max(100svh, 720px)`, título embaixo à esquerda, HUD embaixo à direita.

Três seções são fixadas: a altura da seção (300–440vh) vira progresso de 0 a 1 enquanto o filho `sticky` ocupa 100svh. Entrega monta o módulo, Projetos desliza as folhas na horizontal, Rota sobe a câmera do terreno pelos acampamentos. Com movimento reduzido elas viram fluxo normal; Projetos no mobile vira carrossel com scroll-snap.

### Named Rules
**The Pinned Progress Rule.** Seção fixada só quando a rolagem produz progresso legível (montagem, deslize, subida) e sempre com uma régua ou contador que mostra onde se está. Com `prefers-reduced-motion`, a fixação sai.

## Elevation & Depth

A profundidade vem de camadas, não de sombra de elevação: o terreno ao fundo (z-index −1), conteúdo e vidro no meio, granulado e scanlines por cima de tudo (5% de opacidade, z-index 100). O vidro desfoca o terreno vivo e ganha um filete de luz no topo e uma sombra difusa bem caída. Sobre o hero, um scrim radial escurece só o canto do texto para manter a leitura sem apagar o terreno.

### Shadow Vocabulary
- **Placa de vidro** (`box-shadow: inset 0 1px 0 rgba(255,255,255,0.06), 0 30px 60px -20px rgba(0,0,0,0.7)`): toda superfície `.glass`.
- **Brilho de sinal** (`box-shadow: 0 16px 40px -12px rgba(61,139,255,0.7)`): só no hover do botão primário.
- **Anel de foco** (`outline: 1px solid` sinal, offset 4px, mais `0 0 0 4px` sinal a 18%): todo `:focus-visible`.
- **Fio de seleção** (`box-shadow: inset 1px 0 0` sinal): aba selecionada na lista de Soluções.

### Named Rules
**The Live Glass Rule.** Vidro (`blur(20px) saturate(1.3)`) só onde há camada viva atrás para desfocar: terreno, traços, módulo. Sobre fundo liso ele é proibido; use painel opaco (`rgba(3,4,6,0.6–0.88)`) com linha.

## Shapes

Quase quadrado. Controles têm 2px; a navegação, 6px; placas pequenas (HUD do hero, árvore da Entrega, folhas de projeto) 8px; painéis grandes (Diagnóstico, Rota, FAQ, palco da Entrega, Contato) 10px. Círculo só em pontos de status e na rosa dos ventos. Bordas são filetes de 1px; tracejado significa provisório ou construção (botão fantasma, `note`, placeholder, menu). Cantos de painel levam marcas de registro em cruz de 11px, deslocadas 6px para fora ou 10–12px para dentro. Geometria isométrica em linha (planta, módulo) e malha de pontos de 24px como papel de fundo das figuras.

## Components

### Buttons
Quadrados, em mono, com a lógica de um alvo marcado na prancha.
- **Shape:** quase quadrado (2px), altura mínima 52px (44px na navegação).
- **Primary:** bloco azul de sinal, texto branco, seta SVG. Dois colchetes de canto em tinta (8px, 1px) ficam 5px para fora, em cima à esquerda e embaixo à direita.
- **Hover / Focus:** uma faixa de luz varre o botão (0.9s), surge o brilho de sinal e a seta avança 4px. Foco pelo anel global.
- **Ghost:** contorno tracejado em rgb(201, 205, 211) a 40%, fundo escuro translúcido com blur(10px). No hover o traço fica sólido e azul e o texto vai a `signal-hi`.

### Chips
- **Style:** fundo escuro translúcido, borda `line-strong`, mono 11px em caixa alta, `z9`.
- **State:** o chip de alternância é checkbox ou radio nativo vestido de chip, em Geist 14px: quadrado de 10px à esquerda que enche de azul; marcado ganha borda azul e véu de sinal a 12%.

### Cards / Containers
- **Corner Style:** 8px (placas) ou 10px (painéis).
- **Background:** vidro sobre camada viva; senão z1/z0 a 60–88%.
- **Shadow Strategy:** só a sombra da placa de vidro (ver Elevation & Depth).
- **Border:** 1px `line` ou `line-strong`; cabeçalho separado por filete.
- **Internal Padding:** 18–22px nas placas; `clamp(28px, 5vw, 72px)` no Contato.

### Inputs / Fields
- **Style:** só o filete inferior (`line-strong`), sem caixa, sem raio, Geist 18px. O rótulo é um prompt mono (`$ Seu nome`).
- **Focus:** o filete fica azul; com teclado, contorno de 2px em sinal.
- **Error / Disabled:** filete `error` e véu de 6%; a mensagem de status fica em tinta, não em vermelho. Botão ocupado vai a 60%.

### Navigation
Barra de vidro flutuante, 60px de altura, 16px do topo, largura do contêiner. Monograma F_ com "FLTR" em Big Shoulders, links Geist 14px em `z8` com sublinhado azul que cresce da esquerda no hover, relógio BRT em mono, medidor de progresso da página (96×6px) e o botão primário. Abaixo de 900px os links viram um `<details>` com prompt tracejado e gaveta de vidro.

### Marcadores de Placeholder
Fato não confirmado aparece entre colchetes em `muted` com sublinhado tracejado; o `note` (mono 10.5px, borda tracejada, quadrado azul de 6px) avisa que o bloco é sugestão. Nada não confirmado aparece como afirmação.

### Terreno
Campo de iso-linhas em shader: curvas finas, curvas mestras a cada cinco, relevo iluminado de cima à esquerda, névoa por distância, anel azul de varredura saindo do pico. A câmera segue a rolagem. Elementos com `data-anchor` (mira do pico, acampamentos) são projetados no ponto 3D correspondente.

### Motion
- Curva única `cubic-bezier(0.16, 1, 0.3, 1)`.
- Revelação de seção: sobe 24px e tira blur de 8px (1s), com atraso escalonado; títulos revelam por `clip-path` de baixo para cima. Só é armada com JS e movimento permitido.
- Título do hero decodifica de glifos para letras (900ms por palavra).
- Canvas 2D a cerca de 20fps, pausado fora da tela.
- `prefers-reduced-motion`: sem relógio de animação, estado final direto, câmera corta entre poses em vez de interpolar, seções fixadas viram fluxo.

## Do's and Don'ts

### Do:
- **Do** tirar todo tom da rampa z0–z10 e usar o azul de sinal só como sinal (traço, ponto, foco, progresso, botão primário).
- **Do** usar `signal-hi` para texto e traço azul sobre o escuro; o azul cheio fica para preenchimento.
- **Do** compor títulos em Big Shoulders caixa alta, entrelinha 0.88–0.95, com a última linha recuada para `z7`.
- **Do** usar mono só para medida, rótulo, prompt e botão, sempre em caixa alta com tracking 0.06–0.08em e números tabulares.
- **Do** pôr vidro só sobre camada viva e marcar os cantos de painel com a cruz de registro de 11px.
- **Do** usar tracejado para o que é provisório ou de construção, e marcar placeholders entre colchetes.
- **Do** resolver tudo no estado final com `prefers-reduced-motion` e manter `aria-hidden` ou `aria-label` em cada canvas.

### Don't:
- **Don't** usar o azul como fundo de bloco ou de seção, nem introduzir uma segunda matiz decorativa.
- **Don't** criar tema claro; o sistema é só escuro.
- **Don't** usar raio acima de 10px, pílulas ou cartões arredondados.
- **Don't** pôr vidro sobre fundo liso.
- **Don't** usar Geist como display nem mono em parágrafo.
- **Don't** usar grade de cards com ícone, blob de gradiente ou números, logos e depoimentos inventados.
- **Don't** pôr rótulo-sobrancelha acima dos títulos de seção; o título abre a seção sozinho.
