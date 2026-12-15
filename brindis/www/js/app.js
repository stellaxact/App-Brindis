/* Brindis — enrutador y pantallas base. */
(function () {
  const B = window.B;
  const store = B.store;
  const ui = B.ui;
  const shop = B.shop;

  const GAME_ORDER = [
    'impostor', 'nunca', 'probable', 'verdadorreto', 'preferirias', 'mentiroso',
    'confesionario', 'rey', 'ruleta-trago', 'ruleta-jugadores', 'patata',
    'categorias', 'tabu', 'dados'
  ];

  B.views = {};
  B.stack = [];
  B.epoch = 0;
  B.exitGame = null;

  const setupCache = {};

  function top(title, opts) {
    opts = opts || {};
    return '' +
      '<header class="top">' +
        (opts.noBack ? '<span class="top-spacer"></span>' : '<button class="icon-btn" data-back aria-label="Volver">' + B.icon('back') + '</button>') +
        '<div class="top-titles">' +
          (opts.kicker ? '<p class="top-kicker">' + ui.esc(opts.kicker) + '</p>' : '') +
          '<h1 class="top-title">' + ui.esc(title) + '</h1>' +
        '</div>' +
        (opts.right || '<span class="top-spacer"></span>') +
      '</header>';
  }

  function gameList() {
    return GAME_ORDER.map(function (id) { return B.games[id]; }).filter(Boolean);
  }

  function gameName(id) {
    return B.games[id] ? B.games[id].name : id;
  }

  function activeCount() {
    return store.activePlayers().length;
  }

  function plural(n, one, many) {
    return n === 1 ? one : many;
  }

  function refresh(fn) {
    const y = window.scrollY;
    fn();
    window.scrollTo(0, y);
  }

  /* ---------- Navegación ---------- */

  B.go = function (name, params, opts) {
    opts = opts || {};
    if (!B.views[name]) name = 'home';
    const entry = { name: name, params: params || {} };
    // Inicio y el aviso de edad son raíz: «atrás» no debe volver a una partida ni saltarse el aviso
    if (name === 'home' || name === 'age') B.stack = [entry];
    else if (opts.replace) B.stack[B.stack.length - 1] = entry;
    else B.stack.push(entry);
    B.epoch += 1;
    draw();
  };

  B.back = function () {
    if (B.stack.length > 1) {
      B.stack.pop();
      B.epoch += 1;
      draw();
    }
  };

  function draw() {
    if (!store.settings.ageConfirmed) B.stack = [{ name: 'age', params: {} }];
    const entry = B.stack[B.stack.length - 1];
    B.current = entry;
    // al preparar o jugar una partida, la pantalla toma el color del juego
    const root = document.documentElement;
    if ((entry.name === 'play' || entry.name === 'setup' || entry.name === 'unlock') && B.games[entry.params.id]) {
      root.setAttribute('data-playing', entry.params.id);
      root.setAttribute('style', B.tint(entry.params.id));
    } else {
      root.removeAttribute('data-playing');
      root.removeAttribute('style');
    }
    if (entry.name !== 'play') B.exitGame = null;

    // pantalla siempre encendida solo mientras se juega
    try {
      const KA = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.KeepAwake;
      if (KA) {
        if (entry.name === 'play') KA.keepAwake().catch(function () {});
        else KA.allowSleep().catch(function () {});
      }
    } catch (e) { /* opcional */ }

    const view = B.views[entry.name] || B.views.home;
    view(entry.params || {});
    window.scrollTo(0, 0);
  }

  /* ---------- Aviso de edad ---------- */

  B.views.age = function () {
    const s = ui.render(
      '<div class="grow age-body">' +
        '<div class="age-art">' + B.art('brindis') + '</div>' +
        '<h1 class="wordmark">Brindis</h1>' +
        '<p class="lead">14 juegos para la mesa, un solo móvil. Sin cuentas y sin anuncios en mitad de la partida.</p>' +
        '<div class="check-line">' +
          '<input type="checkbox" id="age-ok">' +
          '<label for="age-ok">Tengo 18 años o más y beberé con moderación.</label>' +
        '</div>' +
      '</div>' +
      '<div class="actions">' +
        '<button class="btn btn-primary btn-wide" data-continue disabled>Entrar</button>' +
        '<p class="foot-note">¿Sin alcohol? En Ajustes cambias cada trago por agua o por un reto.</p>' +
      '</div>'
    );

    const check = s.querySelector('#age-ok');
    const btn = s.querySelector('[data-continue]');
    check.addEventListener('change', function () {
      btn.disabled = !check.checked;
      if (check.checked) ui.haptic('light');
    });
    btn.addEventListener('click', function () {
      store.setSetting('ageConfirmed', true);
      B.go('home', {}, { replace: true });
    });
  };

  /* ---------- Inicio ---------- */

  B.views.home = function () {
    const players = store.activePlayers();
    const session = store.session;
    const sessionCard = session ? (
      '<div class="paused">' + B.badge(session.game) +
        '<div class="paused-main"><p class="eyebrow">Partida en pausa</p>' +
          '<p class="card-value">' + ui.esc(gameName(session.game)) + '</p></div>' +
        '<button class="btn btn-primary btn-sm" data-resume>Seguir</button>' +
        '<button class="icon-btn" data-discard aria-label="Descartar la partida">' + B.icon('close') + '</button>' +
      '</div>'
    ) : '';

    const tints = gameList().map(function (g) { return g.id; });
    const avatars = players.slice(0, 3).map(function (name, i) {
      return '<span class="avatar" style="' + B.tint(tints[(i * 2) % tints.length]) + '">' + ui.esc(Array.from(name)[0].toUpperCase()) + '</span>';
    }).join('') || '<span class="avatar">' + B.icon('people') + '</span>';

    // cada siete juegos, una tarjeta ancha que rompe la rejilla
    function card(g, i) {
      const open = shop.isOpen(g.id);
      const left = !shop.isPremium() && shop.isExtra(g.id) && open ? shop.remainingText(g.id) : '';
      return '<button class="game' + (i % 7 ? '' : ' wide') + '" data-game="' + g.id + '" style="' + B.tint(g.id) + '">' + B.art(g.id) +
        '<span class="game-name">' + ui.esc(g.name) + '</span>' +
        '<span class="game-size">' + g.min + ' a ' + g.max + ' jugadores</span>' +
        (open ? '' : '<span class="game-tag" role="img" aria-label="Bloqueado">' + B.icon('lock') + '</span>') +
        (left ? '<span class="game-tag">' + B.icon('clock') + left + '</span>' : '') +
      '</button>';
    }
    const free = gameList().filter(function (g) { return shop.isPremium() || !shop.isExtra(g.id); });
    const extra = gameList().filter(function (g) { return free.indexOf(g) === -1; });

    const s = ui.render(
      '<header class="home-head">' +
        '<h1 class="wordmark">Brindis</h1>' +
        '<button class="btn btn-sm summary-btn" data-go="summary" aria-label="Resumen de la noche">' + B.icon('trophy') + '<span>Resumen</span></button>' +
        '<button class="icon-btn" data-go="settings" aria-label="Ajustes">' + B.icon('sliders') + '</button>' +
      '</header>' +

      '<button class="players-strip" data-go="players">' +
        '<span class="avatars" aria-hidden="true">' + avatars + '</span>' +
        '<span class="who">' + (players.length
          ? '<b>' + players.length + ' en la mesa</b><span>' + ui.esc(players.join(', ')) + '</span>'
          : '<b>¿Quién juega?</b><span>Añade los nombres para empezar</span>') + '</span>' +
        '<span class="strip-action">' + (players.length ? 'Editar' : 'Añadir') + '</span>' +
      '</button>' +

      sessionCard +
      '<div class="grid-games">' + free.map(card).join('') + '</div>' +
      (extra.length
        ? '<div class="extra-head"><div><h2 class="group-title">Juegos extra</h2><p class="note">Gratis 2 horas con anuncios</p></div>' +
            '<button class="btn btn-sm" data-go="premium">Abrir todos</button></div>' +
          '<div class="grid-games">' + // si son impares, la primera va ancha para no dejar un hueco
            extra.map(function (g, i) { return card(g, extra.length % 2 ? i && 1 : 1); }).join('') + '</div>'
        : '') +
      '<p class="foot-note">Solo para mayores de 18. Bebe con moderación.</p>'
    );

    s.querySelector('[data-resume]') && s.querySelector('[data-resume]').addEventListener('click', function () {
      B.go('play', { id: store.session.game });
    });
    s.querySelector('[data-discard]') && s.querySelector('[data-discard]').addEventListener('click', async function () {
      const ok = await ui.confirm({ title: '¿Descartar la partida?', body: 'Se perderá el progreso de la ronda actual.', ok: 'Descartar', danger: true });
      if (!ok) return;
      store.endSession();
      refresh(function () { B.views.home(); });
    });
  };

  /* ---------- Jugadores ---------- */

  B.views.players = function () {
    const players = store.players;
    const active = activeCount();

    const rows = players.map(function (p) {
      const on = p.active !== false;
      return '<div class="player-row ' + (on ? '' : 'off') + '">' +
        '<span class="nm">' + ui.esc(p.name) + '</span>' +
        '<button class="switch" role="switch" aria-checked="' + on + '" aria-label="' + ui.esc(p.name) + ' juega" data-toggle="' + ui.esc(p.name) + '"><i></i></button>' +
        '<button class="icon-btn" data-del="' + ui.esc(p.name) + '" aria-label="Borrar a ' + ui.esc(p.name) + '">' + B.icon('close') + '</button>' +
      '</div>';
    }).join('');

    const groups = store.groups.list().map(function (g) {
      return '<div class="row-item is-static">' +
        '<div class="row-main"><p class="row-title">' + ui.esc(g.name) + '</p>' +
        '<p class="row-sub">' + g.players.length + ' ' + plural(g.players.length, 'jugador', 'jugadores') + '</p></div>' +
        '<button class="btn btn-ghost btn-sm" data-loadgroup="' + ui.esc(g.id) + '">Cargar</button>' +
        '<button class="icon-btn" data-delgroup="' + ui.esc(g.id) + '" aria-label="Borrar grupo">' + B.icon('close') + '</button>' +
      '</div>';
    }).join('');

    const s = ui.render(
      top('Jugadores', { kicker: active + ' ' + plural(active, 'activo', 'activos') + ' de ' + store.maxPlayers, right: '<span class="top-spacer"></span>' }) +
      '<div class="grow stack">' +
        '<div class="player-add">' +
          '<input class="input" id="pname" placeholder="Nombre" maxlength="24" autocomplete="off" enterkeyhint="done">' +
          '<button class="btn btn-primary" id="add">Añadir</button>' +
        '</div>' +
        '<p class="note">Escribe un nombre y pulsa Añadir. Puedes desactivar a alguien sin borrarlo.</p>' +
        '<div class="list">' + (rows || '<p class="hint">Todavía no hay jugadores.</p>') + '</div>' +
        (players.length ? '<div class="actions-row"><button class="btn btn-ghost btn-sm" id="savegroup">Guardar grupo</button></div>' : '') +
        (groups ? '<div class="section-label"><h2>Grupos guardados</h2></div><div class="list">' + groups + '</div>' : '') +
      '</div>' +
      '<div class="actions">' +
        '<button class="btn btn-primary btn-wide" data-back ' + (active < 2 ? 'disabled' : '') + '>' + (active < 2 ? 'Faltan jugadores' : 'Listo, jugamos ' + active) + '</button>' +
      '</div>'
    );

    const input = s.querySelector('#pname');
    function add() {
      const name = input.value.trim();
      if (!name) return;
      if (!store.addPlayer(name)) return;
      ui.sfx('tap');
      refresh(function () { B.views.players(); });
      setTimeout(function () { const el = document.getElementById('pname'); if (el) el.focus(); }, 20);
    }
    s.querySelector('#add').addEventListener('click', add);
    input.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') { e.preventDefault(); add(); }
    });
    setTimeout(function () { input.focus(); }, 80);

    Array.prototype.forEach.call(s.querySelectorAll('[data-toggle]'), function (btn) {
      btn.addEventListener('click', function () {
        store.togglePlayer(btn.dataset.toggle);
        refresh(function () { B.views.players(); });
      });
    });

    Array.prototype.forEach.call(s.querySelectorAll('[data-del]'), function (btn) {
      btn.addEventListener('click', function () {
        store.removePlayer(btn.dataset.del);
        ui.haptic('light');
        refresh(function () { B.views.players(); });
      });
    });

    const saveBtn = s.querySelector('#savegroup');
    if (saveBtn) saveBtn.addEventListener('click', async function () {
      const name = await ui.ask({ title: 'Guardar grupo', body: 'Ponle un nombre para cargarlo cuando queráis.', placeholder: 'Pandilla, Familia…' });
      if (!name) return;
      store.groups.save(name);
      ui.toast('Grupo guardado');
      refresh(function () { B.views.players(); });
    });

    Array.prototype.forEach.call(s.querySelectorAll('[data-loadgroup]'), function (btn) {
      btn.addEventListener('click', function () {
        store.groups.load(btn.dataset.loadgroup);
        ui.toast('Grupo cargado');
        refresh(function () { B.views.players(); });
      });
    });

    Array.prototype.forEach.call(s.querySelectorAll('[data-delgroup]'), function (btn) {
      btn.addEventListener('click', async function () {
        const ok = await ui.confirm({ title: '¿Borrar este grupo?', body: 'No borra a los jugadores, solo la lista guardada.', ok: 'Borrar', danger: true });
        if (!ok) return;
        store.groups.remove(btn.dataset.delgroup);
        refresh(function () { B.views.players(); });
      });
    });
  };

  /* ---------- Ajustes del juego ---------- */

  function defaultsFor(meta) {
    const cfg = {};
    (meta.options || []).forEach(function (o) { cfg[o.key] = o.default; });
    cfg.level = meta.levels ? 'suave' : 'mixto';
    cfg.cat = '';
    return cfg;
  }

  B.views.setup = function (p) {
    const meta = B.games[p.id];
    if (!meta) { B.go('home', {}, { replace: true }); return; }
    if (!shop.isOpen(meta.id)) { B.go('unlock', { id: meta.id }, { replace: true }); return; }

    if (!setupCache[meta.id]) setupCache[meta.id] = defaultsFor(meta);
    const cfg = setupCache[meta.id];
    const players = activeCount();
    const counts = store.counts(meta.id);

    function chips(list, selected, key, allLabel) {
      return '<div class="chips">' +
        (allLabel ? '<button class="chip" data-cfg="' + key + ':" aria-pressed="' + (!selected) + '">' + ui.esc(allLabel) + '</button>' : '') +
        list.map(function (v) {
          return '<button class="chip" data-cfg="' + key + ':' + ui.esc(v.value) + '" aria-pressed="' + (String(selected) === String(v.value)) + '">' + ui.esc(v.label) + '</button>';
        }).join('') +
      '</div>';
    }

    const levels = (meta.levels || []).map(function (l) {
      return { value: l, label: l.charAt(0).toUpperCase() + l.slice(1) };
    });

    const cats = meta.categories ? store.categories(meta.id) : [];

    const optionBlocks = (meta.options || []).map(function (o) {
      if (o.type === 'info') return '';
      return '<div class="field"><label>' + ui.esc(o.label) + '</label>' +
        chips(o.values, cfg[o.key], 'opt:' + o.key) +
        '</div>';
    }).join('');

    const s = ui.render(
      '<header class="top"><button class="icon-btn" data-back aria-label="Volver">' + B.icon('back') + '</button></header>' +
      '<div class="grow stack">' +
        '<div class="setup-head">' + B.art(meta.id) +
          '<div><h1 class="display">' + ui.esc(meta.name) + '</h1>' +
          '<p class="hint">' + ui.esc(typeof meta.tagline === 'function' ? meta.tagline() : meta.tagline) + '</p></div>' +
        '</div>' +
        '<div class="card">' +
          '<div class="spread"><div><p class="eyebrow">Jugadores</p>' +
            '<p class="card-value">' + players + ' ' + plural(players, 'listo', 'listos') + '</p></div>' +
            '<button class="btn btn-ghost btn-sm" data-go="players">Editar</button>' +
          '</div>' +
          (players < meta.min ? '<p class="note warn-text">Necesitas al menos ' + meta.min + ' ' + plural(meta.min, 'jugador', 'jugadores') + '.</p>' : '') +
          (players > meta.max ? '<p class="note warn-text">Este juego admite hasta ' + meta.max + '. Desactiva a ' + (players - meta.max) + ' en Editar.</p>' : '') +
        '</div>' +

        (meta.levels ? '<div class="field"><label>Nivel</label>' + chips(levels, cfg.level, 'level') + '</div>' : '') +
        (cats.length ? '<div class="field"><label>Categoría</label>' + chips(cats.map(function (c) { return { value: c, label: c.charAt(0).toUpperCase() + c.slice(1) }; }), cfg.cat, 'cat', 'Todas') + '</div>' : '') +
        optionBlocks +

        '<div class="spread" style="padding:0 2px">' +
          '<p class="note">' + counts.total + ' ' + plural(counts.total, 'frase', 'frases') + ' en el banco' + (counts.suave ? ', ' + counts.suave + ' ' + plural(counts.suave, 'suave', 'suaves') + ', ' + counts.picante + ' ' + plural(counts.picante, 'picante', 'picantes') + ', ' + counts.extremo + ' ' + plural(counts.extremo, 'extrema', 'extremas') : '') + '</p>' +
          '<button class="btn btn-ghost btn-sm" id="rules">Reglas</button>' +
        '</div>' +
      '</div>' +
      '<div class="actions">' +
        '<button class="btn btn-primary btn-wide" id="start" ' + (players < meta.min || players > meta.max ? 'disabled' : '') + '>Empezar</button>' +
      '</div>'
    );

    Array.prototype.forEach.call(s.querySelectorAll('[data-cfg]'), function (btn) {
      btn.addEventListener('click', function () {
        const raw = btn.dataset.cfg;
        const i = raw.indexOf(':');
        const key = raw.slice(0, i);
        const value = raw.slice(i + 1);
        if (key === 'level' || key === 'cat') cfg[key] = value;
        else {
          const realKey = key.slice(4);
          const opt = (meta.options || []).find(function (o) { return o.key === realKey; });
          let chosen = value;
          if (opt) {
            const found = opt.values.find(function (v) { return String(v.value) === String(value); });
            if (found) chosen = found.value;
          }
          cfg[realKey] = chosen;
        }
        ui.sfx('tap');
        ui.haptic('light');
        B.views.setup(p);
      });
    });

    s.querySelector('#rules').addEventListener('click', function () {
      const desc = typeof meta.description === 'function' ? meta.description() : (meta.description || (typeof meta.tagline === 'function' ? meta.tagline() : meta.tagline));
      const rules = typeof meta.rules === 'function' ? meta.rules() : (meta.rules || []);
      ui.info({
        title: meta.name,
        html: '<p>' + ui.esc(desc) + '</p>' +
          '<p><b>Jugadores:</b> ' + meta.min + ' a ' + meta.max + '</p>' +
          '<ul>' + rules.map(function (r) { return '<li>' + ui.esc(r) + '</li>'; }).join('') + '</ul>' +
          '<p>Alternativa sin alcohol disponible en Ajustes.</p>'
      });
    });

    s.querySelector('#start').addEventListener('click', function () {
      B.go('play', { id: meta.id, level: cfg.level, config: Object.assign({}, cfg), fresh: true });
    });
  };

  /* ---------- Partida ---------- */

  B.views.play = function (p) {
    const meta = B.games[p.id];
    if (!meta) { B.go('home', {}, { replace: true }); return; }

    const session = store.session;
    const resuming = !!(session && session.game === p.id && !p.fresh);
    // solo se mira al empezar: si el tiempo se acaba a media partida, no se corta
    if (!shop.isOpen(meta.id)) { B.go('unlock', { id: meta.id, next: resuming ? 'play' : 'setup' }, { replace: true }); return; }
    const level = resuming ? session.level : (p.level || 'mixto');
    const config = resuming ? (session.config || {}) : (p.config || {});

    if (activeCount() < meta.min || activeCount() > meta.max) {
      ui.toast(activeCount() < meta.min ? 'Faltan jugadores' : 'Máximo ' + meta.max + ' jugadores en este juego');
      B.go('setup', { id: meta.id }, { replace: true });
      return;
    }

    if (!resuming) store.startSession({ game: meta.id, level: level, config: config });
    else store.updateSession({ game: meta.id });

    const myEpoch = B.epoch;

    const host = {
      id: meta.id,
      meta: meta,
      players: store.activePlayers(),
      level: level,
      config: config,
      alive: function () {
        return myEpoch === B.epoch && B.current && B.current.name === 'play';
      },
      save: function (extra) {
        store.updateSession(Object.assign({ game: meta.id, level: level, config: config }, extra || {}));
      },
      finish: function () {
        store.endSession();
        B.go('summary', {}, { replace: true });
      },
      home: function () {
        store.endSession();
        B.go('home', {}, { replace: true });
      },
      replay: function () {
        B.go('play', { id: meta.id, level: level, config: config, fresh: true }, { replace: true });
      },
      next: function (id) {
        store.endSession();
        B.go('play', { id: id, config: {} }, { replace: true });
      }
    };

    B.exitGame = async function () {
      const ok = await ui.confirm({
        title: '¿Salir de la partida?',
        body: 'La partida se queda en pausa y puedes retomarla desde Inicio.',
        ok: 'Salir',
        cancel: 'Seguir jugando'
      });
      if (!ok) return;
      B.go('home', {}, { replace: true });
    };

    Promise.resolve()
      .then(function () { return meta.play(host); })
      .catch(function (err) {
        console.error('[Brindis]', err);
        if (!host.alive()) return;
        ui.toast('Ha fallado algo. Vuelve a intentarlo.');
        B.go('home');
      });
  };

  /* ---------- Resumen de la noche ---------- */

  B.views.summary = function () {
    const night = store.data.stats.night;
    // con empate salen todos los empatados, no uno cualquiera
    function best(obj) {
      const keys = Object.keys(obj || {});
      const max = Math.max.apply(null, [0].concat(keys.map(function (k) { return obj[k]; })));
      if (!max) return null;
      const tied = keys.filter(function (k) { return obj[k] === max; });
      return { name: tied.length > 3 ? 'Empate de ' + tied.length : tied.join(', ').replace(/, ([^,]*)$/, ' y $1'), count: max };
    }
    const voted = best(night.votes);
    const wheel = best(night.wheel);
    const escape = best(night.impostorEscapes);
    const lie = best(night.lieWins);
    const played = Object.keys(night.games).filter(function (id) { return B.games[id]; })
      .sort(function (a, b) { return night.games[b] - night.games[a]; });

    const cards = [];
    if (voted) cards.push(['probable', 'El más votado', voted.name, voted.count + ' ' + plural(voted.count, 'voto', 'votos') + ' en ¿Quién es más probable?']);
    if (wheel) cards.push(['ruleta-jugadores', 'El más elegido por la ruleta', wheel.name, wheel.count + ' ' + plural(wheel.count, 'vez', 'veces')]);
    if (escape) cards.push(['impostor', 'El impostor más hábil', escape.name, escape.count + ' ' + plural(escape.count, 'vez', 'veces') + ' sin ser descubierto']);
    if (lie) cards.push(['mentiroso', 'El mejor mentiroso', lie.name, lie.count + ' ' + plural(lie.count, 'mentira', 'mentiras') + ' que colaron']);

    const s = ui.render(
      top('Resumen de la noche', { kicker: 'Sin contar tragos, solo momentos' }) +
      '<div class="grow stack">' +
        (cards.length ? cards.map(function (c) {
          return '<div class="award">' + B.badge(c[0]) +
            '<div><p class="eyebrow">' + ui.esc(c[1]) + '</p>' +
            '<p class="award-name">' + ui.esc(c[2]) + '</p>' +
            '<p class="note">' + ui.esc(c[3]) + '</p></div>' +
          '</div>';
        }).join('') : '') +
        (played.length
          ? '<div class="card"><h2 class="group-title">Lo que habéis jugado</h2><div class="list">' + played.map(function (id) {
              return '<div class="row-item is-static">' + B.badge(id) +
                '<div class="row-main"><p class="row-title">' + ui.esc(gameName(id)) + '</p></div>' +
                '<span class="muted">' + night.games[id] + ' ' + plural(night.games[id], 'ronda', 'rondas') + '</span></div>';
            }).join('') + '</div></div>'
          : '<p class="hint">Todavía no habéis jugado esta noche. Elige un juego y vuelve aquí cuando quieras.</p>') +
        '<p class="note">Brindis no cuenta tragos ni compara consumo.</p>' +
      '</div>' +
      '<div class="actions">' +
        '<button class="btn btn-primary btn-wide" data-go="home">Volver a los juegos</button>' +
        '<button class="btn btn-ghost btn-wide" id="reset-night">Empezar una noche nueva</button>' +
      '</div>'
    );

    s.querySelector('#reset-night').addEventListener('click', async function () {
      const ok = await ui.confirm({ title: '¿Empezar de cero?', body: 'Se borran las estadísticas de esta noche. Los jugadores y el contenido se mantienen.', ok: 'Nueva noche' });
      if (!ok) return;
      store.resetNight();
      ui.toast('Noche reiniciada');
      B.go('home');
    });
  };

  /* ---------- Ajustes ---------- */

  function switchRow(key, label, sub) {
    return '<div class="setting-row">' +
      '<div class="lbl"><b>' + ui.esc(label) + '</b>' + (sub ? '<span>' + ui.esc(sub) + '</span>' : '') + '</div>' +
      '<button class="switch" role="switch" aria-checked="' + !!store.settings[key] + '" aria-label="' + ui.esc(label) + '" data-toggle="' + key + '"><i></i></button>' +
    '</div>';
  }

  function seg(key, options) {
    return '<div class="seg">' + options.map(function (o) {
      return '<button data-seg="' + key + ':' + o.value + '" aria-pressed="' + (String(store.settings[key]) === String(o.value)) + '">' + ui.esc(o.label) + '</button>';
    }).join('') + '</div>';
  }

  B.views.settings = function () {
    const s = ui.render(
      top('Ajustes', { kicker: 'Todo se guarda en este móvil' }) +
      '<div class="grow stack">' +
        '<div class="card">' +
          '<p class="group-title">Apariencia</p>' +
          '<div class="setting-row"><div class="lbl"><b>Tema</b><span>Oscuro para ambientes con poca luz</span></div>' +
            seg('theme', [{ value: 'dark', label: 'Oscuro' }, { value: 'light', label: 'Claro' }]) + '</div>' +
          '<div class="setting-row"><div class="lbl"><b>Tamaño de letra</b><span>Se aplica a toda la app</span></div>' +
            seg('textSize', [{ value: 'm', label: 'M' }, { value: 'l', label: 'G' }, { value: 'xl', label: 'XL' }]) + '</div>' +
        '</div>' +

        '<div class="card">' +
          '<p class="group-title">Partida</p>' +
          '<div class="setting-row"><div class="lbl"><b>Castigo</b><span>Cambia “bebe” por agua o reto</span></div>' +
            seg('drinkMode', [{ value: 'drink', label: 'Beber' }, { value: 'agua', label: 'Agua' }, { value: 'reto', label: 'Reto' }]) + '</div>' +
          switchRow('sound', 'Sonido', 'Tics, aciertos y explosión') +
          switchRow('haptics', 'Vibración', 'Avisos suaves al tocar y votar') +
        '</div>' +

        '<div class="card">' +
          '<p class="group-title">Datos</p>' +
          '<button class="row-item" data-go="custom"><div class="row-main"><p class="row-title">Frases propias</p>' +
            '<p class="row-sub">' + store.data.customItems.length + ' ' + plural(store.data.customItems.length, 'guardada', 'guardadas') + '</p></div><span class="muted">' + B.icon('next') + '</span></button>' +
          '<button class="row-item" data-go="library"><div class="row-main"><p class="row-title">Favoritas y descartadas</p>' +
            '<p class="row-sub">' + store.data.favorites.length + ' ' + plural(store.data.favorites.length, 'favorita', 'favoritas') + ', ' + store.data.reported.length + ' ' + plural(store.data.reported.length, 'descartada', 'descartadas') + '</p></div><span class="muted">' + B.icon('next') + '</span></button>' +
          '<button class="row-item" data-go="backup"><div class="row-main"><p class="row-title">Copia de seguridad</p>' +
            '<p class="row-sub">Exportar o importar grupos y frases</p></div><span class="muted">' + B.icon('next') + '</span></button>' +
        '</div>' +

        '<div class="card">' +
          '<p class="group-title">Brindis</p>' +
          '<button class="row-item" data-go="premium"><div class="row-main"><p class="row-title">' + (shop.isPremium() ? 'Brindis completo' : 'Desbloquear juegos') + '</p>' +
            '<p class="row-sub">' + (shop.isPremium() ? 'Todos los juegos abiertos' : 'Pago único o anuncios') + '</p></div><span class="muted">' + B.icon('next') + '</span></button>' +
          (shop.isNative() ? '<button class="row-item" id="ad-privacy"><div class="row-main"><p class="row-title">Privacidad de los anuncios</p>' +
            '<p class="row-sub">Cambia lo que aceptaste</p></div><span class="muted">' + B.icon('next') + '</span></button>' : '') +
          '<button class="row-item" id="privacy"><div class="row-main"><p class="row-title">Privacidad y +18</p>' +
            '<p class="row-sub">Tus datos se quedan en el móvil</p></div><span class="muted">' + B.icon('next') + '</span></button>' +
          '<button class="row-item" id="reset"><div class="row-main"><p class="row-title danger-text">Borrar todos los datos</p>' +
            '<p class="row-sub">Jugadores, grupos, frases y ajustes</p></div><span class="muted">' + B.icon('next') + '</span></button>' +
        '</div>' +
        '<p class="foot-note">Brindis 1.0. Hecho para jugar en un solo móvil.<br>Solo los anuncios necesitan internet.</p>' +
      '</div>'
    );

    function apply() {
      refresh(function () { B.views.settings(); });
    }

    Array.prototype.forEach.call(s.querySelectorAll('[data-toggle]'), function (btn) {
      btn.addEventListener('click', function () {
        store.setSetting(btn.dataset.toggle, !store.settings[btn.dataset.toggle]);
        ui.haptic('light');
        apply();
      });
    });

    Array.prototype.forEach.call(s.querySelectorAll('[data-seg]'), function (btn) {
      btn.addEventListener('click', function () {
        const raw = btn.dataset.seg;
        const i = raw.indexOf(':');
        store.setSetting(raw.slice(0, i), raw.slice(i + 1));
        ui.sfx('tap');
        apply();
      });
    });

    s.querySelector('#privacy').addEventListener('click', function () {
      ui.info({
        title: 'Privacidad y consumo responsable',
        html:
          '<p>Brindis no tiene cuentas ni servidores. Los nombres, grupos, frases propias y estadísticas se guardan solo en este móvil y se borran si desinstalas la app.</p>' +
          '<p>Si decides ver un anuncio para abrir un juego, lo sirve Google AdMob, que recibe datos técnicos de tu móvil como la dirección IP. Pedimos anuncios no personalizados. Si no ves anuncios, Brindis no los carga.</p>' +
          '<p>El juego es para mayores de 18 años. Cada persona decide cuánto bebe: hay un ajuste para cambiar cada castigo por agua o por un reto.</p>' +
          '<p>Ningún reto pide beber de golpe ni conducir. Si alguien no quiere beber, puede pasar sin penalización.</p>' +
          '<p>Política de privacidad completa pendiente de publicar antes del lanzamiento.</p>'
      });
    });

    const adPrivacy = s.querySelector('#ad-privacy');
    if (adPrivacy) adPrivacy.addEventListener('click', function () {
      shop.adPrivacy().catch(function () { ui.toast('Ahora mismo no hay nada que configurar'); });
    });

    s.querySelector('#reset').addEventListener('click', async function () {
      const ok = await ui.confirm({
        title: '¿Borrar todos los datos?',
        body: 'Se pierden jugadores, grupos, frases propias, favoritas y ajustes. No se puede deshacer.',
        ok: 'Borrar todo',
        danger: true
      });
      if (!ok) return;
      store.resetAll();
      Object.keys(setupCache).forEach(function (k) { delete setupCache[k]; });
      ui.toast('Datos borrados');
      B.go('age', {}, { replace: true });
    });
  };

  function buyLabel() {
    return 'Desbloquear todo' + (shop.price() ? ' por ' + ui.esc(shop.price()) : '');
  }

  async function purchase(btn) {
    btn.disabled = true;
    const res = await shop.buy();
    btn.disabled = false;
    if (res === 'ok') ui.toast('Todos los juegos desbloqueados');
    else if (res === 'pending') ui.toast('Pago pendiente. Se abrirá todo cuando se confirme.', 3500);
    else if (res === 'cancel') ui.toast('No se ha completado la compra');
    return res === 'ok';
  }

  // sale de un juego bloqueado: p.next es a dónde se vuelve al desbloquearlo
  B.views.unlock = function (p) {
    const meta = B.games[p.id];
    if (!meta || shop.isOpen(p.id)) { B.go(meta ? 'setup' : 'home', { id: p.id }, { replace: true }); return; }
    const seen = shop.adsSeen(p.id);
    const total = shop.adsNeeded;

    const s = ui.render(
      '<header class="top"><button class="icon-btn" data-back aria-label="Volver">' + B.icon('back') + '</button></header>' +
      '<div class="grow stack">' +
        '<div class="setup-head">' + B.art(meta.id) +
          '<div><h1 class="display">' + ui.esc(meta.name) + '</h1>' +
          '<p class="hint">' + ui.esc(meta.tagline) + '</p></div>' +
        '</div>' +
        '<p class="hint">' + ui.esc(meta.description) + '</p>' +
        '<div class="card offer">' +
          '<h2 class="group-title">Juega 2 horas gratis</h2>' +
          '<p class="note">Mira ' + total + ' anuncios y ' + ui.esc(meta.name) + ' se abre durante 2 horas. Necesitas internet.</p>' +
          '<div class="ad-steps" role="img" aria-label="' + seen + ' de ' + total + ' anuncios vistos">' +
            Array.from({ length: total }, function (_, i) { return '<i class="' + (i < seen ? 'done' : '') + '"></i>'; }).join('') +
          '</div>' +
          '<button class="btn btn-wide ' + (shop.canBuy() ? '' : 'btn-primary') + '" data-ad>Ver anuncio ' + (seen + 1) + ' de ' + total + '</button>' +
        '</div>' +
        (shop.canBuy() ? '<div class="card offer">' +
          '<h2 class="group-title">Todos los juegos, para siempre</h2>' +
          '<p class="note">Un solo pago abre los ' + gameList().filter(function (g) { return shop.isExtra(g.id); }).length + ' juegos extra. Sin suscripción y sin ver anuncios.</p>' +
          '<button class="btn btn-primary btn-wide" data-buy>' + buyLabel() + '</button>' +
        '</div>' : '') +
      '</div>'
    );

    const here = B.epoch;
    // el precio llega de la tienda un instante después
    shop.load().then(function (changed) {
      if (changed && here === B.epoch && !s.querySelector('[data-ad]').disabled) refresh(function () { B.views.unlock(p); });
    });
    function enter() {
      if (here !== B.epoch) return;
      ui.sfx('win');
      if (p.next === 'play' && store.session && store.session.game === p.id) B.go('play', { id: p.id }, { replace: true });
      else B.go('setup', { id: p.id }, { replace: true });
    }

    const adBtn = s.querySelector('[data-ad]');
    adBtn.addEventListener('click', async function () {
      adBtn.disabled = true;
      adBtn.textContent = 'Cargando anuncio…';
      const res = await shop.watchAd(p.id);
      if (res === 'open') { ui.toast(meta.name + ' abierto durante 2 horas'); enter(); return; }
      if (here !== B.epoch) return;
      if (res === 'one') ui.toast('Uno más y listo');
      else if (res === 'closed') ui.toast('Hay que ver el anuncio entero para que cuente');
      else if (res === 'error') ui.toast('No se pudo cargar el anuncio. Revisa tu conexión y prueba otra vez.', 3500);
      refresh(function () { B.views.unlock(p); });
    });

    const buyBtn = s.querySelector('[data-buy]');
    if (buyBtn) buyBtn.addEventListener('click', async function () {
      if (await purchase(buyBtn)) enter();
    });
  };

  B.views.premium = function () {
    const premium = shop.isPremium();
    const here = B.epoch;
    function rows(list) {
      return '<div class="list">' + list.map(function (g) {
        const state = !shop.isExtra(g.id) ? '' : premium ? 'Abierto' : shop.isOpen(g.id) ? shop.remainingText(g.id) : B.icon('lock');
        return '<button class="row-item" data-game="' + g.id + '">' + B.badge(g.id) +
          '<div class="row-main"><p class="row-title">' + ui.esc(g.name) + '</p></div>' +
          '<span class="muted">' + state + '</span></button>';
      }).join('') + '</div>';
    }
    const free = gameList().filter(function (g) { return !shop.isExtra(g.id); });
    const extra = gameList().filter(function (g) { return shop.isExtra(g.id); });

    const s = ui.render(
      top(premium ? 'Brindis completo' : 'Desbloquear juegos') +
      '<div class="grow stack">' +
        '<div class="stack" style="gap:8px"><h2 class="display">' + (premium ? 'Ya tienes todos los juegos' : 'Todos los juegos, para siempre') + '</h2>' +
        '<p class="hint">' + (premium ? 'Gracias por apoyar Brindis. No verás ningún anuncio.' : 'Un solo pago, sin suscripción y sin ver anuncios. O abre un juego durante 2 horas viendo ' + shop.adsNeeded + ' anuncios.') + '</p></div>' +
        '<div class="card"><h2 class="group-title">Juegos extra</h2>' + rows(extra) + '</div>' +
        '<div class="card"><h2 class="group-title">Siempre gratis</h2>' + rows(free) + '</div>' +
      '</div>' +
      '<div class="actions">' +
        (premium ? '' : shop.canBuy()
          ? '<button class="btn btn-primary btn-wide" data-buy>' + buyLabel() + '</button>'
          : '<p class="note">La compra todavía no está disponible. Mientras tanto puedes abrir los juegos con anuncios.</p>') +
        (premium ? '' : '<button class="btn btn-wide" data-restore>Restaurar compra</button>') +
        (shop.testMode() && (premium || extra.some(function (g) { return shop.isOpen(g.id); }))
          ? '<button class="btn btn-wide" data-undo>Volver a bloquear (solo en pruebas)</button>' : '') +
      '</div>'
    );

    const buyBtn = s.querySelector('[data-buy]');
    if (buyBtn) buyBtn.addEventListener('click', async function () {
      if (!await purchase(buyBtn)) return;
      ui.sfx('win');
      if (here === B.epoch) B.views.premium();
    });
    const restoreBtn = s.querySelector('[data-restore]');
    if (restoreBtn) restoreBtn.addEventListener('click', async function () {
      restoreBtn.disabled = true;
      const ok = await shop.restore();
      restoreBtn.disabled = false;
      ui.toast(ok ? 'Compra restaurada' : 'No encontramos ninguna compra en esta cuenta');
      if (ok && here === B.epoch) B.views.premium();
    });
    shop.load().then(function (changed) {
      if (changed && here === B.epoch) refresh(function () { B.views.premium(); });
    });
    const undo = s.querySelector('[data-undo]');
    if (undo) undo.addEventListener('click', function () { shop.undoTest(); B.views.premium(); });
  };

  /* ---------- Copia de seguridad ---------- */

  B.views.backup = function () {
    const s = ui.render(
      top('Copia de seguridad', { kicker: 'Para cambiar de móvil sin perder nada' }) +
      '<div class="grow stack">' +
        '<div class="card">' +
          '<p class="group-title">Exportar</p>' +
          '<p class="note">Guarda un archivo con tus grupos, frases propias y ajustes. No incluye datos de otras apps.</p>' +
          '<div class="actions">' +
            '<button class="btn btn-primary btn-wide" id="export">Guardar copia</button>' +
            '<button class="btn btn-ghost btn-wide" id="copy">Copiar al portapapeles</button>' +
          '</div>' +
        '</div>' +
        '<div class="card">' +
          '<p class="group-title">Importar</p>' +
          '<p class="note">Elige un archivo de copia de Brindis. Se añade a lo que ya tienes, no se borra nada.</p>' +
          '<input type="file" id="file" accept="application/json,.json" class="input file-input" aria-label="Archivo de copia">' +
        '</div>' +
        '<p class="note">En el móvil, el archivo se puede guardar en Descargas o compartir por correo.</p>' +
      '</div>'
    );

    function copyPayload() {
      return JSON.stringify(store.exportPayload(), null, 2);
    }

    s.querySelector('#export').addEventListener('click', async function () {
      const d = new Date();
      const stamp = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
      const name = 'brindis-copia-' + stamp + '.json';
      const cap = window.Capacitor;
      try {
        if (cap && cap.isNativePlatform && cap.isNativePlatform()) {
          // el WebView no descarga archivos: se usa el menú de compartir del sistema
          const file = await cap.Plugins.Filesystem.writeFile({ path: name, data: copyPayload(), directory: 'CACHE', encoding: 'utf8' });
          await cap.Plugins.Share.share({ title: 'Copia de Brindis', files: [file.uri] });
          return;
        }
        const url = URL.createObjectURL(new Blob([copyPayload()], { type: 'application/json' }));
        const a = document.createElement('a');
        a.href = url;
        a.download = name;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
        ui.toast('Copia generada');
      } catch (e) {
        if (/cancel/i.test(String(e && e.message))) return;
        ui.toast('No se pudo guardar. Usa copiar.');
      }
    });

    s.querySelector('#copy').addEventListener('click', async function () {
      try {
        await navigator.clipboard.writeText(copyPayload());
        ui.toast('Copia en el portapapeles');
      } catch (e) {
        ui.toast('El portapapeles no está disponible');
      }
    });

    s.querySelector('#file').addEventListener('change', async function (e) {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      if (file.size > 2 * 1024 * 1024) { ui.toast('El archivo es demasiado grande'); return; }
      const text = await file.text();
      const res = store.importPayload(text);
      ui.toast(res.ok ? 'Copia importada' : res.error);
      if (res.ok) B.views.backup();
    });
  };

  /* ---------- Frases propias ---------- */

  B.views.custom = function () {
    const games = gameList().filter(function (g) { return store.allowsCustom(g.id); });
    const current = B.customGame || 'nunca';
    const meta = B.games[current];
    const levels = (meta.levels || ['mixto']);
    const level = B.customLevel && levels.indexOf(B.customLevel) !== -1 ? B.customLevel : levels[0];
    const kind = B.customKind === 'reto' ? 'reto' : 'verdad';
    const items = store.custom(current);

    const s = ui.render(
      top('Frases propias', { kicker: 'Se guardan en este móvil' }) +
      '<div class="grow stack">' +
        '<div class="field"><label>Juego</label><div class="chips">' +
          games.map(function (g) {
            return '<button class="chip" data-cgame="' + g.id + '" aria-pressed="' + (g.id === current) + '">' + ui.esc(g.name) + '</button>';
          }).join('') +
        '</div></div>' +
        (levels.length > 1 ? '<div class="field"><label>Nivel</label><div class="chips">' +
          levels.map(function (l) {
            return '<button class="chip" data-clevel="' + l + '" aria-pressed="' + (l === level) + '">' + ui.esc(l.charAt(0).toUpperCase() + l.slice(1)) + '</button>';
          }).join('') + '</div></div>' : '') +
        (current === 'verdadorreto' ? '<div class="field"><label>Tipo</label><div class="chips">' +
          ['verdad', 'reto'].map(function (k) {
            return '<button class="chip" data-ckind="' + k + '" aria-pressed="' + (k === kind) + '">' + (k === 'verdad' ? 'Verdad' : 'Reto') + '</button>';
          }).join('') + '</div></div>' : '') +
        '<div class="field"><label for="ctext">Nueva frase' + (current === 'preferirias' ? ' (separa las dos opciones con |)' : '') + '</label>' +
          '<textarea class="input" id="ctext" maxlength="140" placeholder="' + ui.esc(current === 'preferirias' ? 'Opción A|Opción B' : 'Escribe aquí…') + '"></textarea>' +
          '<button class="btn btn-primary btn-wide" id="cadd">Añadir frase</button>' +
        '</div>' +
        '<div class="section-label"><h2>Tus frases</h2><span class="small muted">' + items.length + '</span></div>' +
        (items.length ? '<div class="list">' + items.map(function (i) {
          return '<div class="row-item is-static">' +
            '<div class="row-main"><p class="row-title">' + ui.esc(i.text) + '</p>' +
            '<p class="row-sub">' + ui.esc(i.level) + '</p></div>' +
            '<button class="icon-btn" data-delc="' + ui.esc(i.id) + '" aria-label="Borrar frase">' + B.icon('close') + '</button>' +
          '</div>';
        }).join('') + '</div>' : '<p class="note">Todavía no has añadido frases a este juego.</p>') +
      '</div>'
    );

    Array.prototype.forEach.call(s.querySelectorAll('[data-cgame]'), function (btn) {
      btn.addEventListener('click', function () {
        B.customGame = btn.dataset.cgame;
        B.customLevel = null;
        B.views.custom();
      });
    });
    Array.prototype.forEach.call(s.querySelectorAll('[data-clevel]'), function (btn) {
      btn.addEventListener('click', function () {
        B.customLevel = btn.dataset.clevel;
        B.views.custom();
      });
    });
    Array.prototype.forEach.call(s.querySelectorAll('[data-ckind]'), function (btn) {
      btn.addEventListener('click', function () {
        B.customKind = btn.dataset.ckind;
        B.views.custom();
      });
    });
    s.querySelector('#cadd').addEventListener('click', function () {
      const box = s.querySelector('#ctext');
      const text = box.value.trim();
      if (!text) return;
      const added = store.addCustom({
        game: current,
        level: levels.length > 1 ? level : 'mixto',
        cat: current === 'verdadorreto' ? kind : '',
        text: text
      });
      if (!added) {
        ui.toast(current === 'preferirias' ? 'Escribe dos opciones separadas por |' : 'No se pudo añadir');
        return;
      }
      ui.toast('Frase añadida');
      ui.sfx('ok');
      B.views.custom();
    });
    Array.prototype.forEach.call(s.querySelectorAll('[data-delc]'), function (btn) {
      btn.addEventListener('click', function () {
        store.removeCustom(btn.dataset.delc);
        B.views.custom();
      });
    });
  };

  /* ---------- Favoritas y reportadas ---------- */

  B.views.library = function () {
    function findItem(id) {
      const games = ['impostor', 'nunca', 'probable', 'verdadorreto', 'preferirias', 'mentiroso', 'confesionario', 'rey', 'ruleta-trago', 'ruleta-jugadores', 'patata', 'categorias', 'tabu', 'dados'];
      const custom = store.data.customItems.find(function (i) { return i.id === id; });
      if (custom) return Object.assign({ from: custom.game }, custom);
      for (const g of games) {
        const found = store.content(g).find(function (i) { return i.id === id; });
        if (found) return Object.assign({ from: g }, found);
      }
      return null;
    }
    const favs = store.data.favorites.map(findItem).filter(Boolean);
    const reps = store.data.reported.map(findItem).filter(Boolean);

    function rows(list, kind) {
      if (!list.length) return '<p class="note">Nada por aquí todavía.</p>';
      return '<div class="list">' + list.map(function (i) {
        return '<div class="row-item is-static">' +
          '<div class="row-main"><p class="row-title">' + ui.esc(i.text) + '</p>' +
          '<p class="row-sub">' + ui.esc(gameName(i.from)) + '</p></div>' +
          (kind === 'fav'
            ? '<button class="icon-btn" data-unfav="' + ui.esc(i.id) + '" aria-label="Quitar de favoritas">' + B.icon('star', true) + '</button>'
            : '<button class="btn btn-ghost btn-sm" data-unrep="' + ui.esc(i.id) + '">Restaurar</button>') +
        '</div>';
      }).join('') + '</div>';
    }

    const s = ui.render(
      top('Favoritas y descartadas', { kicker: 'Tu contenido, a tu manera' }) +
      '<div class="grow stack">' +
        '<div class="section-label"><h2>Favoritas: salen más</h2></div>' + rows(favs, 'fav') +
        '<div class="section-label"><h2>Descartadas: no salen</h2></div>' + rows(reps, 'rep') +
        '<p class="note">Las favoritas tienen más probabilidades de aparecer. Las descartadas se quedan fuera hasta que las restaures.</p>' +
      '</div>'
    );

    Array.prototype.forEach.call(s.querySelectorAll('[data-unfav]'), function (btn) {
      btn.addEventListener('click', function () {
        store.toggleFavorite(btn.dataset.unfav);
        B.views.library();
      });
    });
    Array.prototype.forEach.call(s.querySelectorAll('[data-unrep]'), function (btn) {
      btn.addEventListener('click', function () {
        store.unreport(btn.dataset.unrep);
        B.views.library();
      });
    });
  };

  /* ---------- Delegación global ---------- */

  document.addEventListener('click', function (e) {
    const exit = e.target.closest('[data-exit]');
    if (exit) {
      e.preventDefault();
      if (B.exitGame) B.exitGame();
      else B.back();
      return;
    }
    const back = e.target.closest('[data-back]');
    if (back && !back.disabled) {
      e.preventDefault();
      B.back();
      return;
    }
    const go = e.target.closest('[data-go]');
    if (go) {
      e.preventDefault();
      B.go(go.dataset.go);
      return;
    }
    const game = e.target.closest('[data-game]');
    if (game) {
      e.preventDefault();
      B.go('setup', { id: game.dataset.game });
    }
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      if (ui.dismissSheet()) return;
      if (B.exitGame) B.exitGame();
      else B.back();
    }
  });

  try {
    const App = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.App;
    if (App && App.addListener) {
      App.addListener('backButton', function () {
        if (ui.dismissSheet()) return;
        if (B.exitGame) return B.exitGame();
        if (B.stack.length > 1) return B.back();
        App.exitApp();
      });
    }
  } catch (e) { /* navegador */ }

  /* ---------- Arranque ---------- */

  store.applySettings();
  B.stack = [{ name: store.settings.ageConfirmed ? 'home' : 'age', params: {} }];
  draw();

  // recupera la compra tras reinstalar y completa los pagos que estaban pendientes
  const had = shop.isPremium();
  shop.sync().then(function (ok) {
    if (ok && !had && B.current.name === 'home') refresh(function () { B.views.home(); });
  });
})();
