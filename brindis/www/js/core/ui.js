/* Interfaz compartida: pantallas, secuencias, votos, ruleta, sonido y vibración. */
(function () {
  const B = (window.B = window.B || {});
  const ui = (B.ui = {});

  const app = function () { return document.getElementById('app'); };

  ui.esc = function (s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  };

  ui.shuffle = function (arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  };

  ui.randInt = function (min, max) {
    return min + Math.floor(Math.random() * (max - min + 1));
  };

  ui.sample = function (arr, n) {
    return ui.shuffle(arr).slice(0, n);
  };

  ui.record = function (gameId) {
    B.store.countRound(gameId);
  };

  /* ---------- Render ---------- */

  ui.render = function (html) {
    const host = app();
    host.innerHTML = '<section class="screen">' + html + '</section>';
    window.scrollTo(0, 0);
    return host.firstElementChild;
  };

  ui.gameTop = function (title, opts) {
    opts = opts || {};
    return '' +
      '<header class="top">' +
        '<button class="icon-btn" data-exit aria-label="Salir de la partida">‹</button>' +
        '<div class="top-titles">' +
          '<p class="top-kicker">' + ui.esc(opts.kicker || 'En partida') + '</p>' +
          '<h1 class="top-title">' + ui.esc(title) + '</h1>' +
        '</div>' +
        (opts.right || '<span class="top-spacer"></span>') +
      '</header>';
  };

  ui.toast = (function () {
    let id = null;
    return function (msg, ms) {
      const node = document.getElementById('toast');
      if (!node) return;
      node.textContent = msg;
      node.classList.add('show');
      clearTimeout(id);
      id = setTimeout(function () { node.classList.remove('show'); }, ms || 1900);
    };
  })();

  /* ---------- Sonido y vibración ---------- */

  let audio = null;
  function ac() {
    if (!B.store.settings.sound) return null;
    try {
      if (!audio) {
        const Ctx = window.AudioContext || window.webkitAudioContext;
        if (!Ctx) return null;
        audio = new Ctx();
      }
      if (audio.state === 'suspended') audio.resume();
      return audio;
    } catch (e) { return null; }
  }

  function tone(freq, dur, type, gain, when) {
    const ctx = ac();
    if (!ctx) return;
    const t0 = ctx.currentTime + (when || 0);
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, t0);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(gain || 0.08, t0 + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g).connect(ctx.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }

  ui.sfx = function (name) {
    if (!B.store.settings.sound) return;
    if (name === 'tap') tone(540, 0.06, 'sine', 0.05);
    else if (name === 'ok') { tone(660, 0.1, 'sine', 0.06); tone(880, 0.16, 'sine', 0.05, 0.08); }
    else if (name === 'bad') { tone(220, 0.22, 'sawtooth', 0.05); tone(160, 0.26, 'sawtooth', 0.04, 0.08); }
    else if (name === 'win') { tone(523, 0.12, 'triangle', 0.06); tone(659, 0.12, 'triangle', 0.06, 0.1); tone(784, 0.2, 'triangle', 0.06, 0.2); }
    else if (name === 'tick') tone(1250, 0.02, 'square', 0.02);
    else if (name === 'boom') { tone(90, 0.5, 'sawtooth', 0.12); tone(55, 0.6, 'sine', 0.1, 0.02); }
  };

  ui.haptic = function (kind) {
    if (!B.store.settings.haptics) return;
    try {
      const H = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.Haptics;
      if (H) {
        H.impact({ style: kind === 'heavy' ? 'HEAVY' : kind === 'medium' ? 'MEDIUM' : 'LIGHT' }).catch(function () {});
        return;
      }
      if (navigator.vibrate) navigator.vibrate(kind === 'heavy' ? 45 : kind === 'medium' ? 22 : 10);
    } catch (e) { /* sin sensor, sin drama */ }
  };

  /* ---------- Herramientas de frase ---------- */

  ui.tools = function (item) {
    if (!item || !item.id) return '';
    return '' +
      '<div class="actions-row" style="padding-top:0;margin-top:14px">' +
        '<button class="btn btn-ghost btn-sm" data-tool="fav" aria-label="Guardar en favoritas">' +
          (B.store.isFavorite(item.id) ? '★ Favorita' : '☆ Favorita') +
        '</button>' +
        '<button class="btn btn-ghost btn-sm" data-tool="report" aria-label="Reportar frase">Reportar</button>' +
      '</div>';
  };

  ui.bindTools = function (root, item) {
    if (!item) return;
    const fav = root.querySelector('[data-tool="fav"]');
    const rep = root.querySelector('[data-tool="report"]');
    if (fav) {
      fav.addEventListener('click', function () {
        const added = B.store.toggleFavorite(item.id);
        fav.textContent = added ? '★ Favorita' : '☆ Favorita';
        ui.sfx('ok');
        ui.toast(added ? 'Guardada en favoritas' : 'Quitada de favoritas');
      });
    }
    if (rep) {
      rep.addEventListener('click', function () {
        B.store.report(item.id);
        rep.textContent = 'Reportada';
        rep.disabled = true;
        ui.toast('Gracias, no volverá a salir');
      });
    }
  };

  /* ---------- Pantallas de secuencia ---------- */

  ui.pass = function (name, opts) {
    opts = opts || {};
    return new Promise(function (resolve) {
      const s = ui.render(
        ui.gameTop(opts.title || 'Turno', { kicker: opts.kicker }) +
        '<div class="stage grow">' +
          '<p class="eyebrow">' + ui.esc(opts.eyebrow || 'Pasa el móvil a') + '</p>' +
          '<h2 class="pass-name">' + ui.esc(name) + '</h2>' +
          '<p class="hint">' + ui.esc(opts.hint || 'Que nadie más mire la pantalla.') + '</p>' +
        '</div>' +
        '<div class="actions">' +
          '<button class="btn btn-primary btn-wide" data-ok>' + ui.esc(opts.action || 'Estoy listo') + '</button>' +
        '</div>'
      );
      s.querySelector('[data-ok]').addEventListener('click', function () {
        ui.sfx('tap');
        resolve();
      });
    });
  };

  ui.card = function (opts) {
    opts = opts || {};
    return new Promise(function (resolve) {
      let done = false;
      let left = opts.seconds || 0;
      let timer = null;

      const sub = opts.sub ? '<p class="reveal-soft">' + ui.esc(opts.sub) + '</p>' : '';
      const s = ui.render(
        ui.gameTop(opts.title || '', { kicker: opts.kicker }) +
        '<div class="stage grow">' +
          (opts.eyebrow ? '<p class="eyebrow">' + ui.esc(opts.eyebrow) + '</p>' : '') +
          '<div class="reveal ' + (opts.tone ? 'tone-' + opts.tone : '') + '">' +
            (opts.html || '<p class="reveal-text">' + ui.esc(opts.text) + '</p>') +
            sub +
          '</div>' +
          (opts.note ? '<p class="note">' + ui.esc(opts.note) + '</p>' : '') +
          ui.tools(opts.item) +
        '</div>' +
        '<div class="actions">' +
          (opts.seconds ? '<p class="note" data-count>Se oculta en ' + left + ' s</p>' : '') +
          '<button class="btn btn-primary btn-wide" data-ok>' + ui.esc(opts.action || 'Siguiente') + '</button>' +
          (opts.endLabel ? '<button class="btn btn-ghost btn-wide" data-end>' + ui.esc(opts.endLabel) + '</button>' : '') +
        '</div>'
      );

      const countEl = s.querySelector('[data-count]');
      function finish(value) {
        if (done) return;
        done = true;
        if (timer) clearInterval(timer);
        resolve(value || 'next');
      }
      function tick() {
        if (!countEl) return;
        left -= 1;
        countEl.textContent = 'Se oculta en ' + Math.max(0, left) + ' s';
        if (left <= 0) finish();
      }
      if (opts.seconds && countEl) timer = setInterval(tick, 1000);
      s.querySelector('[data-ok]').addEventListener('click', function () {
        ui.sfx('tap');
        finish('next');
      });
      const endBtn = s.querySelector('[data-end]');
      if (endBtn) endBtn.addEventListener('click', function () { finish('end'); });
      ui.bindTools(s, opts.item);
    });
  };

  /* Opciones tipo tarjetas. Devuelve el value elegido. */
  ui.choose = function (opts) {
    return new Promise(function (resolve) {
      const buttons = opts.options.map(function (o, i) {
        return '<button class="opt" data-value="' + i + '" aria-pressed="false">' +
          '<b>' + ui.esc(o.label) + '</b>' +
          (o.hint ? '<span>' + ui.esc(o.hint) + '</span>' : '') +
        '</button>';
      }).join('');

      const s = ui.render(
        ui.gameTop(opts.title || '', { kicker: opts.kicker }) +
        '<div class="grow" style="display:flex;flex-direction:column;justify-content:center">' +
          (opts.eyebrow ? '<p class="eyebrow" style="margin-bottom:8px">' + ui.esc(opts.eyebrow) + '</p>' : '') +
          (opts.question ? '<h2 class="display" style="margin-bottom:18px">' + ui.esc(opts.question) + '</h2>' : '') +
          (opts.subtitle ? '<p class="hint" style="margin-bottom:18px">' + ui.esc(opts.subtitle) + '</p>' : '') +
          '<div class="' + (opts.stack ? 'list' : 'opt-grid') + '">' + buttons + '</div>' +
        '</div>'
      );

      Array.prototype.forEach.call(s.querySelectorAll('[data-value]'), function (btn) {
        btn.addEventListener('click', function () {
          const o = opts.options[Number(btn.dataset.value)];
          btn.setAttribute('aria-pressed', 'true');
          ui.sfx('tap');
          ui.haptic('light');
          setTimeout(function () { resolve(o.value); }, 90);
        });
      });
    });
  };

  /* Votación secreta de un jugador. Devuelve el nombre votado (o null si se salta). */
  ui.ballot = function (opts) {
    return new Promise(function (resolve) {
      const grid = opts.candidates.map(function (name, i) {
        return '<button class="vote-btn' + (opts.primary === name ? ' primary' : '') + '" data-name="' + i + '">' +
          ui.esc(name) + '</button>';
      }).join('');

      const s = ui.render(
        ui.gameTop(opts.title || 'Voto secreto', { kicker: opts.kicker }) +
        '<div class="grow" style="display:flex;flex-direction:column;justify-content:center;gap:14px">' +
          (opts.eyebrow ? '<p class="eyebrow">' + ui.esc(opts.eyebrow) + '</p>' : '') +
          (opts.question ? '<h2 class="display" style="font-size:clamp(1.5rem,6.4vw,2rem)">' + ui.esc(opts.question) + '</h2>' : '') +
          '<p class="note">Toque secreto: nadie más debe mirar.</p>' +
          '<div class="vote-grid">' + grid + '</div>' +
        '</div>' +
        (opts.allowSkip ? '<div class="actions"><button class="btn btn-ghost btn-wide" data-skip>Me abstengo</button></div>' : '')
      );

      Array.prototype.forEach.call(s.querySelectorAll('[data-name]'), function (btn) {
        btn.addEventListener('click', function () {
          ui.haptic('medium');
          ui.sfx('tap');
          resolve(opts.candidates[Number(btn.dataset.name)]);
        });
      });
      const skip = s.querySelector('[data-skip]');
      if (skip) skip.addEventListener('click', function () { resolve(null); });
    });
  };

  /* Confirmación en hoja inferior. */
  ui.confirm = function (opts) {
    return new Promise(function (resolve) {
      const wrap = document.createElement('div');
      wrap.className = 'overlay';
      wrap.innerHTML =
        '<div class="sheet" role="dialog" aria-modal="true">' +
          '<h3>' + ui.esc(opts.title || '¿Seguro?') + '</h3>' +
          (opts.body ? '<p>' + ui.esc(opts.body) + '</p>' : '') +
          '<div class="actions">' +
            '<button class="btn ' + (opts.danger ? 'btn-danger' : 'btn-primary') + ' btn-wide" data-yes>' + ui.esc(opts.ok || 'Sí') + '</button>' +
            '<button class="btn btn-ghost btn-wide" data-no>' + ui.esc(opts.cancel || 'Cancelar') + '</button>' +
          '</div>' +
        '</div>';
      document.body.appendChild(wrap);
      function close(val) {
        wrap.remove();
        resolve(val);
      }
      wrap.querySelector('[data-yes]').addEventListener('click', function () { close(true); });
      wrap.querySelector('[data-no]').addEventListener('click', function () { close(false); });
      wrap.addEventListener('click', function (e) { if (e.target === wrap) close(false); });
    });
  };

  /* ---------- Temporizador ---------- */

  ui.timer = function (node, bar, seconds, opts) {
    opts = opts || {};
    let left = seconds;
    let stopped = false;
    const total = seconds;
    function paint() {
      if (node) {
        node.textContent = left + 's';
        node.classList.toggle('warn', left <= (opts.warnAt || 10));
      }
      if (bar) bar.style.width = Math.max(0, (left / total) * 100) + '%';
    }
    paint();
    const id = setInterval(function () {
      if (stopped) return;
      // si la pantalla ya no está (el jugador salió), el temporizador se apaga solo
      if (node && node.isConnected === false) {
        stopped = true;
        clearInterval(id);
        return;
      }
      left -= 1;
      if (left <= 3 && left > 0) ui.sfx('tick');
      paint();
      if (left <= 0) {
        stopped = true;
        clearInterval(id);
        if (opts.onEnd) opts.onEnd();
      }
    }, 1000);
    return {
      stop: function () { stopped = true; clearInterval(id); },
      get left() { return left; }
    };
  };

  /* ---------- Ruleta ---------- */

  ui.spin = function (opts) {
    return new Promise(function (resolve) {
      const labels = opts.labels || [];
      const n = labels.length;
      const colors = ['#7b6bff', '#ff4f8b', '#ffb547', '#3fe0b0', '#5a8dff', '#ff7d5c', '#c06bff', '#4fd6d6'];
      let rotation = 0;
      let spinning = false;
      let finished = false;

      const s = ui.render(
        ui.gameTop(opts.title || 'Ruleta', { kicker: opts.kicker || 'Gira y verás' }) +
        '<div class="stage grow">' +
          (opts.subtitle ? '<p class="hint">' + ui.esc(opts.subtitle) + '</p>' : '') +
          '<div class="wheel-wrap"><div class="wheel-pointer"></div><canvas data-canvas></canvas></div>' +
          '<p class="note" data-result>' + ui.esc(opts.hint || 'Pulsa girar y deja que decida el azar.') + '</p>' +
        '</div>' +
        '<div class="actions">' +
          '<button class="btn btn-primary btn-wide" data-spin>' + ui.esc(opts.action || 'Girar') + '</button>' +
        '</div>'
      );

      const canvas = s.querySelector('[data-canvas]');
      const ctx = canvas.getContext('2d');
      const resultEl = s.querySelector('[data-result]');
      const spinBtn = s.querySelector('[data-spin]');

      function draw(rot) {
        const dpr = window.devicePixelRatio || 1;
        const size = canvas.clientWidth || 300;
        canvas.width = Math.round(size * dpr);
        canvas.height = Math.round(size * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, size, size);

        const cx = size / 2, cy = size / 2, r = size / 2 - 2;
        const seg = (Math.PI * 2) / n;

        for (let i = 0; i < n; i++) {
          const a0 = rot + i * seg;
          const a1 = a0 + seg;
          ctx.beginPath();
          ctx.moveTo(cx, cy);
          ctx.arc(cx, cy, r, a0, a1);
          ctx.closePath();
          ctx.fillStyle = colors[i % colors.length];
          ctx.fill();
          ctx.strokeStyle = 'rgba(0,0,0,.18)';
          ctx.lineWidth = 1;
          ctx.stroke();

          if (n <= 18) {
            ctx.save();
            ctx.translate(cx, cy);
            ctx.rotate(a0 + seg / 2);
            ctx.textAlign = 'right';
            ctx.fillStyle = 'rgba(15,8,30,.82)';
            ctx.font = '700 ' + Math.max(10, Math.min(15, size / 26)) + 'px system-ui, sans-serif';
            let label = String(labels[i]);
            if (label.length > 14) label = label.slice(0, 13) + '…';
            ctx.fillText(label, r - 12, 5);
            ctx.restore();
          }
        }
        ctx.beginPath();
        ctx.arc(cx, cy, r * 0.22, 0, Math.PI * 2);
        ctx.fillStyle = '#120d20';
        ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,.18)';
        ctx.stroke();
      }

      function finish(label) {
        if (finished) return;
        finished = true;
        spinning = false;
        window.removeEventListener('resize', onResize);
        ui.sfx('win');
        ui.haptic('heavy');
        resultEl.textContent = label;
        resultEl.style.color = 'var(--amber)';
        resultEl.style.fontWeight = '800';
        resolve(label);
      }

      function spin() {
        if (spinning) return;
        spinning = true;
        resultEl.textContent = 'Girando…';
        resultEl.style.color = '';
        resultEl.style.fontWeight = '';
        ui.sfx('tap');
        ui.haptic('medium');

        const winner = typeof opts.winner === 'number'
          ? Math.max(0, Math.min(n - 1, opts.winner))
          : Math.floor(Math.random() * n);
        const seg = (Math.PI * 2) / n;
        const pointer = -Math.PI / 2;
        const center = winner * seg + seg / 2;
        const turns = 5 + Math.floor(Math.random() * 2);
        const start = rotation % (Math.PI * 2);
        // el giro termina exactamente con el centro de la casilla ganadora bajo el puntero
        const end = pointer - center + turns * Math.PI * 2;
        const t0 = performance.now();
        const dur = 3600;

        function frame(now) {
          const t = Math.min(1, (now - t0) / dur);
          const eased = 1 - Math.pow(1 - t, 3);
          rotation = start + (end - start) * eased;
          draw(rotation);
          if (t < 1) requestAnimationFrame(frame);
          else {
            rotation = ((end % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
            finish(labels[winner]);
          }
        }
        requestAnimationFrame(frame);
      }

      draw(0);
      spinBtn.addEventListener('click', spin);
      if (opts.autoSpin) setTimeout(spin, 150);
      function onResize() { if (!spinning) draw(rotation); }
      window.addEventListener('resize', onResize);
    });
  };

  /* ---------- Fin de ronda y recuentos ---------- */

  ui.tally = function (votes) {
    const entries = Object.keys(votes || {}).map(function (n) {
      return { name: n, count: votes[n] };
    }).sort(function (a, b) { return b.count - a.count; });

    if (!entries.length) return '<p class="note" style="margin-top:10px">Nadie votó esta ronda.</p>';
    const max = Math.max(1, entries[0].count);
    return '<div style="width:100%;margin-top:6px">' + entries.map(function (e) {
      return '<div class="result-row">' +
        '<span class="rname">' + ui.esc(e.name) + '</span>' +
        '<span class="bar"><i style="width:' + Math.round((e.count / max) * 100) + '%"></i></span>' +
        '<span class="rcount">' + e.count + '</span>' +
      '</div>';
    }).join('') + '</div>';
  };

  ui.endRound = function (opts) {
    opts = opts || {};
    return new Promise(function (resolve) {
      const s = ui.render(
        ui.gameTop(opts.title || 'Fin de la ronda', { kicker: opts.kicker }) +
        '<div class="stage grow">' +
          (opts.eyebrow ? '<p class="eyebrow">' + ui.esc(opts.eyebrow) + '</p>' : '') +
          (opts.headline ? '<h2 class="display">' + ui.esc(opts.headline) + '</h2>' : '') +
          (opts.html || '') +
          (opts.body ? '<p class="hint">' + ui.esc(opts.body) + '</p>' : '') +
        '</div>' +
        '<div class="actions">' +
          '<button class="btn btn-primary btn-wide" data-again>' + ui.esc(opts.again || 'Otra ronda') + '</button>' +
          '<button class="btn btn-ghost btn-wide" data-end>' + ui.esc(opts.end || 'Terminar y ver resumen') + '</button>' +
        '</div>'
      );
      s.querySelector('[data-again]').addEventListener('click', function () { resolve('again'); });
      s.querySelector('[data-end]').addEventListener('click', function () { resolve('end'); });
    });
  };

  /* ---------- Formularios rápidos ---------- */

  ui.ask = function (opts) {
    opts = opts || {};
    return new Promise(function (resolve) {
      const wrap = document.createElement('div');
      wrap.className = 'overlay';
      wrap.innerHTML =
        '<div class="sheet" role="dialog" aria-modal="true">' +
          '<h3>' + ui.esc(opts.title || 'Escribe un nombre') + '</h3>' +
          (opts.body ? '<p style="margin-bottom:12px">' + ui.esc(opts.body) + '</p>' : '') +
          '<input class="input" data-ask value="' + ui.esc(opts.value || '') + '" maxlength="' + (opts.maxlength || 40) + '" placeholder="' + ui.esc(opts.placeholder || '') + '">' +
          '<div class="actions">' +
            '<button class="btn btn-primary btn-wide" data-yes>' + ui.esc(opts.ok || 'Guardar') + '</button>' +
            '<button class="btn btn-ghost btn-wide" data-no>Cancelar</button>' +
          '</div>' +
        '</div>';
      document.body.appendChild(wrap);
      const input = wrap.querySelector('[data-ask]');
      setTimeout(function () { input.focus(); }, 60);
      function close(val) { wrap.remove(); resolve(val); }
      wrap.querySelector('[data-yes]').addEventListener('click', function () { close(input.value.trim() || null); });
      wrap.querySelector('[data-no]').addEventListener('click', function () { close(null); });
      input.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') { e.preventDefault(); close(input.value.trim() || null); }
      });
      wrap.addEventListener('click', function (e) { if (e.target === wrap) close(null); });
    });
  };

  ui.info = function (opts) {
    return new Promise(function (resolve) {
      const wrap = document.createElement('div');
      wrap.className = 'overlay';
      wrap.innerHTML =
        '<div class="sheet" role="dialog" aria-modal="true" style="max-height:82dvh;overflow:auto">' +
          '<h3>' + ui.esc(opts.title || 'Cómo se juega') + '</h3>' +
          '<div class="muted small" style="line-height:1.55">' + (opts.html || '') + '</div>' +
          '<div class="actions"><button class="btn btn-primary btn-wide" data-close>Entendido</button></div>' +
        '</div>';
      document.body.appendChild(wrap);
      function close() { wrap.remove(); resolve(); }
      wrap.querySelector('[data-close]').addEventListener('click', close);
      wrap.addEventListener('click', function (e) { if (e.target === wrap) close(); });
    });
  };

  /* Editor de listas (reglas de cartas, casillas de ruleta). */
  ui.editor = function (opts) {
    return new Promise(function (resolve) {
      const fields = opts.fields || [];
      const rows = fields.map(function (f, i) {
        return '<div class="field" style="margin-bottom:10px">' +
          '<label>' + ui.esc(f.label) + '</label>' +
          '<input class="input" data-field="' + i + '" value="' + ui.esc(f.value || '') + '" placeholder="' + ui.esc(f.placeholder || '') + '">' +
        '</div>';
      }).join('');

      const wrap = document.createElement('div');
      wrap.className = 'overlay';
      wrap.innerHTML =
        '<div class="sheet" role="dialog" aria-modal="true" style="max-height:86dvh;overflow:auto">' +
          '<h3>' + ui.esc(opts.title || 'Editar') + '</h3>' +
          (opts.body ? '<p style="margin-bottom:14px">' + ui.esc(opts.body) + '</p>' : '') +
          rows +
          '<div class="actions">' +
            '<button class="btn btn-primary btn-wide" data-save>Guardar</button>' +
            '<button class="btn btn-ghost btn-wide" data-cancel>Cancelar</button>' +
          '</div>' +
        '</div>';
      document.body.appendChild(wrap);

      function close(val) { wrap.remove(); resolve(val); }
      wrap.querySelector('[data-save]').addEventListener('click', function () {
        const out = {};
        fields.forEach(function (f, i) {
          out[f.key] = wrap.querySelector('[data-field="' + i + '"]').value.trim();
        });
        close(out);
      });
      wrap.querySelector('[data-cancel]').addEventListener('click', function () { close(null); });
      wrap.addEventListener('click', function (e) { if (e.target === wrap) close(null); });
    });
  };

  ui.big = function (text) {
    return '<p class="reveal-text">' + ui.esc(text) + '</p>';
  };

  ui.pill = function (text) {
    return '<span class="counter-pill">' + ui.esc(text) + '</span>';
  };
})();
