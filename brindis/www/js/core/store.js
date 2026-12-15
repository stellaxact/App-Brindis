/* Núcleo de datos: todo vive en el móvil. Sin cuentas y sin analítica. */
(function () {
  const B = (window.B = window.B || {});
  const KEY = 'brindis.v2';

  const DEFAULTS = {
    settings: {
      lang: 'es',
      theme: 'dark',
      sound: true,
      haptics: true,
      textSize: 'm',
      ageConfirmed: false,
      drinkMode: 'drink' // drink | reto | agua
    },
    players: [],
    groups: [],
    customItems: [],
    favorites: [],
    reported: [],
    seen: {},
    session: null,
    shop: { premium: false, until: {}, ads: {} }, // desbloqueos; no viajan en la copia de seguridad
    stats: {
      rounds: 0,
      games: {},
      night: { startedAt: null, games: {}, votes: {}, wheel: {}, impostorEscapes: {}, lieWins: {}, rounds: 0 }
    }
  };

  const MAX_PLAYERS = 30;
  const LEVELS = ['suave', 'picante', 'extremo', 'mixto'];
  // estos juegos necesitan datos extra por ítem (carta, tipo de reto): no admiten frases propias
  const NO_CUSTOM = ['rey', 'dados'];
  const SETTING_VALUES = {
    lang: ['es'],
    theme: ['dark', 'light'],
    sound: [true, false],
    haptics: [true, false],
    textSize: ['m', 'l', 'xl'],
    drinkMode: ['drink', 'reto', 'agua']
  };

  function isObj(v) {
    return !!v && typeof v === 'object' && !Array.isArray(v);
  }

  function clone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  /* ---------- Saneado ----------
     Todo lo que viene de fuera (localStorage o una copia importada) pasa por aquí.
     Solo sobreviven los campos conocidos, con su tipo y su tamaño. */

  let idCounter = 0;
  function newId(prefix) {
    idCounter += 1;
    return prefix + '-' + Date.now().toString(36) + '-' + idCounter + Math.floor(Math.random() * 999);
  }

  function cleanText(v, max) {
    return typeof v === 'string' ? v.trim().slice(0, max) : '';
  }

  function cleanId(v) {
    return typeof v === 'string' && /^[\w-]{1,64}$/.test(v) ? v : '';
  }

  function list(v) {
    return Array.isArray(v) ? v : [];
  }

  function cleanNames(v) {
    const out = [];
    list(v).forEach(function (n) {
      const name = cleanText(n, 24);
      if (name && out.indexOf(name) === -1 && out.length < MAX_PLAYERS) out.push(name);
    });
    return out;
  }

  function cleanPlayers(v) {
    const seen = {};
    return list(v).reduce(function (out, p) {
      const name = isObj(p) ? cleanText(p.name, 24) : '';
      const key = 'n:' + name.toLowerCase();
      if (name && !seen[key] && out.length < MAX_PLAYERS) {
        seen[key] = true;
        out.push({ name: name, active: p.active !== false });
      }
      return out;
    }, []);
  }

  function cleanGroups(v) {
    return list(v).slice(0, 100).reduce(function (out, g) {
      const name = isObj(g) ? cleanText(g.name, 30) : '';
      const players = name ? cleanNames(g.players) : [];
      if (players.length) out.push({ id: cleanId(g.id) || newId('g'), name: name, players: players });
      return out;
    }, []);
  }

  function validCustom(game, text) {
    if (!text || NO_CUSTOM.indexOf(game) !== -1) return false;
    if (game !== 'preferirias') return true;
    const parts = text.split('|');
    return parts.length === 2 && !!parts[0].trim() && !!parts[1].trim();
  }

  function cleanCustom(v) {
    return list(v).slice(0, 2000).reduce(function (out, i) {
      if (!isObj(i)) return out;
      const game = cleanId(i.game);
      const text = cleanText(i.text, 140);
      if (!game || !validCustom(game, text)) return out;
      out.push({
        id: cleanId(i.id) || newId('c'),
        game: game,
        level: LEVELS.indexOf(i.level) !== -1 ? i.level : 'mixto',
        cat: cleanText(i.cat, 30) || 'propia',
        text: text,
        custom: true
      });
      return out;
    }, []);
  }

  function cleanIds(v) {
    return list(v).map(cleanId).filter(Boolean);
  }

  function cleanSettings(v) {
    const out = {};
    if (!isObj(v)) return out;
    Object.keys(SETTING_VALUES).forEach(function (k) {
      if (Object.prototype.hasOwnProperty.call(v, k) && SETTING_VALUES[k].indexOf(v[k]) !== -1) out[k] = v[k];
    });
    return out;
  }

  function cleanCounts(v) {
    const out = {};
    if (!isObj(v)) return out;
    Object.keys(v).forEach(function (k) {
      if (k !== '__proto__' && Number.isFinite(v[k]) && v[k] > 0) out[k] = v[k];
    });
    return out;
  }

  function positive(v) {
    return Number.isFinite(v) && v > 0 ? v : 0;
  }

  function cleanSession(v) {
    if (!isObj(v) || !cleanId(v.game)) return null;
    const out = {
      game: v.game,
      level: LEVELS.indexOf(v.level) !== -1 ? v.level : 'mixto',
      config: {},
      startedAt: positive(v.startedAt) || Date.now()
    };
    if (isObj(v.config)) {
      Object.keys(v.config).forEach(function (k) {
        if (k !== '__proto__' && ['string', 'number', 'boolean'].indexOf(typeof v.config[k]) !== -1) out.config[k] = v.config[k];
      });
    }
    return out;
  }

  function cleanData(raw) {
    const out = clone(DEFAULTS);
    if (!isObj(raw)) return out;
    Object.assign(out.settings, cleanSettings(raw.settings));
    out.settings.ageConfirmed = isObj(raw.settings) && raw.settings.ageConfirmed === true;
    out.players = cleanPlayers(raw.players);
    out.groups = cleanGroups(raw.groups);
    out.customItems = cleanCustom(raw.customItems);
    out.favorites = cleanIds(raw.favorites);
    out.reported = cleanIds(raw.reported);
    if (isObj(raw.seen)) {
      Object.keys(raw.seen).forEach(function (k) {
        if (k !== '__proto__') out.seen[k] = cleanIds(raw.seen[k]);
      });
    }
    out.session = cleanSession(raw.session);
    if (isObj(raw.shop)) {
      out.shop.premium = raw.shop.premium === true;
      out.shop.until = cleanCounts(raw.shop.until);
      out.shop.ads = cleanCounts(raw.shop.ads);
    }
    if (isObj(raw.stats)) {
      out.stats.rounds = positive(raw.stats.rounds);
      out.stats.games = cleanCounts(raw.stats.games);
      if (isObj(raw.stats.night)) {
        ['games', 'votes', 'wheel', 'impostorEscapes', 'lieWins'].forEach(function (k) {
          out.stats.night[k] = cleanCounts(raw.stats.night[k]);
        });
        out.stats.night.startedAt = positive(raw.stats.night.startedAt) || null;
        out.stats.night.rounds = positive(raw.stats.night.rounds);
      }
    }
    return out;
  }

  let data;
  try {
    data = cleanData(JSON.parse(localStorage.getItem(KEY)));
  } catch (e) {
    data = clone(DEFAULTS);
  }

  let saveFailed = false;
  function save() {
    try {
      localStorage.setItem(KEY, JSON.stringify(data));
      saveFailed = false;
      return true;
    } catch (e) {
      if (!saveFailed) {
        saveFailed = true;
        if (B.ui && B.ui.toast) B.ui.toast('No se pudo guardar. Libera espacio en el móvil.');
      }
      return false;
    }
  }

  function activePlayers() {
    return data.players.filter(function (p) { return p.active !== false; }).map(function (p) { return p.name; });
  }

  function allPlayers() {
    return data.players.map(function (p) { return p.name; });
  }

  /* ---------- Contenido ---------- */

  function contentFor(game) {
    const pack = (window.BRINDIS_CONTENT || {})[game];
    return pack && Array.isArray(pack.items) ? pack.items : [];
  }

  function customFor(game) {
    if (NO_CUSTOM.indexOf(game) !== -1) return [];
    return data.customItems.filter(function (i) { return i.game === game; });
  }

  /* Nunca cambia de nivel ni de categoría por su cuenta: si no queda nada, devuelve vacío. */
  function poolFor(game, opts) {
    opts = opts || {};
    return contentFor(game).concat(customFor(game)).filter(function (i) {
      if (data.reported.indexOf(i.id) !== -1) return false;
      if (opts.level && i.level && i.level !== opts.level) return false;
      if (opts.cat && i.cat !== opts.cat) {
        // frases guardadas antes de poder elegir verdad o reto: sirven para ambos
        return game === 'verdadorreto' && i.custom === true && i.cat === 'propia';
      }
      return true;
    });
  }

  /* Texto según el castigo elegido. Las alternativas están en el JSON ("agua" y "reto"). */
  function adapt(item) {
    const alt = item[data.settings.drinkMode];
    return typeof alt === 'string' && alt ? Object.assign({}, item, { text: alt }) : item;
  }

  function seenKey(game, opts) {
    opts = opts || {};
    return game + '|' + (opts.level || '*') + '|' + (opts.cat || '*');
  }

  /**
   * Devuelve { item, exhausted }. Nunca repite hasta agotar el banco.
   * Las frases favoritas entran más veces en el sorteo.
   */
  function pick(game, opts) {
    opts = opts || {};
    const items = poolFor(game, opts);
    if (!items.length) return { item: null, exhausted: false };

    const key = seenKey(game, opts);
    let used = Array.isArray(data.seen[key]) ? data.seen[key] : [];
    if (!Array.isArray(data.seen[key])) data.seen[key] = used;
    let fresh = items.filter(function (i) { return used.indexOf(i.id) === -1; });
    let exhausted = false;

    if (!fresh.length) {
      used = [];
      data.seen[key] = [];
      fresh = items;
      exhausted = true;
    }

    const bag = [];
    fresh.forEach(function (i) {
      bag.push(i);
      if (data.favorites.indexOf(i.id) !== -1) { bag.push(i); bag.push(i); }
    });

    const item = bag[Math.floor(Math.random() * bag.length)];
    if (data.seen[key].indexOf(item.id) === -1) data.seen[key].push(item.id);
    save();
    return { item: adapt(item), exhausted: exhausted };
  }

  function categories(game) {
    const seen = {};
    contentFor(game).concat(customFor(game)).forEach(function (i) {
      if (i.cat) seen[i.cat] = (seen[i.cat] || 0) + 1;
    });
    return Object.keys(seen).sort(function (a, b) { return seen[b] - seen[a]; });
  }

  function counts(game) {
    const items = contentFor(game).concat(customFor(game));
    const out = { total: items.length, suave: 0, picante: 0, extremo: 0, mixto: 0 };
    items.forEach(function (i) {
      const lv = i.level || 'mixto';
      out[lv] = (out[lv] || 0) + 1;
    });
    return out;
  }

  /* ---------- Jugadores ---------- */

  function addPlayer(name) {
    const clean = String(name || '').trim().slice(0, 24);
    if (!clean) return false;
    if (data.players.length >= MAX_PLAYERS) {
      if (B.ui) B.ui.toast('Máximo ' + MAX_PLAYERS + ' jugadores');
      return false;
    }
    if (data.players.some(function (p) { return p.name.toLowerCase() === clean.toLowerCase(); })) {
      if (B.ui) B.ui.toast('Ese nombre ya está');
      return false;
    }
    data.players.push({ name: clean, active: true });
    save();
    return true;
  }

  function removePlayer(name) {
    data.players = data.players.filter(function (p) { return p.name !== name; });
    save();
  }

  function togglePlayer(name) {
    const p = data.players.find(function (x) { return x.name === name; });
    if (p) {
      p.active = p.active === false;
      save();
    }
  }

  function setPlayers(names) {
    data.players = cleanPlayers(names.map(function (n) { return { name: n, active: true }; }));
    save();
  }

  function loadGroup(id) {
    const g = data.groups.find(function (x) { return x.id === id; });
    if (!g) return false;
    const existing = data.players.map(function (p) { return p.name; });
    g.players.forEach(function (n) {
      if (existing.indexOf(n) === -1) {
        if (data.players.length < MAX_PLAYERS) data.players.push({ name: n, active: true });
      } else {
        const p = data.players.find(function (x) { return x.name === n; });
        p.active = true;
      }
    });
    save();
    return true;
  }

  function saveGroup(name) {
    const clean = String(name || '').trim().slice(0, 30);
    if (!clean || !data.players.length) return false;
    const names = data.players.map(function (p) { return p.name; });
    const existing = data.groups.find(function (g) { return g.name.toLowerCase() === clean.toLowerCase(); });
    if (existing) existing.players = names;
    else data.groups.push({ id: newId('g'), name: clean, players: names });
    save();
    return true;
  }

  function removeGroup(id) {
    data.groups = data.groups.filter(function (g) { return g.id !== id; });
    save();
  }

  /* ---------- Favoritas y reportes ---------- */

  function toggleFavorite(id) {
    const i = data.favorites.indexOf(id);
    if (i === -1) {
      data.favorites.push(id);
      // una frase no puede estar guardada y descartada a la vez
      unreport(id);
    } else data.favorites.splice(i, 1);
    save();
    return i === -1;
  }

  function unreport(id) {
    data.reported = data.reported.filter(function (x) { return x !== id; });
    save();
  }

  function report(id) {
    if (data.reported.indexOf(id) === -1) data.reported.push(id);
    const f = data.favorites.indexOf(id);
    if (f !== -1) data.favorites.splice(f, 1);
    save();
  }

  function addCustom(item) {
    const clean = String(item.text || '').trim().slice(0, 140);
    if (!validCustom(item.game, clean)) return false;
    data.customItems.push({
      id: newId('c'),
      game: item.game,
      level: item.level || 'mixto',
      cat: item.cat || 'propia',
      text: clean,
      custom: true
    });
    save();
    return true;
  }

  function removeCustom(id) {
    data.customItems = data.customItems.filter(function (i) { return i.id !== id; });
    save();
  }

  /* ---------- Partida ---------- */

  function startSession(session) {
    data.session = Object.assign({ startedAt: Date.now() }, session);
    if (!data.stats.night.startedAt) data.stats.night.startedAt = Date.now();
    save();
  }

  function updateSession(patch) {
    if (!data.session) return;
    Object.assign(data.session, patch || {});
    save();
  }

  function endSession() {
    data.session = null;
    save();
  }

  function bumpStat(group, key, amount) {
    const night = data.stats.night;
    if (!night[group]) night[group] = {};
    night[group][key] = (night[group][key] || 0) + (amount || 1);
    save();
  }

  function countRound(gameId) {
    data.stats.rounds = (data.stats.rounds || 0) + 1;
    data.stats.games[gameId] = (data.stats.games[gameId] || 0) + 1;
    data.stats.night.rounds = (data.stats.night.rounds || 0) + 1;
    data.stats.night.games[gameId] = (data.stats.night.games[gameId] || 0) + 1;
    if (!data.stats.night.startedAt) data.stats.night.startedAt = Date.now();
    save();
  }

  function resetNight() {
    data.stats.night = clone(DEFAULTS.stats.night);
    save();
  }

  /* ---------- Ajustes ---------- */

  function setSetting(key, value) {
    data.settings[key] = value;
    save();
    applySettings();
  }

  function applySettings() {
    const s = data.settings;
    document.documentElement.setAttribute('data-theme', s.theme === 'light' ? 'light' : 'dark');
    document.documentElement.setAttribute('data-size', s.textSize || 'm');
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', s.theme === 'light' ? '#f1f0ee' : '#121214');
  }

  /* ---------- Copia de seguridad ---------- */

  function exportPayload() {
    return {
      app: 'brindis',
      version: 2,
      exportedAt: new Date().toISOString(),
      settings: data.settings,
      players: data.players,
      groups: data.groups,
      customItems: data.customItems,
      favorites: data.favorites,
      reported: data.reported
    };
  }

  function importPayload(text) {
    let payload;
    try {
      payload = JSON.parse(text);
    } catch (e) {
      return { ok: false, error: 'El archivo no es un JSON válido.' };
    }
    if (!isObj(payload) || payload.app !== 'brindis') {
      return { ok: false, error: 'Ese archivo no es una copia de Brindis.' };
    }

    Object.assign(data.settings, cleanSettings(payload.settings));
    data.players = cleanPlayers(data.players.concat(cleanPlayers(payload.players)));

    cleanGroups(payload.groups).forEach(function (g) {
      if (data.groups.some(function (x) { return x.name === g.name; })) return;
      if (data.groups.some(function (x) { return x.id === g.id; })) g.id = newId('g');
      data.groups.push(g);
    });
    cleanCustom(payload.customItems).forEach(function (i) {
      if (!data.customItems.some(function (x) { return x.id === i.id; })) data.customItems.push(i);
    });
    ['favorites', 'reported'].forEach(function (k) {
      cleanIds(payload[k]).forEach(function (id) {
        if (data[k].indexOf(id) === -1) data[k].push(id);
      });
    });

    save();
    applySettings();
    return { ok: true };
  }

  function resetAll() {
    // lo comprado o desbloqueado no se pierde al borrar los datos
    const shop = data.shop;
    data = clone(DEFAULTS);
    data.shop = shop;
    save();
    applySettings();
  }

  B.store = {
    get data() { return data; },
    get settings() { return data.settings; },
    get players() { return data.players; },
    get session() { return data.session; },
    save: save,
    update: function (fn) { fn(data); save(); },
    activePlayers: activePlayers,
    allPlayers: allPlayers,
    addPlayer: addPlayer,
    removePlayer: removePlayer,
    togglePlayer: togglePlayer,
    setPlayers: setPlayers,
    groups: {
      list: function () { return data.groups; },
      load: loadGroup,
      save: saveGroup,
      remove: removeGroup
    },
    content: contentFor,
    pool: poolFor,
    adapt: adapt,
    maxPlayers: MAX_PLAYERS,
    allowsCustom: function (game) { return NO_CUSTOM.indexOf(game) === -1; },
    categories: categories,
    counts: counts,
    pick: pick,
    toggleFavorite: toggleFavorite,
    unreport: unreport,
    isReported: function (id) { return data.reported.indexOf(id) !== -1; },
    isFavorite: function (id) { return data.favorites.indexOf(id) !== -1; },
    report: report,
    addCustom: addCustom,
    removeCustom: removeCustom,
    custom: function (game) { return customFor(game); },
    startSession: startSession,
    updateSession: updateSession,
    endSession: endSession,
    bumpStat: bumpStat,
    countRound: countRound,
    resetNight: resetNight,
    setSetting: setSetting,
    applySettings: applySettings,
    exportPayload: exportPayload,
    importPayload: importPayload,
    resetAll: resetAll
  };

  // pequeños helpers de texto según el modo elegido
  B.drinkWord = function () {
    const mode = data.settings.drinkMode;
    if (mode === 'agua') return 'bebe agua';
    if (mode === 'reto') return 'cumple un reto';
    return 'bebe';
  };

  B.drinkWordPlural = function () {
    const mode = data.settings.drinkMode;
    if (mode === 'agua') return 'beben agua';
    if (mode === 'reto') return 'cumplen un reto';
    return 'beben';
  };

  B.drinkLabel = function () {
    const mode = data.settings.drinkMode;
    if (mode === 'agua') return 'Agua';
    if (mode === 'reto') return 'Reto';
    return 'Beber';
  };
})();
