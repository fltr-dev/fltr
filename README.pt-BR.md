<img alt="A landing page da FLTR: um terreno topográfico 3D ao vivo em curvas de nível brancas com um anel de varredura azul, o título “Software sem ruído.” embaixo à esquerda e um painel de vidro do ciclo de entrega à direita." src="docs/assets/hero.jpg">

<sub><a href="README.md">English</a> · Português</sub>

# FLTR

[![No ar em fltr.com.br](https://img.shields.io/badge/live-fltr.com.br-000?style=for-the-badge&labelColor=000&color=fff)](https://fltr.com.br)
![Astro 7](https://img.shields.io/badge/astro-7-000?style=for-the-badge&labelColor=000&color=fff)
![TypeScript strict](https://img.shields.io/badge/typescript-strict-000?style=for-the-badge&labelColor=000&color=fff)
![Sem framework de UI](https://img.shields.io/badge/ui%20framework-none-000?style=for-the-badge&labelColor=000&color=fff)

O site de uma página da **FLTR**, sistemas web e aplicativos sob medida por Fernando
Filter, no ar em **[fltr.com.br](https://fltr.com.br)**. O site é em português do Brasil.

Um tema só, escuro (`/light` redireciona para `/`). O chão da página é um terreno
topográfico em WebGL ([three.js](https://threejs.org)) cuja câmera acompanha a rolagem; o
módulo da seção “Entrega” é uma segunda cena three.js, menor.

## Rodar

```bash
npm install
npm run dev       # servidor de desenvolvimento
npm run build     # build em .vercel/output
npm run preview   # serve o site estático do build na :4321 (sem a rota de contato)
npm run check     # tipos
npm test          # validação do formulário de contato
npm run capture   # screenshots em .impeccable/review/ (precisa do Edge)
```

## Formulário de contato

`src/pages/api/contato.ts` é o único código de servidor: uma função da Vercel que valida
o briefing e o envia por e-mail pelo [Resend](https://resend.com). Configure na Vercel:

| Variável | Obrigatória | Padrão |
| --- | --- | --- |
| `RESEND_API_KEY` | sim | — |
| `CONTACT_TO` | não | `contato@fltr.com.br` |
| `CONTACT_FROM` | não | `FLTR <site@fltr.com.br>` |

O domínio do remetente precisa estar verificado no Resend.

## Assets

- `docs/assets/hero.jpg` é uma captura da primeira dobra (`npm run capture`).
- `public/og.jpg` é gerado por `scripts/og.mjs`.

## Licença

© 2026 Fernando Filter. Todos os direitos reservados.
