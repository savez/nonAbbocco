/**
 * La landing in due lingue (branch `landing`).
 *
 * L'italiano è la lingua di default e sta alla radice; l'inglese è `en/`.
 * Questi test fissano le parti che possono divergere in silenzio: i messaggi
 * inglesi devono coprire le stesse regole di quelli italiani, le due pagine
 * devono avere la stessa struttura, e l'inglese deve risalire alla radice per
 * moduli e asset (sta una cartella più sotto).
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { RULE_IDS } from '../src/rules.js';
import * as IT from '../src/messages.it.js';
import * as EN from '../landing/i18n/messages.en.js';
import { SITE_CATEGORIES } from '../landing/ai/schema.js';
import { evaluateUrlAndPage } from '../src/scoring.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const it = readFileSync(join(root, 'simulator.html'), 'utf8');
const en = readFileSync(join(root, 'en', 'index.html'), 'utf8');

test('i messaggi inglesi coprono le stesse regole di quelli italiani, senza orfani', () => {
  assert.deepEqual(Object.keys(EN.RULE_MESSAGES).sort(), Object.keys(IT.RULE_MESSAGES).sort());
  for (const id of RULE_IDS) assert.equal(typeof EN.RULE_MESSAGES[id], 'function', `manca il messaggio inglese di ${id}`);
});

test('ogni messaggio inglese si rende con i parametri veri delle regole', () => {
  const casi = [
    ['https://paypal.com.verifica.xyz/login', { hasPassword: true, title: 'PayPal' }],
    ['https://paypal-secure.xyz/login', { hasPassword: true }],
    ['https://xn--80ak6aa92e.com/', {}],
    ['https://xn--pypal-4ve.com/login', { hasPassword: true }],
    ['https://paypal.com@evil.xyz/', { hasPassword: true }],
    ['http://185.220.101.5/login', { hasPassword: true }],
    ['https://random-kit.pages.dev/signin', { hasPassword: true }],
    ['https://a.b.c.d.e.qualcosa.xyz/account', { hasPassword: true }],
    ['https://esempio-neutro.com:8443/login', { hasPassword: true, formAction: 'https://raccolta-dati.xyz/p' }]
  ];
  const visti = new Set();
  for (const [url, page] of casi) {
    for (const f of evaluateUrlAndPage(url, page).fired) {
      visti.add(f.id);
      const testo = EN.RULE_MESSAGES[f.id](f.params);
      assert.ok(typeof testo === 'string' && testo.length > 10, `${f.id}: messaggio vuoto`);
      assert.ok(!/undefined|\[object/.test(testo), `${f.id}: parametro non reso → ${testo}`);
    }
  }
  assert.ok(visti.size >= 8, 'i casi non esercitano abbastanza regole');
});

test('categorie, domande, rank e categorie dell\'IA hanno una voce inglese per ogni voce italiana', () => {
  for (const k of ['CATEGORY_LABELS', 'CATEGORY_QUESTIONS', 'RANK_LABELS', 'RANK_SUBTITLES']) {
    assert.deepEqual(Object.keys(EN[k]), Object.keys(IT[k]), k);
  }
  assert.deepEqual(Object.keys(EN.AI_CATEGORIES), SITE_CATEGORIES);
});

test('il rank 1 inglese non promette sicurezza', () => {
  assert.ok(!/\bsafe\b/i.test(EN.RANK_LABELS[1]));
  assert.match(EN.RANK_SUBTITLES[1], /not (a )?guarantee|does not guarantee/i);
});

test('le due pagine dichiarano la lingua e si linkano a vicenda', () => {
  assert.match(it, /<html lang="it">/);
  assert.match(en, /<html lang="en">/);
  for (const [nome, page] of [['it', it], ['en', en]]) {
    assert.match(page, /hreflang="it" href="https:\/\/nonabbocco\.smzstudio\.it\/"/, `${nome}: manca l'alternate it`);
    assert.match(page, /hreflang="en" href="https:\/\/nonabbocco\.smzstudio\.it\/en\/"/, `${nome}: manca l'alternate en`);
    assert.equal((page.replace(/<style>[\s\S]*?<\/style>/, '').match(/aria-current="true"/g) || []).length, 1, `${nome}: la lingua corrente deve essere una sola`);
  }
  assert.match(it, /<a href="\.\/" lang="it"[^>]*aria-current="true">IT<\/a>/);
  assert.match(it, /<a href="en\/" lang="en"[^>]*>EN<\/a>/);
  assert.match(en, /<a href="\.\/" lang="en"[^>]*aria-current="true">EN<\/a>/);
  assert.match(en, /<a href="\.\.\/" lang="it"[^>]*>IT<\/a>/);
});

test('la pagina inglese risale alla radice per asset e moduli', () => {
  assert.ok(!/(?:src|href)="(?:icons|assets|src|landing)\//.test(en), 'un percorso relativo alla radice non risale');
  for (const m of ['src/scoring.js', 'landing/i18n/messages.en.js', 'landing/ai/support.js', 'landing/ai/controller.js', 'landing/ai/schema.js']) {
    assert.ok(en.includes(`'../${m}'`), `manca l'import ../${m}`);
  }
  assert.ok(en.includes('import("../landing/ai/runner.js")'));
  assert.ok(!en.includes("messages.it.js"), "la pagina inglese importa i testi italiani");
  assert.ok(it.includes("'./src/messages.it.js'") && !it.includes('messages.en.js'));
});

test('le due pagine hanno la stessa struttura', () => {
  const conta = (page, re) => (page.match(re) || []).length;
  for (const re of [/class="flow__step"/g, /class="rule"/g, /class="rulegroup"/g, /class="scale__item"/g, /<section/g, /id="[\w-]+"/g]) {
    assert.equal(conta(en, re), conta(it, re), String(re));
  }
});

test('la pagina inglese non lascia testo italiano visibile', () => {
  const visibile = en.replace(/<style>[\s\S]*?<\/style>/g, '').replace(/<script[\s\S]*?<\/script>/g, '');
  // Le uniche parole italiane ammesse sono i dati degli esempi (URL, nomi di marchio).
  const italiano = /\b(il|della|che|sito|pagina|nel|sul|ti|tuo|tua|dei|alla|più|quando|chiede|indirizzo)\b/i;
  const testi = [...visibile.matchAll(/>([^<>]{3,})</g)].map((m) => m[1].trim()).filter((s) => italiano.test(s));
  assert.deepEqual(testi, [], `testo italiano nella pagina inglese: ${testi.join(' | ')}`);
});

test('i preset inglesi producono gli stessi rank di quelli italiani', () => {
  // I testi cambiano, i verdetti no: il motore non deve dipendere dalla lingua dell'interfaccia.
  const caso = (titolo) => ({
    legit: ['https://www.paypal.com/it/signin', { hasPassword: true, title: titolo.legit, visibleText: '' }],
    typo: ['https://paypal-secure.xyz/it/login', { hasPassword: true, title: titolo.typo, visibleText: 'Verifica necessaria entro 24 ore o il conto sarà sospeso' }],
    sub: ['https://paypal.com.verifica-account.xyz/login', { hasPassword: true, title: titolo.sub, formAction: 'https://raccolta-dati.xyz/post.php', visibleText: 'Verifica necessaria entro 24 ore o il conto sarà sospeso' }],
    pages: ['https://accesso-clienti-2026.pages.dev/signin', { hasPassword: true, title: titolo.pages, visibleText: '' }]
  });
  const titoli = {
    it: { legit: 'Accedi al tuo conto PayPal', typo: 'Accedi a PayPal — verifica obbligatoria', sub: 'PayPal — conferma i tuoi dati', pages: 'Area riservata' },
    en: { legit: 'Sign in to your PayPal account', typo: 'Sign in to PayPal — verification required', sub: 'PayPal — confirm your details', pages: 'Members area' }
  };
  const a = caso(titoli.it), b = caso(titoli.en);
  for (const k of Object.keys(a)) {
    assert.equal(evaluateUrlAndPage(...b[k]).rank, evaluateUrlAndPage(...a[k]).rank, `preset ${k}`);
  }
});
