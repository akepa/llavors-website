import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readPage, jsonLd } from './helpers.mjs';

// El título de la portada no lleva la marca porque no cabe en 65 caracteres
// (tests/meta-lengths.test.mjs); lo que no puede perder es la búsqueda principal.
test('/es/ tiene un <title> que empieza por «Logopeda neonatal» y nombra Valencia', () => {
  const html = readPage('/es/');
  const m = html.match(/<title>([^<]*)<\/title>/);
  assert.ok(m, 'falta <title>');
  assert.match(m[1], /^Logopeda neonatal\b.*\bValencia\b/, `title inesperado: ${m[1]}`);
});

test('/es/ incluye JSON-LD de tipo MedicalBusiness', () => {
  const blocks = jsonLd(readPage('/es/'));
  assert.ok(blocks.some((b) => b['@type'] === 'MedicalBusiness'));
});
