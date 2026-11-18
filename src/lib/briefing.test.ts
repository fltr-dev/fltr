// node --test src/lib/briefing.test.ts
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { isBot, validate } from './briefing.ts';

const needs = ['Sistema web', 'Aplicativo'];
const whens = ['Agora', 'Sem pressa'];
const form = (o: Record<string, string | string[]>) => {
  const fd = new FormData();
  for (const [k, v] of Object.entries(o)) for (const x of [v].flat()) fd.append(k, x);
  return fd;
};
const ok = { nome: 'Ana', email: 'ana@empresa.com', mensagem: 'Planilhas demais.', precisa: ['Aplicativo', 'hack'], quando: 'Agora' };

test('accepts a good briefing and drops unknown options', () => {
  const r = validate(form(ok), needs, whens);
  assert.ok('data' in r);
  assert.deepEqual(r.data.precisa, ['Aplicativo']);
});

test('rejects missing name, bad e-mail, empty message, unknown timing', () => {
  assert.ok('error' in validate(form({ ...ok, nome: ' ' }), needs, whens));
  assert.ok('error' in validate(form({ ...ok, email: 'ana@' }), needs, whens));
  assert.ok('error' in validate(form({ ...ok, mensagem: '' }), needs, whens));
  assert.ok('error' in validate(form({ ...ok, quando: 'ontem' }), needs, whens));
});

test('folds line breaks out of the name (it becomes the subject)', () => {
  const r = validate(form({ ...ok, nome: 'Ana\r\nBcc: x@y.z' }), needs, whens);
  assert.ok('data' in r && !/[\r\n]/.test(r.data.nome));
});

test('flags the honeypot and too-fast sends, allows no-JS posts', () => {
  const now = 1_000_000;
  assert.equal(isBot(form({ site: 'x' }), now), true);
  assert.equal(isBot(form({ t: String(now - 500) }), now), true);
  assert.equal(isBot(form({ t: String(now - 9000) }), now), false);
  assert.equal(isBot(form({ t: '' }), now), false);
});
