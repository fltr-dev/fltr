/**
 * Contact briefing → e-mail via Resend. The only server code on the site.
 *
 * Accepts the form as FormData. Answers JSON when the page's script asks for it
 * (Accept: application/json) and a small HTML page when the form was posted
 * without JavaScript.
 */
import type { APIRoute } from 'astro';
import { CONTACT_FROM, CONTACT_TO, RESEND_API_KEY } from 'astro:env/server';
import { contato } from '../../content';
import { isBot, validate } from '../../lib/briefing';

export const prerender = false;

// ponytail: per-instance memory, so the limit resets on cold start; move to KV if spam gets through.
const hits = new Map<string, number[]>();
const LIMIT = 5;
const WINDOW_MS = 10 * 60_000;
function limited(ip: string) {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  recent.push(now);
  hits.set(ip, recent);
  return recent.length > LIMIT;
}

function reply(request: Request, status: number, message: string) {
  if (request.headers.get('accept')?.includes('application/json')) {
    return Response.json(status < 400 ? { ok: true } : { error: message }, { status });
  }
  const html = `<!doctype html><html lang="pt-BR"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>FLTR — Contato</title><body style="margin:0;min-height:100vh;display:grid;place-items:center;background:#060709;color:#f4f5f7;font:17px/1.5 system-ui,sans-serif"><main style="max-width:32rem;padding:24px"><p>${message}</p><p><a style="color:#7f95ff" href="/v2#contato">Voltar ao site</a></p></main></body></html>`;
  return new Response(html, { status, headers: { 'content-type': 'text/html; charset=utf-8' } });
}

export const POST: APIRoute = async ({ request, clientAddress }) => {
  let fd: FormData;
  try {
    fd = await request.formData();
  } catch {
    return reply(request, 400, 'Formulário inválido.');
  }
  // Bots get a quiet success so they have nothing to tune against.
  if (isBot(fd)) return reply(request, 200, contato.ok);
  if (limited(clientAddress ?? 'unknown')) return reply(request, 429, 'Muitos envios seguidos. Tente de novo em alguns minutos.');

  const v = validate(fd, contato.needs, contato.whens);
  if ('error' in v) return reply(request, 400, v.error);
  if (!RESEND_API_KEY) {
    console.error('[contato] RESEND_API_KEY ausente: briefing não enviado.');
    return reply(request, 503, contato.fail);
  }

  const { nome, email, mensagem, precisa, quando } = v.data;
  const text = [
    `Nome: ${nome}`,
    `E-mail: ${email}`,
    `Precisa: ${precisa.join(', ') || '—'}`,
    `Quando: ${quando || '—'}`,
    '',
    mensagem,
  ].join('\n');

  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { authorization: `Bearer ${RESEND_API_KEY}`, 'content-type': 'application/json' },
    body: JSON.stringify({ from: CONTACT_FROM, to: [CONTACT_TO], reply_to: email, subject: `Briefing — ${nome}`, text }),
  }).catch((e: unknown) => {
    console.error('[contato] Resend inalcançável', e);
    return null;
  });
  if (!res?.ok) {
    if (res) console.error('[contato] Resend', res.status, await res.text().catch(() => ''));
    return reply(request, 502, contato.fail);
  }
  return reply(request, 200, contato.ok);
};
