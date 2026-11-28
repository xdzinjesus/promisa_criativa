import test from 'node:test';
import assert from 'node:assert/strict';
import { homepageFields } from '../lib/homepage-fields.js';
import { cleanHomepage } from '../lib/homepage-store.js';

test('conteúdo da página inicial valida os campos públicos e os destinos dos botões', () => {
  const values = Object.fromEntries(Object.entries(homepageFields.path).map(([key, [, value]]) => [key, value]));
  assert.deepEqual(cleanHomepage('path', { ...values, privateKey: 'fora do esquema' }), values);
  assert.equal(cleanHomepage('path', { ...values, titleEnd: '' }).titleEnd, '');
  for (const buttonLink of ['javascript:alert(1)', '//outro.test', '/\\outro.test', 'https://']) {
    assert.throws(() => cleanHomepage('path', { ...values, buttonLink }), { status: 400 });
  }
  assert.throws(() => cleanHomepage('__proto__', values), { status: 400 });
});
