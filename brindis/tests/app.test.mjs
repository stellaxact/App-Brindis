/* Pruebas de la app completa sobre jsdom. Uso: npm test */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { JSDOM } from 'jsdom';

const www = new URL('../www/', import.meta.url);
const read = (p) => readFileSync(new URL(p, www), 'utf8');
const html = read('index.html');
const scripts = [...html.matchAll(/<script src="([^"]+)"/g)].map((m) => m[1]);

/* Arranca la app. speed acelera los relojes; saved simula datos ya guardados. */
function boot({ saved, speed = 1 } = {}) {
  const dom = new JSDOM(html.replace(/<script[^>]*><\/script>/g, ''), { url: 'http://localhost/', runScripts: 'outside-only', pretendToBeVisual: true });
  const w = dom.window;
  const errors = [];
  w.console.error = (...a) => errors.push(a.map((x) => (x && x.stack) || String(x)).join(' '));
  w.scrollTo = () => {};
  w.HTMLCanvasElement.prototype.getContext = () => new Proxy({}, { get: () => () => {}, set: () => true });
  const si = w.setInterval.bind(w), st = w.setTimeout.bind(w), now = w.performance.now.bind(w.performance);
  w.setInterval = (f, t) => si(f, Math.max(1, t / speed));
  w.setTimeout = (f, t) => st(f, (t || 0) / speed);
  w.performance.now = () => now() * speed;
  w.requestAnimationFrame = (f) => st(() => f(w.performance.now()), 1);
  if (saved !== undefined) w.localStorage.setItem('brindis.v2', typeof saved === 'string' ? saved : JSON.stringify(saved));
  for (const s of scripts) w.eval(read(s));
  return { w, B: w.B, store: w.B.store, errors, app: w.document.getElementById('app'), wait: (ms) => new Promise((r) => setTimeout(r, ms)), close: () => w.close() };
}

const free = { settings: { ageConfirmed: true, sound: false, haptics: false } };
const ready = { ...free, shop: { premium: true } };
const names = (n) => Array.from({ length: n }, (_, i) => 'J' + i);

test('importar: no inyecta HTML, no contamina prototipos y descarta lo inválido', (t) => {
  const a = boot({ saved: ready }); t.after(a.close);
  const evil = '{"app":"brindis","settings":{"__proto__":{"poll":1},"theme":"light","ageConfirmed":false,"x":1},' +
    '"players":[{"name":123},{"name":"<img src=x>"}],' +
    '"groups":[{"id":"x\\"><img src=x onerror=1>","name":"G","players":["Z",5]}],' +
    '"customItems":[{"id":"\\"><b>","game":"nunca","level":"<i>","text":"hola"},{"id":"c1","game":"preferirias","text":"|sola"},{"id":"c2","game":"rey","text":"x"}]}';
  assert.equal(a.store.importPayload(evil).ok, true);
  assert.equal(a.w.eval('({}).poll'), undefined);
  assert.equal(a.store.settings.theme, 'light');
  assert.equal(a.store.settings.ageConfirmed, true);
  assert.equal(a.store.players.map((p) => p.name).join(), '<img src=x>');
  assert.equal(a.store.data.customItems.length, 1);
  assert.equal(a.store.data.customItems[0].level, 'mixto');
  for (const v of ['home', 'players', 'custom', 'library', 'settings']) {
    a.B.go(v);
    assert.equal(a.app.querySelector('img, b > b'), null, v);
  }
  assert.equal(a.store.importPayload('null').ok, false);
  assert.equal(a.store.importPayload('{').ok, false);
});

test('una copia exportada se puede volver a importar', (t) => {
  const a = boot({ saved: ready }); t.after(a.close);
  a.store.addPlayer('Ana'); a.store.groups.save('Grupo'); a.store.addCustom({ game: 'nunca', level: 'suave', text: 'Yo nunca he probado' });
  const copy = JSON.stringify(a.store.exportPayload());
  const b = boot({ saved: ready }); t.after(b.close);
  assert.equal(b.store.importPayload(copy).ok, true);
  assert.equal(b.store.players[0].name, 'Ana');
  assert.equal(b.store.data.groups[0].players[0], 'Ana');
  assert.equal(b.store.data.customItems[0].text, 'Yo nunca he probado');
});

test('arranca aunque los datos guardados estén corruptos', (t) => {
  for (const saved of ['{', 'null', '[]', { settings: 5, players: [{ name: 1 }, null], groups: 'x', seen: [], stats: 3, session: { game: {} } }]) {
    const a = boot({ saved }); t.after(a.close);
    assert.ok(a.app.textContent.length > 20);
  }
});

test('el aviso de edad no se puede saltar', (t) => {
  const a = boot({ saved: ready }); t.after(a.close);
  a.B.go('settings'); a.store.resetAll(); a.B.go('age', {}, { replace: true });
  a.B.back(); assert.equal(a.B.current.name, 'age');
  a.B.go('home'); assert.equal(a.B.current.name, 'age');
});

test('límites de jugadores', (t) => {
  const a = boot({ saved: ready }); t.after(a.close);
  names(40).forEach((n) => a.store.addPlayer(n));
  assert.equal(a.store.players.length, 30);
  a.B.go('setup', { id: 'impostor' });
  assert.equal(a.w.document.querySelector('#start').disabled, true);
  a.B.go('play', { id: 'impostor', fresh: true });
  assert.equal(a.B.current.name, 'setup');
});

test('el nivel elegido nunca cambia solo', (t) => {
  const a = boot({ saved: ready }); t.after(a.close);
  for (let i = 0; i < 100; i++) assert.equal(a.store.pick('nunca', { level: 'suave' }).item.level, 'suave');
  a.store.content('nunca').filter((i) => i.level === 'suave').forEach((i) => a.store.report(i.id));
  assert.equal(a.store.pick('nunca', { level: 'suave' }).item, null);
});

test('no repite frases hasta agotar el banco', (t) => {
  const a = boot({ saved: ready }); t.after(a.close);
  const n = a.store.content('tabu').length;
  const ids = new Set(Array.from({ length: n }, () => a.store.pick('tabu').item.id));
  assert.equal(ids.size, n);
  assert.equal(a.store.pick('tabu').exhausted, true);
});

test('las frases propias de Verdad o reto salen en su tipo', (t) => {
  const a = boot({ saved: ready }); t.after(a.close);
  a.store.addCustom({ game: 'verdadorreto', level: 'suave', cat: 'reto', text: 'PROPIA' });
  const has = (cat) => a.store.pool('verdadorreto', { level: 'suave', cat }).some((i) => i.text === 'PROPIA');
  assert.equal(has('reto'), true);
  assert.equal(has('verdad'), false);
});

test('los modos agua y reto no mencionan tragos', (t) => {
  const a = boot({ saved: ready }); t.after(a.close);
  for (const mode of ['agua', 'reto']) {
    a.store.setSetting('drinkMode', mode);
    for (const g of Object.keys(a.B.games)) {
      for (const i of a.store.content(g)) {
        const text = a.store.adapt(i).text;
        assert.doesNotMatch(text, /trago/i, `${mode} ${i.id}`);
        if (mode === 'reto' && a.B.games[g].id.match(/rey|patata|ruleta/)) assert.doesNotMatch(text, /\bbeb/i, `${mode} ${i.id}: ${text}`);
      }
    }
  }
});

async function dilemma(a, picks) {
  a.store.setPlayers(names(picks.length));
  a.B.go('play', { id: 'preferirias', config: {}, fresh: true });
  for (const p of picks) {
    await a.wait(5); a.app.querySelector('[data-ok]').click();
    await a.wait(5); a.app.querySelector(p === null ? '[data-skip]' : `[data-name="${p}"]`).click();
  }
  await a.wait(5);
  return a.app.querySelector('h2').textContent;
}

test('Preferirías: unanimidad, empate, minoría y abstención', async (t) => {
  const a = boot({ saved: ready }); t.after(a.close);
  assert.equal(await dilemma(a, [0, 0, 0]), 'Todos de acuerdo');
  assert.equal(await dilemma(a, [0, 1]), 'Empate');
  assert.match(await dilemma(a, [0, 0, 1]), /^Minoría/);
  assert.equal(await dilemma(a, [null, null]), 'Nadie votó');
});

test('hay relevo antes de arrancar el reloj y la patata no enseña la cuenta', async (t) => {
  const a = boot({ saved: ready }); t.after(a.close);
  a.store.setPlayers(names(3));
  for (const id of ['categorias', 'dados', 'tabu']) {
    a.B.go('play', { id, config: {}, fresh: true }); await a.wait(5);
    assert.ok(a.app.querySelector('.pass-name'), id);
    assert.equal(a.app.querySelector('#clock'), null, id);
  }
  a.B.go('play', { id: 'patata', level: 'suave', config: {}, fresh: true }); await a.wait(5);
  a.app.querySelector('[data-start]').click(); await a.wait(5);
  assert.doesNotMatch(a.app.textContent, /\d+\s*s\b/);
});

test('el reloj se detiene con una hoja abierta y «atrás» la cierra', async (t) => {
  const a = boot({ saved: ready, speed: 100 }); t.after(a.close);
  a.store.setPlayers(names(3));
  a.B.go('play', { id: 'tabu', config: { time: 60 }, fresh: true }); await a.wait(5);
  a.app.querySelector('[data-ok]').click(); await a.wait(5);
  a.app.querySelector('[data-exit]').click(); await a.wait(5);
  const before = a.app.querySelector('#clock').textContent;
  await a.wait(100);
  assert.equal(a.app.querySelector('#clock').textContent, before);
  a.w.document.dispatchEvent(new a.w.KeyboardEvent('keydown', { key: 'Escape' }));
  assert.equal(a.w.document.querySelector('.overlay'), null);
  await a.wait(50);
  assert.notEqual(a.app.querySelector('#clock').textContent, before);
});

test('el resumen enseña todo lo jugado esta noche, también la última ronda', (t) => {
  const a = boot({ saved: ready }); t.after(a.close);
  a.B.go('home'); a.app.querySelector('[data-go="summary"]').click();
  assert.match(a.app.textContent, /no habéis jugado/);
  for (let i = 0; i < 5; i++) a.store.countRound('tabu');
  a.store.countRound('ruleta-trago');
  a.store.bumpStat('wheel', 'Ana'); a.store.bumpStat('wheel', 'Luis');
  a.B.go('home'); a.B.go('summary');
  assert.match(a.app.textContent, /Ruleta del trago1 ronda/);
  assert.match(a.app.textContent, /Ana y Luis/);
  const b = boot({ saved: JSON.parse(a.w.localStorage.getItem('brindis.v2')) }); t.after(b.close);
  assert.equal(b.store.data.stats.night.games.tabu, 5);
  b.store.resetNight();
  assert.equal(Object.keys(b.store.data.stats.night.games).length, 0);
});

test('Impostor: cuenta de 3 a 0 antes de enseñar la palabra y se para con una hoja', async (t) => {
  const a = boot({ saved: ready, speed: 10 }); t.after(a.close);
  a.store.setPlayers(names(3));
  a.B.go('play', { id: 'impostor', config: { cat: '' }, fresh: true }); await a.wait(5);
  a.app.querySelector('[data-ok]').click();
  const seen = new Set();
  a.app.querySelector('[data-exit]').click();
  await a.wait(250);
  assert.equal(a.app.querySelector('.count b').textContent, '3');
  a.B.ui.dismissSheet();
  const t0 = Date.now();
  while (!a.app.querySelector('.reveal') && Date.now() - t0 < 3000) { const n = a.app.querySelector('.count b'); if (n) seen.add(n.textContent); await a.wait(5); }
  assert.equal([...seen].join(''), '3210');
  assert.ok(a.app.querySelector('.flip .reveal'));
});

test('dos dibujos iguales no comparten identificadores', (t) => {
  const a = boot({ saved: ready }); t.after(a.close);
  const ids = [...(a.B.art('impostor') + a.B.art('impostor')).matchAll(/ id="([^"]+)"/g)].map((m) => m[1]);
  assert.ok(ids.length > 1);
  assert.equal(new Set(ids).size, ids.length);
});

test('un juego extra pide desbloqueo y dos anuncios lo abren 2 horas', async (t) => {
  const a = boot({ saved: free, speed: 1000 }); t.after(a.close);
  a.store.setPlayers(names(3));
  a.B.go('setup', { id: 'impostor' }); assert.equal(a.B.current.name, 'setup');
  for (const v of ['setup', 'play']) { a.B.go(v, { id: 'tabu', fresh: true }); assert.equal(a.B.current.name, 'unlock', v); }
  assert.equal(a.store.session, null);

  const ad = async (end) => {
    a.app.querySelector('[data-ad]').click(); await a.wait(40);
    a.w.document.querySelector(end ? '.overlay [data-yes]' : '.overlay [data-no]').click(); await a.wait(10);
  };
  await ad(false); assert.equal(a.B.shop.adsSeen('tabu'), 0);
  await ad(true); assert.equal(a.B.shop.adsSeen('tabu'), 1); assert.equal(a.B.shop.isOpen('tabu'), false);
  await ad(true); assert.equal(a.B.current.name, 'setup'); assert.equal(a.B.shop.isOpen('tabu'), true);
  assert.equal(a.B.shop.remainingText('tabu'), '2 h');
  assert.equal(a.B.shop.isOpen('dados'), false);

  const h = 3600e3;
  for (const [until, open] of [[Date.now() + h, true], [Date.now() - 1, false], [Date.now() + 9 * h, false]]) {
    a.store.data.shop.until.tabu = until;
    assert.equal(a.B.shop.isOpen('tabu'), open);
  }
});

test('solo Impostor, Yo nunca y Rey de la barra son gratis', (t) => {
  const a = boot({ saved: free }); t.after(a.close);
  assert.equal(Object.keys(a.B.games).filter((id) => a.B.shop.isOpen(id)).sort().join(), 'impostor,nunca,rey');
});

test('guardar y descartar desde la carta, con deshacer', async (t) => {
  const a = boot({ saved: free }); t.after(a.close);
  a.store.setPlayers(names(3));
  a.B.go('play', { id: 'nunca', level: 'suave', fresh: true }); await a.wait(5);
  const q = (k) => a.app.querySelector('[data-tool="' + k + '"]');
  const inPool = (id) => a.store.pool('nunca', { level: 'suave' }).some((i) => i.id === id);

  q('fav').click();
  const id = a.store.data.favorites[0];
  assert.ok(id); assert.equal(q('fav').textContent, 'Favorita');
  q('report').click();
  assert.equal(inPool(id), false); assert.equal(a.store.isFavorite(id), false);
  assert.equal(q('fav').textContent, 'Guardar'); assert.match(q('report').textContent, /deshacer/);
  q('report').click();
  assert.equal(inPool(id), true); assert.equal(a.store.isFavorite(id), true);
  assert.equal(q('report').textContent, 'No mostrar más');
  q('report').click(); q('fav').click();
  assert.equal(a.store.isReported(id), false);

  a.store.report(id);
  a.B.go('library'); assert.match(a.app.textContent, /Yo nunca/);
  a.app.querySelector('[data-unrep]').click();
  assert.equal(inPool(id), true);
});

test('la compra abre todo, sobrevive al borrado y no se puede importar', async (t) => {
  const a = boot({ saved: free }); t.after(a.close);
  a.store.importPayload('{"app":"brindis","shop":{"premium":true}}');
  assert.equal(a.B.shop.isPremium(), false);
  a.B.go('premium'); a.app.querySelector('[data-buy]').click();
  a.w.document.querySelector('.overlay [data-yes]').click(); await a.wait(5);
  assert.equal(a.B.shop.isPremium(), true);
  a.store.resetAll();
  assert.equal(a.B.shop.isPremium(), true);
  a.store.setSetting('ageConfirmed', true); a.B.go('home');
  assert.equal(a.app.querySelector('.game-tag'), null);
});

test('una app publicada no simula compras ni anuncios', async (t) => {
  const a = boot({ saved: free }); t.after(a.close);
  a.w.Capacitor = { DEBUG: false, isNativePlatform: () => true, getPlatform: () => 'android', Plugins: {} };
  a.w.console.warn = () => {};
  assert.equal(await a.B.shop.buy(), 'cancel');
  assert.equal(await a.B.shop.watchAd('tabu'), 'error');
  a.B.go('unlock', { id: 'tabu' });
  assert.equal(a.app.querySelector('[data-buy]'), null);
  assert.equal(a.B.shop.isOpen('tabu'), false);
});

test('compra real: pagada, pendiente, cancelada, ya comprada y sin confirmar', async (t) => {
  const a = boot({ saved: free }); t.after(a.close);
  const id = 'brindis_completo';
  let owned = []; let result; const acked = [];
  const NP = {
    getProducts: async () => ({ products: [{ identifier: id, priceString: '3,99 €' }] }),
    getPurchases: async () => ({ purchases: owned }), restorePurchases: async () => {},
    acknowledgePurchase: async (o) => { acked.push(o.purchaseToken); },
    purchaseProduct: async () => { if (result instanceof Error) throw result; return result; }
  };
  a.w.Capacitor = { DEBUG: false, isNativePlatform: () => true, getPlatform: () => 'android', Plugins: { NativePurchases: NP } };
  const reset = () => { a.store.data.shop.premium = false; owned = []; };

  a.B.go('unlock', { id: 'tabu' }); await a.wait(10);
  assert.match(a.app.querySelector('[data-buy]').textContent, /3,99/);

  result = new Error('Purchase is pending'); owned = [{ productIdentifier: id, purchaseState: '2' }];
  assert.equal(await a.B.shop.buy(), 'pending'); assert.equal(await a.B.shop.sync(), false); assert.equal(a.B.shop.isPremium(), false);
  owned = []; result = new Error('Purchase is not purchased');
  assert.equal(await a.B.shop.buy(), 'cancel'); assert.equal(a.B.shop.isPremium(), false);

  result = { productIdentifier: id }; owned = [{ productIdentifier: id, purchaseState: '1', isAcknowledged: false, purchaseToken: 'T' }];
  assert.equal(await a.B.shop.buy(), 'ok'); assert.deepEqual(acked, ['T']);

  reset(); result = new Error('already owned'); owned = [{ productIdentifier: id, purchaseState: '1', isAcknowledged: true }];
  assert.equal(await a.B.shop.buy(), 'ok');
  reset(); owned = [{ productIdentifier: id, revocationDate: '2026-01-01' }];
  assert.equal(await a.B.shop.restore(), false);
  owned = [{ productIdentifier: id }];
  assert.equal(await a.B.shop.restore(), true);
  owned = []; await a.B.shop.sync();
  assert.equal(a.B.shop.isPremium(), true);
});

test('el anuncio nativo solo cuenta si llega el premio', async (t) => {
  const a = boot({ saved: free }); t.after(a.close);
  const on = {}; let reward = true;
  const AdMob = {
    initialize: async () => {}, requestConsentInfo: async () => ({ canRequestAds: true, status: 'OBTAINED' }), prepareRewardVideoAd: async () => {},
    addListener: (n, f) => { on[n] = f; return { remove() {} }; },
    showRewardVideoAd: () => new Promise((ok) => { if (reward) { on.onRewardedVideoAdReward(); ok(); } setTimeout(() => on.onRewardedVideoAdDismissed(), 1); })
  };
  a.w.Capacitor = { DEBUG: false, isNativePlatform: () => true, getPlatform: () => 'android', Plugins: { AdMob } };
  reward = false; assert.equal(await a.B.shop.watchAd('tabu'), 'closed');
  reward = true; assert.equal(await a.B.shop.watchAd('tabu'), 'one');
  assert.equal(await a.B.shop.watchAd('tabu'), 'open');
});

test('los 14 juegos se juegan de principio a fin sin errores', async (t) => {
  const a = boot({ saved: ready, speed: 200 }); t.after(a.close);
  const ids = Object.keys(a.B.games);
  assert.equal(ids.length, 14);
  for (const id of ids) {
    const g = a.B.games[id];
    for (const n of [g.min, Math.min(8, g.max)]) {
      a.store.setPlayers(names(n));
      const config = { cat: '' };
      (g.options || []).forEach((o) => { config[o.key] = o.default; });
      a.B.go('play', { id, level: g.levels ? 'suave' : 'mixto', config, fresh: true });
      const t0 = Date.now();
      while (a.B.current.name === 'play' && Date.now() - t0 < 8000) {
        await a.wait(1);
        if (a.B.current.name !== 'play') break;
        // tras medio segundo termina la partida en cuanto pueda
        const end = Date.now() - t0 > 500 && a.app.querySelector('[data-end]');
        const options = [...a.app.querySelectorAll('button:not([disabled]):not([hidden])')].filter((b) => !b.matches('[data-exit],[data-back],[data-tool],[data-go],[data-end]'));
        const btn = end || options[Math.floor(Math.random() * options.length)];
        if (btn) btn.click();
      }
      assert.equal(a.B.current.name, 'summary', `${id} con ${n}`);
      a.B.go('home');
    }
  }
  assert.deepEqual(a.errors, []);
});

test('sin emojis en la interfaz ni en el contenido', () => {
  for (const f of [...scripts, 'index.html']) assert.doesNotMatch(read(f), /\p{Extended_Pictographic}/u, f);
});
