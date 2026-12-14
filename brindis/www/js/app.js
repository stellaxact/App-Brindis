/* Brindis — enrutador y pantallas base. */
(function () {
  const B = window.B;
  const store = B.store;
  const ui = B.ui;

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
        (opts.noBack ? '<span class="top-spacer"></span>' : '<button class="icon-btn" data-back aria-label="Volver">‹</button>') +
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
    if (opts.replace) B.stack[B.stack.length - 1] = entry;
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
    const entry = B.stack[B.stack.length - 1];
    B.current = entry;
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
      '<div class="grow center" style="justify-content:center">' +
        '<div class="age-badge">18+</div>' +
        '<h1 class="display">Juegos para<br>brindar</h1>' +
        '<p class="hint" style="margin-top:14px">Un solo móvil, hasta 30 amigos y 14 juegos. Sin internet, sin cuentas y sin anuncios.</p>' +
        '<div class="check-line" style="margin-top:24px;width:100%">' +
          '<input type="checkbox" id="age-ok">' +
          '<label for="age-ok" class="small">Confirmo que soy mayor de 18 años y que beberé con moderación. Alterna siempre con agua.</label>' +
        '</div>' +
      '</div>' +
      '<div class="actions">' +
        '<button class="btn btn-primary btn-wide" data-continue disabled>Entrar</button>' +
        '<p class="foot-note" style="margin-top:6px">Si no quieres beber, puedes cambiar cada castigo por agua o por un reto en Ajustes.</p>' +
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
    const avatars = players.slice(0, 4).map(function (p) {
      return '<span class="avatar">' + ui.esc(p.slice(0, 1).toUpperCase()) + '</span>';
    }).join('');

    const sessionCard = session ? (
      '<div class="card" style="margin-bottom:16px;border-color:rgba(255,181,71,.45)">' +
        '<p class="eyebrow">Partida en pausa</p>' +
        '<p style="margin-top:6px;font-weight:700;font-size:1.05rem">' + ui.esc(gameName(session.game)) + '</p>' +
        '<p class="small muted" style="margin-top:2px">' + ui.esc(session.level && session.level !== 'mixto' ? 'Nivel ' + session.level : 'Continuar donde lo dejasteis') + '</p>' +
        '<p class="note" style="margin-top:6px">La ronda en curso empieza de nuevo; el nivel y los jugadores se mantienen.</p>' +
        '<div class="actions-row" style="margin-top:14px">' +
          '<button class="btn btn-primary btn-sm" data-resume>Retomar</button>' +
          '<button class="btn btn-ghost btn-sm" data-discard>Descartar</button>' +
        '</div>' +
      '</div>'
    ) : '';

    const cards = gameList().map(function (g) {
      return '<button class="game-card" data-game="' + g.id + '" style="--accent:' + g.accent + '">' +
        '<span class="emoji">' + g.emoji + '</span>' +
        '<span class="name">' + ui.esc(g.name) + '</span>' +
        '<span class="tag">' + ui.esc(typeof g.tagline === 'function' ? g.tagline() : g.tagline) + '</span>' +
        '<span class="pips"><i class="pip"></i><i class="pip"></i><i class="pip"></i></span>' +
      '</button>';
    }).join('');

    const s = ui.render(
      '<header class="home-head">' +
        '<div class="brand">' +
          '<div class="brand-mark">B</div>' +
          '<div><p class="brand-name">Brindis</p><p class="brand-sub">14 juegos · un móvil</p></div>' +
        '</div>' +
        '<button class="icon-btn" data-go="settings" aria-label="Ajustes">⚙</button>' +
      '</header>' +

      (players.length ? (
        '<button class="players-strip" data-go="players">' +
          '<span class="avatar-stack">' + avatars + '</span>' +
          '<span class="who"><b>' + players.length + ' ' + plural(players.length, 'jugador listo', 'jugadores listos') + '</b>' +
          '<span>' + ui.esc(players.slice(0, 3).join(', ')) + (players.length > 3 ? ' y más' : '') + '</span></span>' +
          '<span class="muted">Editar ›</span>' +
        '</button>'
      ) : (
        '<button class="players-strip" data-go="players" style="border-color:rgba(255,181,71,.5)">' +
          '<span class="avatar-stack"><span class="avatar">+</span></span>' +
          '<span class="who"><b>Añade a los jugadores</b><span>Escribe los nombres y a jugar</span></span>' +
          '<span class="muted">›</span>' +
        '</button>'
      )) +

      sessionCard +

      '<div class="section-label"><h2>Juegos</h2><span class="small muted">' + gameList().length + '</span></div>' +
      '<div class="grid-games">' + cards + '</div>' +

      '<p class="foot-note">Solo para mayores de 18. Bebe con moderación.<br>Sin anuncios · Sin cuentas · Funciona sin internet</p>'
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
        '<button class="switch" role="switch" aria-pressed="' + on + '" aria-label="Activar o desactivar" data-toggle="' + ui.esc(p.name) + '"><i></i></button>' +
        '<button class="icon-btn" style="width:34px;height:34px;border-radius:10px;font-size:.9rem" data-del="' + ui.esc(p.name) + '" aria-label="Borrar">✕</button>' +
      '</div>';
    }).join('');

    const groups = store.groups.list().map(function (g) {
      return '<div class="row-item" style="cursor:default">' +
        '<div class="row-main"><p class="row-title">' + ui.esc(g.name) + '</p>' +
        '<p class="row-sub">' + g.players.length + ' ' + plural(g.players.length, 'jugador', 'jugadores') + '</p></div>' +
        '<button class="btn btn-ghost btn-sm" data-loadgroup="' + g.id + '">Cargar</button>' +
        '<button class="icon-btn" style="width:34px;height:34px;border-radius:10px;font-size:.9rem" data-delgroup="' + g.id + '" aria-label="Borrar grupo">✕</button>' +
      '</div>';
    }).join('');

    const s = ui.render(
      top('Jugadores', { kicker: active + ' ' + plural(active, 'activo', 'activos') + ' de 30', right: '<span class="top-spacer"></span>' }) +
      '<div class="grow stack">' +
        '<div class="player-add">' +
          '<input class="input" id="pname" placeholder="Nombre" maxlength="24" autocomplete="off" enterkeyhint="done">' +
          '<button class="btn btn-primary" id="add">Añadir</button>' +
        '</div>' +
        '<p class="note">Escribe un nombre y pulsa Añadir. Puedes desactivar a alguien sin borrarlo.</p>' +
        '<div class="list">' + (rows || '<div class="card center" style="padding:24px"><p class="hint">Todavía no hay jugadores.</p></div>') + '</div>' +
        (players.length ? '<div class="actions-row"><button class="btn btn-ghost btn-sm" id="savegroup">Guardar grupo</button></div>' : '') +
        (groups ? '<div class="section-label"><h2>Grupos guardados</h2></div><div class="list">' + groups + '</div>' : '') +
      '</div>' +
      '<div class="actions">' +
        '<button class="btn btn-primary btn-wide" data-back ' + (active < 2 ? 'disabled' : '') + '>Listo · ' + active + '</button>' +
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
      top(meta.name, { kicker: (typeof meta.tagline === 'function' ? meta.tagline() : meta.tagline) }) +
      '<div class="grow stack">' +
        '<div class="card">' +
          '<div class="spread"><div><p class="eyebrow">Jugadores</p>' +
            '<p style="font-weight:750;font-size:1.15rem;margin-top:4px">' + players + ' ' + plural(players, 'listo', 'listos') + '</p></div>' +
            '<button class="btn btn-ghost btn-sm" data-go="players">Editar</button>' +
          '</div>' +
          (players < meta.min ? '<p class="note" style="color:var(--amber);margin-top:8px">Necesitas al menos ' + meta.min + ' ' + plural(meta.min, 'jugador', 'jugadores') + '.</p>' : '') +
        '</div>' +

        (meta.levels ? '<div class="field"><label>Nivel</label>' + chips(levels, cfg.level, 'level') + '</div>' : '') +
        (cats.length ? '<div class="field"><label>Categoría</label>' + chips(cats.map(function (c) { return { value: c, label: c }; }), cfg.cat, 'cat', 'Todas') + '</div>' : '') +
        optionBlocks +

        '<div class="spread" style="padding:0 2px">' +
          '<p class="note">' + counts.total + ' ' + plural(counts.total, 'frase', 'frases') + ' en el banco' + (counts.suave ? ' · ' + counts.suave + ' ' + plural(counts.suave, 'suave', 'suaves') + ', ' + counts.picante + ' ' + plural(counts.picante, 'picante', 'picantes') + ', ' + counts.extremo + ' ' + plural(counts.extremo, 'extrema', 'extremas') : '') + '</p>' +
          '<button class="btn btn-ghost btn-sm" id="rules">Reglas</button>' +
        '</div>' +
      '</div>' +
      '<div class="actions">' +
        '<button class="btn btn-primary btn-wide" id="start" ' + (players < meta.min ? 'disabled' : '') + '>Empezar</button>' +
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
        html: '<p style="margin-bottom:10px">' + ui.esc(desc) + '</p>' +
          '<p style="margin-bottom:8px"><b>Jugadores:</b> ' + meta.min + ' a ' + meta.max + '</p>' +
          '<ul style="margin:0;padding-left:18px">' + rules.map(function (r) { return '<li style="margin-bottom:6px">' + ui.esc(r) + '</li>'; }).join('') + '</ul>' +
          '<p style="margin-top:12px">Alternativa sin alcohol disponible en Ajustes.</p>'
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
    const level = resuming ? session.level : (p.level || 'mixto');
    const config = resuming ? (session.config || {}) : (p.config || {});

    if (activeCount() < meta.min) {
      ui.toast('Faltan jugadores');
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
    function best(obj) {
      const keys = Object.keys(obj || {});
      if (!keys.length) return null;
      const name = keys.sort(function (a, b) { return obj[b] - obj[a]; })[0];
      return obj[name] > 0 ? { name: name, count: obj[name] } : null;
    }
    const voted = best(night.votes);
    const wheel = best(night.wheel);
    const escape = best(night.impostorEscapes);
    const lie = best(night.lieWins);
    const bestGame = best(store.data.stats.games);

    const cards = [];
    if (voted) cards.push(['🗳️', 'El más votado', voted.name, voted.count + ' ' + plural(voted.count, 'voto', 'votos') + ' en ¿Quién es más probable?']);
    if (wheel) cards.push(['🎯', 'El más elegido por la ruleta', wheel.name, wheel.count + ' ' + plural(wheel.count, 'vez', 'veces')]);
    if (escape) cards.push(['🕵️', 'El impostor más hábil', escape.name, escape.count + ' ' + plural(escape.count, 'vez', 'veces') + ' sin ser descubierto']);
    if (lie) cards.push(['🤥', 'El mejor mentiroso', lie.name, lie.count + ' ' + plural(lie.count, 'mentira', 'mentiras') + ' que colaron']);
    if (bestGame) cards.push(['🎮', 'Juego más jugado', gameName(bestGame.name), bestGame.count + ' ' + plural(bestGame.count, 'vez', 'veces')]);

    const s = ui.render(
      top('Resumen de la noche', { kicker: 'Sin contar tragos, solo momentos' }) +
      '<div class="grow stack">' +
        (cards.length ? cards.map(function (c) {
          return '<div class="card" style="display:flex;gap:14px;align-items:center">' +
            '<span class="medal">' + c[0] + '</span>' +
            '<div style="min-width:0"><p class="eyebrow">' + ui.esc(c[1]) + '</p>' +
            '<p style="font-weight:800;font-size:1.15rem;letter-spacing:-.02em;overflow-wrap:anywhere">' + ui.esc(c[2]) + '</p>' +
            '<p class="small muted" style="margin-top:2px">' + ui.esc(c[3]) + '</p></div>' +
          '</div>';
        }).join('') : '<div class="card center" style="padding:32px 20px"><p class="hint">Todavía no hay datos esta noche. Jugad una ronda de votación o de ruleta y volved aquí.</p></div>') +
        '<p class="note" style="text-align:center">Brindis no cuenta tragos ni compara consumo.</p>' +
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
      '<button class="switch" role="switch" aria-pressed="' + !!store.settings[key] + '" data-toggle="' + key + '"><i></i></button>' +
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
          '<p class="eyebrow" style="margin-bottom:10px">Apariencia</p>' +
          '<div class="setting-row"><div class="lbl"><b>Tema</b><span>Oscuro para ambientes con poca luz</span></div>' +
            seg('theme', [{ value: 'dark', label: 'Oscuro' }, { value: 'light', label: 'Claro' }]) + '</div>' +
          '<div class="setting-row"><div class="lbl"><b>Tamaño de letra</b><span>Se aplica a toda la app</span></div>' +
            seg('textSize', [{ value: 'm', label: 'M' }, { value: 'l', label: 'G' }, { value: 'xl', label: 'XL' }]) + '</div>' +
        '</div>' +

        '<div class="card">' +
          '<p class="eyebrow" style="margin-bottom:10px">Partida</p>' +
          '<div class="setting-row"><div class="lbl"><b>Castigo</b><span>Cambia “bebe” por agua o reto</span></div>' +
            seg('drinkMode', [{ value: 'drink', label: 'Beber' }, { value: 'agua', label: 'Agua' }, { value: 'reto', label: 'Reto' }]) + '</div>' +
          switchRow('sound', 'Sonido', 'Tics, aciertos y explosión') +
          switchRow('haptics', 'Vibración', 'Avisos suaves al tocar y votar') +
        '</div>' +

        '<div class="card">' +
          '<p class="eyebrow" style="margin-bottom:10px">Datos</p>' +
          '<button class="row-item" data-go="custom"><div class="row-main"><p class="row-title">Frases propias</p>' +
            '<p class="row-sub">' + store.data.customItems.length + ' ' + plural(store.data.customItems.length, 'guardada', 'guardadas') + '</p></div><span class="muted">›</span></button>' +
          '<button class="row-item" style="margin-top:10px" data-go="library"><div class="row-main"><p class="row-title">Favoritas y reportadas</p>' +
            '<p class="row-sub">' + store.data.favorites.length + ' ' + plural(store.data.favorites.length, 'favorita', 'favoritas') + ' · ' + store.data.reported.length + ' ' + plural(store.data.reported.length, 'reportada', 'reportadas') + '</p></div><span class="muted">›</span></button>' +
          '<button class="row-item" style="margin-top:10px" data-go="backup"><div class="row-main"><p class="row-title">Copia de seguridad</p>' +
            '<p class="row-sub">Exportar o importar grupos y frases</p></div><span class="muted">›</span></button>' +
        '</div>' +

        '<div class="card">' +
          '<p class="eyebrow" style="margin-bottom:10px">Brindis</p>' +
          '<button class="row-item" data-go="premium"><div class="row-main"><p class="row-title">Versión gratuita</p>' +
            '<p class="row-sub">Sin anuncios. Todo desbloqueado por ahora.</p></div><span class="badge gold">Gratis</span></button>' +
          '<button class="row-item" style="margin-top:10px" id="privacy"><div class="row-main"><p class="row-title">Privacidad y +18</p>' +
            '<p class="row-sub">Nada sale de tu móvil</p></div><span class="muted">›</span></button>' +
          '<button class="row-item" style="margin-top:10px" id="reset"><div class="row-main"><p class="row-title" style="color:#ffb3b3">Borrar todos los datos</p>' +
            '<p class="row-sub">Jugadores, grupos, frases y ajustes</p></div><span class="muted">›</span></button>' +
        '</div>' +
        '<p class="foot-note">Brindis 1.0 · Hecho para jugar en un solo móvil.<br>Ninguna pantalla necesita internet.</p>' +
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
          '<p style="margin-bottom:10px">Brindis no tiene cuentas, ni servidores, ni anuncios, ni rastreadores. Los nombres, grupos, frases propias y estadísticas se guardan solo en este móvil y se borran si desinstalas la app.</p>' +
          '<p style="margin-bottom:10px">El juego es para mayores de 18 años. Cada persona decide cuánto bebe: hay un ajuste para cambiar cada castigo por agua o por un reto.</p>' +
          '<p style="margin-bottom:10px">Ningún reto pide beber de golpe ni conducir. Si alguien no quiere beber, puede pasar sin penalización.</p>' +
          '<p>Política de privacidad completa pendiente de publicar antes del lanzamiento.</p>'
      });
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
      ui.toast('Datos borrados');
      B.go('age', {}, { replace: true });
    });
  };

  B.views.premium = function () {
    ui.render(
      top('Versión gratuita') +
      '<div class="grow center" style="justify-content:center">' +
        '<div class="age-badge" style="font-size:1.6rem">🎁</div>' +
        '<h2 class="display">Todo desbloqueado</h2>' +
        '<p class="hint" style="margin-top:12px">Ahora mismo Brindis es gratis y sin anuncios: los 14 juegos, todos los niveles y todo el contenido.</p>' +
        '<p class="note" style="margin-top:16px">Si más adelante hay packs temáticos o un premium de pago único, se avisará aquí. Nunca habrá suscripciones obligatorias.</p>' +
      '</div>' +
      '<div class="actions"><button class="btn btn-primary btn-wide" data-back>Volver</button></div>'
    );
  };

  /* ---------- Copia de seguridad ---------- */

  B.views.backup = function () {
    const s = ui.render(
      top('Copia de seguridad', { kicker: 'Para cambiar de móvil sin perder nada' }) +
      '<div class="grow stack">' +
        '<div class="card">' +
          '<p style="font-weight:700">Exportar</p>' +
          '<p class="note" style="margin-top:6px">Guarda un archivo con tus grupos, frases propias y ajustes. No incluye datos de otras apps.</p>' +
          '<div class="actions">' +
            '<button class="btn btn-primary btn-wide" id="export">Descargar copia</button>' +
            '<button class="btn btn-ghost btn-wide" id="copy">Copiar al portapapeles</button>' +
          '</div>' +
        '</div>' +
        '<div class="card">' +
          '<p style="font-weight:700">Importar</p>' +
          '<p class="note" style="margin-top:6px">Elige un archivo de copia de Brindis. Se añade a lo que ya tienes, no se borra nada.</p>' +
          '<input type="file" id="file" accept="application/json,.json" class="input" style="padding-top:14px;min-height:auto">' +
        '</div>' +
        '<p class="note">En el móvil, el archivo se puede guardar en Descargas o compartir por correo.</p>' +
      '</div>'
    );

    function copyPayload() {
      return JSON.stringify(store.exportPayload(), null, 2);
    }

    s.querySelector('#export').addEventListener('click', function () {
      try {
        const blob = new Blob([copyPayload()], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        const d = new Date();
        const stamp = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
        a.href = url;
        a.download = 'brindis-copia-' + stamp + '.json';
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
        ui.toast('Copia generada');
      } catch (e) {
        ui.toast('No se pudo descargar. Usa copiar.');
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
      const text = await file.text();
      const res = store.importPayload(text);
      ui.toast(res.ok ? 'Copia importada' : res.error);
      if (res.ok) B.views.backup();
    });
  };

  /* ---------- Frases propias ---------- */

  B.views.custom = function () {
    const games = gameList();
    const current = B.customGame || 'nunca';
    const meta = B.games[current];
    const levels = (meta.levels || ['mixto']);
    const level = B.customLevel && levels.indexOf(B.customLevel) !== -1 ? B.customLevel : levels[0];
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
            return '<button class="chip" data-clevel="' + l + '" aria-pressed="' + (l === level) + '">' + ui.esc(l) + '</button>';
          }).join('') + '</div></div>' : '') +
        '<div class="field"><label>Nueva frase' + (current === 'preferirias' ? ' (separa las dos opciones con |)' : '') + '</label>' +
          '<textarea class="input" id="ctext" maxlength="140" placeholder="' + ui.esc(current === 'preferirias' ? 'Opción A|Opción B' : 'Escribe aquí…') + '"></textarea>' +
          '<button class="btn btn-primary btn-wide" id="cadd">Añadir frase</button>' +
        '</div>' +
        '<div class="section-label"><h2>Tus frases</h2><span class="small muted">' + items.length + '</span></div>' +
        (items.length ? '<div class="list">' + items.map(function (i) {
          return '<div class="row-item" style="cursor:default">' +
            '<div class="row-main"><p class="row-title" style="font-weight:550">' + ui.esc(i.text) + '</p>' +
            '<p class="row-sub">' + ui.esc(i.level) + '</p></div>' +
            '<button class="icon-btn" style="width:34px;height:34px;border-radius:10px;font-size:.9rem" data-delc="' + i.id + '" aria-label="Borrar">✕</button>' +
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
    s.querySelector('#cadd').addEventListener('click', function () {
      const box = s.querySelector('#ctext');
      const text = box.value.trim();
      if (!text) return;
      if (current === 'preferirias' && !text.includes('|')) {
        ui.toast('Separa las dos opciones con |');
        return;
      }
      store.addCustom({ game: current, level: levels.length > 1 ? level : 'mixto', text: text });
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
      if (custom) return custom;
      for (const g of games) {
        const found = store.content(g).find(function (i) { return i.id === id; });
        if (found) return found;
      }
      return null;
    }
    const favs = store.data.favorites.map(findItem).filter(Boolean);
    const reps = store.data.reported.map(findItem).filter(Boolean);

    function rows(list, kind) {
      if (!list.length) return '<p class="note">Nada por aquí todavía.</p>';
      return '<div class="list">' + list.map(function (i) {
        return '<div class="row-item" style="cursor:default">' +
          '<div class="row-main"><p class="row-title" style="font-weight:550">' + ui.esc(i.text) + '</p>' +
          '<p class="row-sub">' + ui.esc(i.level || 'mixto') + '</p></div>' +
          (kind === 'fav'
            ? '<button class="icon-btn" style="width:34px;height:34px;border-radius:10px;font-size:.9rem" data-unfav="' + i.id + '" aria-label="Quitar">★</button>'
            : '<button class="btn btn-ghost btn-sm" data-unrep="' + i.id + '">Restaurar</button>') +
        '</div>';
      }).join('') + '</div>';
    }

    const s = ui.render(
      top('Favoritas y reportadas', { kicker: 'Tu contenido, a tu manera' }) +
      '<div class="grow stack">' +
        '<div class="section-label"><h2>Favoritas · salen más</h2></div>' + rows(favs, 'fav') +
        '<div class="section-label"><h2>Reportadas · no salen</h2></div>' + rows(reps, 'rep') +
        '<p class="note">Las favoritas tienen más probabilidades de aparecer. Las reportadas se quedan fuera hasta que las restaures.</p>' +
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
        store.data.reported = store.data.reported.filter(function (id) { return id !== btn.dataset.unrep; });
        store.save();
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
      const overlay = document.querySelector('.overlay');
      if (overlay) return;
      if (B.exitGame) B.exitGame();
      else B.back();
    }
  });

  try {
    const App = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.App;
    if (App && App.addListener) {
      App.addListener('backButton', function () {
        if (document.querySelector('.overlay')) return;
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
})();
