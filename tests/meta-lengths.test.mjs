import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readDist, readPage } from './helpers.mjs';

const SITE = 'https://www.llavorslogopedia.com';
const TITLE_MAX = 65;
const DESC_MIN = 70;
const DESC_MAX = 155;

/** Texto de un atributo o elemento HTML con las entidades resueltas. */
export function decode(s) {
  return s
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&');
}

/** Longitud en caracteres visibles (code points), no en unidades UTF-16. */
const len = (s) => [...s].length;

const titleOf = (html) => decode(html.match(/<title>([^<]*)<\/title>/)?.[1] ?? '');
const descriptionOf = (html) =>
  decode(html.match(/<meta name="description" content="([^"]*)"/)?.[1] ?? '');

const routes = [...readDist('sitemap-0.xml').matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) =>
  m[1].replace(SITE, ''),
);

test('las entidades HTML cuentan como un carácter', () => {
  assert.equal(len(decode('l&#39;Horta')), 7);
  assert.equal(len(decode('Logopèdia &amp; lactància')), 21);
});

test(`todas las URLs del sitemap tienen <title> de ${TITLE_MAX} caracteres como máximo`, () => {
  const long = routes
    .map((r) => ({ r, t: titleOf(readPage(r)) }))
    .filter(({ t }) => len(t) > TITLE_MAX)
    .map(({ r, t }) => `${r} (${len(t)}): ${t}`);
  assert.deepEqual(long, []);
});

test(`todas las URLs del sitemap tienen descripción de ${DESC_MIN} a ${DESC_MAX} caracteres`, () => {
  const bad = routes
    .map((r) => ({ r, d: descriptionOf(readPage(r)) }))
    .filter(({ d }) => len(d) < DESC_MIN || len(d) > DESC_MAX)
    .map(({ r, d }) => `${r} (${len(d)})`);
  assert.deepEqual(bad, []);
});

test('la marca se añade al título cuando cabe', () => {
  assert.match(titleOf(readPage('/logopeda-a-domicili-valencia/')), / \| Llavors Logopèdia$/);
});

test('la marca no se repite en un título que ya la lleva', () => {
  for (const route of ['/blog/', '/es/blog/']) {
    const title = titleOf(readPage(route));
    assert.equal(title.match(/Llavors/g)?.length, 1, `${route}: ${title}`);
  }
});

test('og:title no lleva el sufijo de marca', () => {
  const html = readPage('/logopeda-a-domicili-valencia/');
  const og = decode(html.match(/<meta property="og:title" content="([^"]*)"/)?.[1] ?? '');
  assert.doesNotMatch(og, /\| Llavors Logopèdia/);
});
