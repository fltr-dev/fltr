# FLTR

Site de uma página da FLTR (`fltr.com.br`). O que estiver desatualizado aqui atrapalha
mais do que ajuda.

## Stack

Astro 7 + TypeScript strict, npm, sem framework de UI. Efeitos em three.js (terreno e
módulo da Entrega), Canvas 2D (instrumento do Diagnóstico), SVG e CSS.
Deploy na Vercel pela integração com o Git (cada push gera um preview; `main` vai para
produção). Produto e restrições em `PRODUCT.md`.

## Comandos

- `npm run dev` — servidor de desenvolvimento
- `npm run build` — build de produção em `.vercel/output/` (adaptador Vercel)
- `npm run preview` — `scripts/serve.mjs` serve o estático do build na :4321 (o adaptador
  não tem `astro preview`; a rota `/api/contato` não roda aqui). Use este para ver o site:
  o dev server do Astro caiu com access violation ao gerar as imagens AVIF sob demanda
- `npm run check` — tipos (astro check)
- `npm test` — validação do briefing (`src/lib/briefing.test.ts`, `node --test`)
- `npm run capture` — screenshots desktop/mobile via playwright-core
  (Edge) em `.impeccable/review/`; o painel do navegador do app não compõe canvas.
  `SECTIONS=1` fotografa também paradas de rolagem em cada seção (três nas fixadas)

Textos do site ficam em `src/content.ts`; valor entre [colchetes] é placeholder e aparece
tracejado na página até o dono confirmar. O formulário envia pelo Resend
(`RESEND_API_KEY` na Vercel; ver README).

## Convenções

- Mensagens de commit e nomes de branch em inglês; documentação interna e conversa
  em português.
- **O site é em português do Brasil** (decisão do redesign V5/V6; o tema claro saiu no redesign dark tech). O `README.md` da
  raiz segue em inglês, com `README.pt-BR.md` ao lado, porque o GitHub só renderiza o
  da raiz. Editou um dos dois READMEs, edite o outro na mesma passada — nada força a
  paridade.
- Não commitar `*.local.json`, `.scratch/` nem `referencias/` (prints de terceiros; o
  repositório é público).

## Agent skills

As skills ficam em `.claude/skills/`:

- **impeccable** — revisão e polimento de interface (design, acessibilidade, layout).
  Ativa hooks de checagem definidos em `.claude/settings.local.json`.
- **Skills do Matt Pocock** (`mattpocock/skills`) — fluxo de engenharia real: `tdd`,
  `implement`, `diagnosing-bugs`, `codebase-design`, `domain-modeling`, `research`,
  `to-spec`, `to-tickets`, `triage`, `wayfinder`, `handoff`, `grill-me`, entre outras.
  Comece por `/ask-matt` quando não souber qual usar.

### Issue tracker

Issues vivem no GitHub Issues de `fernandofilter/fltr`, operadas via `gh` CLI.
Ver `docs/agents/issue-tracker.md`.

### Triage labels

Vocabulário padrão — cada label igual ao nome da role. Ver `docs/agents/triage-labels.md`.

### Domain docs

Single-context: `CONTEXT.md` na raiz + `docs/adr/`. Ver `docs/agents/domain.md`.
