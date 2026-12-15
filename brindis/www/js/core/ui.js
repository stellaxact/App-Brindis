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

  // longitud de la palabra más larga: el CSS reduce la letra para que no se parta
  ui.fit = function (text) {
    const longest = Math.max.apply(null, String(text).split(/\s+/).map(function (w) { return w.length; }));
    return ' style="--n:' + longest + '"';
  };

  /* ---------- Hojas modales ---------- */

  const sheets = [];

  // con una hoja abierta los relojes de la partida se detienen
  ui.paused = function () { return sheets.length > 0; };

  ui.dismissSheet = function () {
    if (!sheets.length) return false;
    sheets[sheets.length - 1].dismiss();
    return true;
  };

  function openSheet(inner, onDismiss) {
    const before = document.activeElement;
    const wrap = document.createElement('div');
    wrap.className = 'overlay';
    wrap.innerHTML = '<div class="sheet" role="dialog" aria-modal="true" tabindex="-1">' + inner + '</div>';
    const sheet = { el: wrap, dismiss: onDismiss };
    sheet.close = function () {
      const i = sheets.indexOf(sheet);
      if (i === -1) return;
      sheets.splice(i, 1);
      wrap.remove();
      if (!sheets.length) app().inert = false;
      if (before && before.isConnected) before.focus({ preventScroll: true });
    };
    sheets.push(sheet);
    app().inert = true;
    document.body.appendChild(wrap);
    const box = wrap.firstElementChild;
    box.setAttribute('aria-label', wrap.querySelector('h3').textContent);
    box.focus({ preventScroll: true });
    wrap.addEventListener('click', function (e) { if (e.target === wrap) onDismiss(); });
    return sheet;
  }

  /* ---------- Render ---------- */

  ui.render = function (html) {
    const host = app();
    host.innerHTML = '<section class="screen">' + html + '</section>';
    // toda carta de juego lleva arriba el dibujo del juego, salvo las que ya muestran otra cosa
    const game = document.documentElement.getAttribute('data-playing');
    const card = game && host.querySelector('.reveal');
    if (card && !card.querySelector('.reveal-art, .playing-card, .forbidden') && !host.querySelector('.pass-name')) {
      card.insertAdjacentHTML('afterbegin', '<div class="reveal-art">' + B.art(game) + '</div>');
    }
    window.scrollTo(0, 0);
    return host.firstElementChild;
  };

  ui.gameTop = function (title, opts) {
    opts = opts || {};
    return '' +
      '<header class="top">' +
        '<button class="icon-btn" data-exit aria-label="Salir de la partida">' + B.icon('back') + '</button>' +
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

  function favLabel(on) {
    return B.icon('star', on) + (on ? 'Favorita' : 'Guardar');
  }

  function repLabel(on) {
    return on ? B.icon('undo') + 'Descartada, deshacer' : 'No mostrar más';
  }

  ui.tools = function (item) {
    if (!item || !item.id) return '';
    return '' +
      '<div class="tools">' +
        '<button class="link-btn" data-tool="fav" aria-pressed="' + B.store.isFavorite(item.id) + '">' + favLabel(B.store.isFavorite(item.id)) + '</button>' +
        '<button class="link-btn" data-tool="report">' + repLabel(B.store.isReported(item.id)) + '</button>' +
      '</div>';
  };

  ui.bindTools = function (root, item) {
    if (!item) return;
    const fav = root.querySelector('[data-tool="fav"]');
    const rep = root.querySelector('[data-tool="report"]');
    let wasFav = false;
    function paint() {
      const on = B.store.isFavorite(item.id);
      fav.innerHTML = favLabel(on);
      fav.setAttribute('aria-pressed', String(on));
      rep.innerHTML = repLabel(B.store.isReported(item.id));
    }
    if (fav) {
      fav.addEventListener('click', function () {
        const added = B.store.toggleFavorite(item.id);
        paint();
        ui.sfx('ok');
        ui.toast(added ? 'Guardada en favoritas' : 'Quitada de favoritas');
      });
    }
    if (rep) {
      rep.addEventListener('click', function () {
        if (B.store.isReported(item.id)) {
          B.store.unreport(item.id);
          // si estaba guardada antes de descartarla, lo vuelve a estar
          if (wasFav) B.store.toggleFavorite(item.id);
          ui.toast('Volverá a salir');
        } else {
          wasFav = B.store.isFavorite(item.id);
          B.store.report(item.id);
          ui.toast('No volverá a salir');
        }
        ui.sfx('tap');
        paint();
      });
    }
  };

  /* ---------- Pantallas de secuencia ---------- */

  ui.pass = function (name, opts) {
    opts = opts || {};
    return new Promise(function (resolve) {
      const s = ui.render(
        ui.gameTop(opts.title || 'Turno', { kicker: opts.kicker }) +
        '<div class="stage stage-center grow">' +
          '<div class="pass-art">' + B.art(document.documentElement.getAttribute('data-playing')) + '</div>' +
          '<p class="eyebrow" data-eyebrow>' + ui.esc(opts.eyebrow || 'Pasa el móvil a') + '</p>' +
          '<h2 class="pass-name"' + ui.fit(name) + '>' + ui.esc(name) + '</h2>' +
          '<p class="hint">' + ui.esc(opts.hint || 'Que nadie más mire la pantalla.') + '</p>' +
        '</div>' +
        '<div class="actions">' +
          '<button class="btn btn-primary btn-wide" data-ok>' + ui.esc(opts.action || 'Estoy listo') + '</button>' +
        '</div>'
      );
      const ok = s.querySelector('[data-ok]');
      ok.addEventListener('click', function () {
        ui.sfx('tap');
        if (!opts.countdown) { resolve(); return; }
        ok.disabled = true;
        ok.style.visibility = 'hidden';
        s.querySelector('[data-eyebrow]').textContent = opts.countdownText || 'Prepárate';
        countdown(s.querySelector('.pass-art'), opts.countdown, resolve);
      });
    });
  };

  /* Cuenta atrás (3, 2, 1, 0) dentro de un aro que se vacía. Se detiene con una hoja abierta. */
  function countdown(host, seconds, done) {
    let left = seconds;
    host.className = 'count';
    host.innerHTML =
      '<svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="54"/><circle class="count-ring" cx="60" cy="60" r="54" pathLength="100"/></svg>' +
      '<b role="timer" aria-live="assertive"></b>';
    const num = host.querySelector('b');
    const ring = host.querySelector('.count-ring');
    function show() {
      num.textContent = left;
      // se reinicia la animación del número en cada segundo
      num.classList.remove('pop');
      void num.offsetWidth;
      num.classList.add('pop');
      ring.style.strokeDashoffset = 100 * (1 - Math.max(0, left - 1) / seconds);
      ui.sfx(left ? 'tick' : 'ok');
      ui.haptic(left ? 'light' : 'medium');
    }
    show();
    const id = setInterval(function () {
      if (!host.isConnected) { clearInterval(id); return; }
      if (ui.paused()) return;
      left -= 1;
      show();
      if (left > 0) return;
      clearInterval(id);
      // el 0 se ve un instante antes de enseñar la carta
      setTimeout(function () { if (host.isConnected) done(); }, 450);
    }, 1000);
  }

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
          (opts.flip ? '<div class="flip"><div class="flip-back" aria-hidden="true">' + B.art(document.documentElement.getAttribute('data-playing')) + '</div>' : '') +
          '<div class="reveal">' +
            (opts.html || '<p class="reveal-text">' + ui.esc(opts.text) + '</p>') +
            sub +
          '</div>' + (opts.flip ? '</div>' : '') +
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
        const flip = s.querySelector('.flip');
        if (!flip) { resolve(value || 'next'); return; }
        // la carta se tapa antes de pasar el móvil
        flip.classList.add('closing');
        setTimeout(function () { resolve(value || 'next'); }, 380);
      }
      function tick() {
        if (!countEl || ui.paused()) return;
        if (!countEl.isConnected) { clearInterval(timer); return; }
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
        '<div class="stage grow">' +
          '<div class="ask-art">' + B.art(document.documentElement.getAttribute('data-playing')) + '</div>' +
          (opts.eyebrow ? '<p class="eyebrow">' + ui.esc(opts.eyebrow) + '</p>' : '') +
          (opts.question ? '<h2 class="display">' + ui.esc(opts.question) + '</h2>' : '') +
          (opts.subtitle ? '<p class="hint">' + ui.esc(opts.subtitle) + '</p>' : '') +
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
        '<div class="stage grow">' +
          '<div class="ask-art">' + B.art(document.documentElement.getAttribute('data-playing')) + '</div>' +
          (opts.eyebrow ? '<p class="eyebrow">' + ui.esc(opts.eyebrow) + '</p>' : '') +
          (opts.question ? '<h2 class="display ballot-q">' + ui.esc(opts.question) + '</h2>' : '') +
          '<p class="note">Toque secreto: nadie más debe mirar.</p>' +
          '<div class="vote-grid' + (opts.candidates.length < 3 ? ' few' : '') + '">' + grid + '</div>' +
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
      const sheet = openSheet(
        '<h3>' + ui.esc(opts.title || '¿Seguro?') + '</h3>' +
        (opts.body ? '<p>' + ui.esc(opts.body) + '</p>' : '') +
        '<div class="actions">' +
          '<button class="btn ' + (opts.danger ? 'btn-danger' : 'btn-primary') + ' btn-wide" data-yes>' + ui.esc(opts.ok || 'Sí') + '</button>' +
          '<button class="btn btn-ghost btn-wide" data-no>' + ui.esc(opts.cancel || 'Cancelar') + '</button>' +
        '</div>',
        function () { close(false); }
      );
      function close(val) { sheet.close(); resolve(val); }
      sheet.el.querySelector('[data-yes]').addEventListener('click', function () { close(true); });
      sheet.el.querySelector('[data-no]').addEventListener('click', function () { close(false); });
    });
  };

  /* Anuncio simulado para probar en el navegador. Devuelve true si se espera hasta el final. */
  ui.fakeAd = function (n, total) {
    return new Promise(function (resolve) {
      let left = 5;
      const sheet = openSheet(
        '<h3>Anuncio de prueba ' + n + ' de ' + total + '</h3>' +
        '<p>En el móvil aquí se abre un vídeo de verdad.</p>' +
        '<p class="timer" data-left>' + left + 's</p>' +
        '<div class="actions">' +
          '<button class="btn btn-primary btn-wide" data-yes disabled>Continuar</button>' +
          '<button class="btn btn-ghost btn-wide" data-no>Cerrar sin premio</button>' +
        '</div>',
        function () { close(false); }
      );
      const yes = sheet.el.querySelector('[data-yes]');
      const id = setInterval(function () {
        left -= 1;
        sheet.el.querySelector('[data-left]').textContent = left > 0 ? left + 's' : 'Listo';
        if (left <= 0) { clearInterval(id); yes.disabled = false; }
      }, 1000);
      function close(val) { clearInterval(id); sheet.close(); resolve(val); }
      yes.addEventListener('click', function () { close(true); });
      sheet.el.querySelector('[data-no]').addEventListener('click', function () { close(false); });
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
      if (stopped || ui.paused()) return;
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
      const colors = [['#fff1d6', '#2a1a10'], ['#c22c46', '#ffffff'], ['#f7a92f', '#2a1a10'], ['#14523a', '#ffffff']];
      // la última casilla no debe repetir el color de la primera, que tiene al lado
      const colorOf = function (i) {
        return colors[i === n - 1 && n > 1 && i % colors.length === 0 ? 2 : i % colors.length];
      };
      let rotation = 0;
      let spinning = false;
      let finished = false;

      const s = ui.render(
        ui.gameTop(opts.title || 'Ruleta', { kicker: opts.kicker || 'Gira y verás' }) +
        '<div class="stage grow stage-center">' +
          (opts.subtitle ? '<p class="hint">' + ui.esc(opts.subtitle) + '</p>' : '') +
          '<div class="wheel-wrap"><div class="wheel-pointer"></div><canvas data-canvas></canvas></div>' +
          '<p class="wheel-result" data-result>' + ui.esc(opts.hint || 'Pulsa girar y deja que decida el azar.') + '</p>' +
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
          ctx.fillStyle = colorOf(i)[0];
          ctx.fill();
          ctx.strokeStyle = '#5a2f05';
          ctx.lineWidth = 1.5;
          ctx.stroke();

          if (n <= 18) {
            ctx.save();
            ctx.translate(cx, cy);
            ctx.rotate(a0 + seg / 2);
            ctx.textAlign = 'right';
            ctx.fillStyle = colorOf(i)[1];
            ctx.font = '600 ' + Math.max(10, Math.min(15, size / 26)) + 'px Figtree, sans-serif';
            let label = String(labels[i]);
            if (label.length > 14) label = label.slice(0, 13) + '…';
            ctx.fillText(label, r - 12, 5);
            ctx.restore();
          }
        }
        ctx.beginPath();
        ctx.arc(cx, cy, r * 0.22, 0, Math.PI * 2);
        ctx.fillStyle = '#f0b133';
        ctx.fill();
        ctx.strokeStyle = '#8a4d08';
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
        // un respiro para que el grupo vea dónde paró
        setTimeout(function () { resolve(label); }, 1100);
      }

      function spin() {
        if (spinning) return;
        spinning = true;
        resultEl.textContent = 'Girando…';
        spinBtn.disabled = true;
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
          '<div class="end-art' + (opts.artMotion ? ' ' + opts.artMotion : '') + '">' + B.art(document.documentElement.getAttribute('data-playing')) + '</div>' +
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
      const sheet = openSheet(
        '<h3>' + ui.esc(opts.title || 'Escribe un nombre') + '</h3>' +
        (opts.body ? '<p>' + ui.esc(opts.body) + '</p>' : '') +
        '<input class="input mt" data-ask aria-label="' + ui.esc(opts.title || 'Nombre') + '" value="' + ui.esc(opts.value || '') + '" maxlength="' + (opts.maxlength || 30) + '" placeholder="' + ui.esc(opts.placeholder || '') + '">' +
        '<div class="actions">' +
          '<button class="btn btn-primary btn-wide" data-yes>' + ui.esc(opts.ok || 'Guardar') + '</button>' +
          '<button class="btn btn-ghost btn-wide" data-no>Cancelar</button>' +
        '</div>',
        function () { close(null); }
      );
      function close(val) { sheet.close(); resolve(val); }
      const input = sheet.el.querySelector('[data-ask]');
      setTimeout(function () { input.focus(); }, 60);
      sheet.el.querySelector('[data-yes]').addEventListener('click', function () { close(input.value.trim() || null); });
      sheet.el.querySelector('[data-no]').addEventListener('click', function () { close(null); });
      input.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') { e.preventDefault(); close(input.value.trim() || null); }
      });
    });
  };

  ui.info = function (opts) {
    return new Promise(function (resolve) {
      const sheet = openSheet(
        '<h3>' + ui.esc(opts.title || 'Cómo se juega') + '</h3>' +
        '<div class="sheet-body">' + (opts.html || '') + '</div>' +
        '<div class="actions"><button class="btn btn-primary btn-wide" data-close>Entendido</button></div>',
        close
      );
      function close() { sheet.close(); resolve(); }
      sheet.el.querySelector('[data-close]').addEventListener('click', close);
    });
  };

})();
