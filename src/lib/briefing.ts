/** Briefing validation and bot checks, kept pure so they can be tested without a server. */

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const MIN_FILL_MS = 2500;

const str = (v: FormDataEntryValue | null) => (typeof v === 'string' ? v.trim() : '');

export interface Briefing {
  nome: string;
  email: string;
  mensagem: string;
  precisa: string[];
  quando: string;
}

export function validate(
  fd: FormData,
  needs: readonly string[],
  whens: readonly string[],
): { error: string } | { data: Briefing } {
  const nome = str(fd.get('nome')).replace(/[\r\n]+/g, ' ');
  const email = str(fd.get('email'));
  const mensagem = str(fd.get('mensagem'));
  const precisa = fd.getAll('precisa').map(str).filter((v) => needs.includes(v));
  const quando = str(fd.get('quando'));
  if (!nome || nome.length > 120) return { error: 'Preencha seu nome.' };
  if (!EMAIL.test(email) || email.length > 200) return { error: 'Confira o e-mail.' };
  if (!mensagem || mensagem.length > 2000) return { error: 'Descreva o problema em até 2000 caracteres.' };
  if (quando && !whens.includes(quando)) return { error: 'Escolha quando quer começar.' };
  return { data: { nome, email, mensagem, precisa, quando } };
}

/** Honeypot filled, or sent faster than a person types. An empty `t` means no JS, which is allowed. */
export function isBot(fd: FormData, now = Date.now()) {
  if (str(fd.get('site'))) return true;
  const t = Number(str(fd.get('t')));
  return Boolean(t) && now - t < MIN_FILL_MS;
}
