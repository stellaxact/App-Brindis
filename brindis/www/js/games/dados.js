/* Dados de acción: retos con el móvil (quieto, agitar, tocar). */
(function () {
  const B = (window.B = window.B || {});
  const ui = B.ui;
  const store = B.store;
  B.games = B.games || {};

  const TIME_LIMIT = 20;

  function ensureMotion() {
    try {
      if (typeof window.DeviceMotionEvent === 'undefined') return Promise.resolve(false);
      const D = window.DeviceMotionEvent;
      if (typeof D.requestPermission === 'function') {
        return D.requestPermission().then(function (r) { return r === 'granted'; }).catch(function () { return false; });
      }
      return Promise.resolve(true);
    } catch (e) {
      return Promise.resolve(false);
    }
  }

  function motionReader(onValue) {
    let last = 0;
    function handler(e) {
      const a = e.acceleration;
      let value = 0;
      if (a && typeof a.x === 'number') {
        value = Math.sqrt(a.x * a.x + a.y * a.y + a.z * a.z);
      } else if (e.accelerationIncludingGravity && typeof e.accelerationIncludingGravity.x === 'number') {
        const g = e.accelerationIncludingGravity;
        value = Math.abs(Math.sqrt(g.x * g.x + g.y * g.y + g.z * g.z) - 9.81);
      }
      const now = Date.now();
      if (now - last < 120) return;
      last = now;
      onValue(value);
    }
    window.addEventListener('devicemotion', handler);
    return function stop() { window.removeEventListener('devicemotion', handler); };
  }

  function screenShell(name, title, body, actions) {
    return ui.render(
      ui.gameTop(title, { kicker: 'Turno de ' + name }) +
      '<div class="stage grow">' + body + '</div>' +
      (actions || '')
    );
  }

  function challengeTap(name, item) {
    return new Promise(function (resolve) {
      let count = 0;
      let done = false;
      const target = Math.max(1, Number(item.count) || 15);

      const s = screenShell(
        name,
        'Toca la pantalla',
        '<p class="eyebrow">Toca ' + target + ' veces</p>' +
        '<div class="big-number" id="count">0<span style="font-size:.4em;color:var(--muted)">/' + target + '</span></div>' +
        '<button class="btn btn-pink btn-wide" data-tap style="min-height:120px;font-size:1.5rem;margin-top:10px">¡Toca aquí!</button>' +
        '<p class="timer" id="clock">' + TIME_LIMIT + 's</p>' +
        '<div class="progress" style="width:100%"><i id="bar" style="width:100%"></i></div>' +
        '<p class="note">' + ui.esc(item.text) + '</p>' +
        '<p class="note">Toca con un solo dedo. El grupo vigila.</p>',
        '<div class="actions"><button class="btn btn-ghost btn-wide" data-giveup>Me rindo</button></div>'
      );

      const countEl = s.querySelector('#count');
      const clock = s.querySelector('#clock');
      const bar = s.querySelector('#bar');

      function finish(ok, reason) {
        if (done) return;
        done = true;
        if (timer) timer.stop();
        resolve({ ok: ok, reason: reason });
      }

      const timer = ui.timer(clock, bar, TIME_LIMIT, {
        warnAt: 5,
        onEnd: function () { finish(false, 'time'); }
      });

      s.querySelector('[data-tap]').addEventListener('click', function () {
        if (done) return;
        count += 1;
        ui.haptic('light');
        countEl.innerHTML = count + '<span style="font-size:.4em;color:var(--muted)">/' + target + '</span>';
        if (count >= target) {
          ui.sfx('ok');
          finish(true, 'done');
        }
      });
      s.querySelector('[data-giveup]').addEventListener('click', function () { finish(false, 'giveup'); });
    });
  }

  function challengeShake(name, item) {
    return new Promise(function (resolve) {
      let count = 0;
      let done = false;
      let stopReader = null;
      const target = Math.max(1, Number(item.count) || 20);

      const s = screenShell(
        name,
        'Sacude el móvil',
        '<p class="eyebrow">Sacude ' + target + ' veces</p>' +
        '<div class="bomb hot" id="bomb">📳</div>' +
        '<div class="big-number" id="count">0<span style="font-size:.4em;color:var(--muted)">/' + target + '</span></div>' +
        '<p class="timer" id="clock">' + TIME_LIMIT + 's</p>' +
        '<div class="progress" style="width:100%"><i id="bar" style="width:100%"></i></div>' +
        '<p class="note">' + ui.esc(item.text) + '</p>' +
        '<p class="note" id="sensor">Esperando el sensor…</p>',
        '<div class="actions"><button class="btn btn-ghost btn-wide" data-manual hidden>Contar a mano +1</button>' +
        '<button class="btn btn-ghost btn-wide" data-giveup>Me rindo</button></div>'
      );

      const countEl = s.querySelector('#count');
      const clock = s.querySelector('#clock');
      const bar = s.querySelector('#bar');
      const sensorNote = s.querySelector('#sensor');
      const manual = s.querySelector('[data-manual]');

      function finish(ok, reason) {
        if (done) return;
        done = true;
        if (timer) timer.stop();
        if (stopReader) stopReader();
        resolve({ ok: ok, reason: reason });
      }

      const timer = ui.timer(clock, bar, TIME_LIMIT, {
        warnAt: 5,
        onEnd: function () { finish(false, 'time'); }
      });

      function bump(n) {
        if (done) return;
        count += n;
        ui.haptic('medium');
        countEl.innerHTML = count + '<span style="font-size:.4em;color:var(--muted)">/' + target + '</span>';
        if (count >= target) {
          ui.sfx('ok');
          finish(true, 'done');
        }
      }

      const hasSensor = window.DeviceMotionEvent;
      if (hasSensor) {
        stopReader = motionReader(function (value) {
          if (value > 4) {
            ui.sfx('tick');
            bump(1);
          }
        });
        setTimeout(function () {
          if (!done) {
            sensorNote.textContent = 'Si el sensor no responde, cuenta a mano.';
            manual.hidden = false;
          }
        }, 1600);
      } else {
        sensorNote.textContent = 'Este dispositivo no tiene sensor: cuenta a mano.';
        manual.hidden = false;
      }

      manual.addEventListener('click', function () { bump(1); });
      s.querySelector('[data-giveup]').addEventListener('click', function () { finish(false, 'giveup'); });
    });
  }

  function challengeStill(name, item) {
    return new Promise(function (resolve) {
      let done = false;
      let stopReader = null;
      const seconds = Math.max(3, Number(item.seconds) || 10);

      const s = screenShell(
        name,
        'Mantén el móvil quieto',
        '<p class="eyebrow">Quieto ' + seconds + ' segundos</p>' +
        '<div class="bomb" id="bomb" style="animation:none">🤫</div>' +
        '<p class="timer" id="clock">' + seconds + 's</p>' +
        '<div class="progress" style="width:100%"><i id="bar" style="width:100%"></i></div>' +
        '<p class="note">' + ui.esc(item.text) + '</p>' +
        '<p class="note" id="sensor">Ni un movimiento. Mantén el pulso.</p>',
        '<div class="actions"><button class="btn btn-ghost btn-wide" data-moved hidden>Se movió (fallo)</button></div>'
      );

      const clock = s.querySelector('#clock');
      const bar = s.querySelector('#bar');
      const sensorNote = s.querySelector('#sensor');
      const moved = s.querySelector('[data-moved]');

      function finish(ok, reason) {
        if (done) return;
        done = true;
        if (timer) timer.stop();
        if (stopReader) stopReader();
        resolve({ ok: ok, reason: reason });
      }

      const timer = ui.timer(clock, bar, seconds, {
        warnAt: 5,
        onEnd: function () {
          ui.sfx('ok');
          finish(true, 'still');
        }
      });

      const hasSensor = window.DeviceMotionEvent;
      if (hasSensor) {
        const startedAt = Date.now();
        stopReader = motionReader(function (value) {
          if (Date.now() - startedAt < 900) return;
          if (value > 3.2) {
            ui.sfx('bad');
            ui.haptic('heavy');
            finish(false, 'moved');
          }
        });
        setTimeout(function () {
          if (!done) {
            sensorNote.textContent = 'Si el sensor no responde, el grupo decide.';
            moved.hidden = false;
          }
        }, 1600);
      } else {
        sensorNote.textContent = 'Sin sensor: el grupo decide si se movió.';
        moved.hidden = false;
      }

      moved.addEventListener('click', function () { finish(false, 'moved'); });
    });
  }

  B.games.dados = {
    id: 'dados',
    name: 'Dados de acción',
    emoji: '🎲',
    tagline: 'Retos físicos con el móvil',
    accent: '#ff7d5c',
    min: 2,
    max: 20,
    description: 'Retos con el propio móvil: mantenerlo quieto, sacudirlo o tocar la pantalla a toda velocidad. Nada peligroso, todo absurdo.',
    rules: [
      'El móvil pasa al jugador del turno.',
      'Cada reto pide quieto, agitar o tocar muchas veces.',
      'Si se consigue, el jugador reparte castigo; si no, bebe.',
      'El tiempo máximo de cada reto es corto: veinte segundos.',
      'Si el sensor falla, se cuenta a mano o decide el grupo.'
    ],
    play: async function (host) {
      const order = ui.shuffle(host.players);
      let idx = 0;
      let round = 0;
      store.countRound('dados');

      while (host.alive()) {
        const name = order[idx % order.length];
        const picked = store.pick('dados');
        const item = picked.item;
        if (!item) {
          ui.render(
            ui.gameTop('Sin retos', { kicker: 'Dados de acción' }) +
            '<div class="stage grow"><p class="hint">No hay retos disponibles.</p></div>' +
            '<div class="actions"><button class="btn btn-primary btn-wide" data-go="home">Volver</button></div>'
          );
          return;
        }
        if (picked.exhausted) ui.toast('Banco agotado: vuelve a empezar');

        round += 1;
        host.save({ round: round, player: name });

        if (item.kind === 'shake' || item.kind === 'still') {
          const ready = await ui.pass(name, {
            title: 'Dados de acción',
            eyebrow: 'Pasa el móvil a',
            hint: 'El reto necesita el sensor de movimiento. Mantén el móvil en la mano.'
          });
          if (!host.alive()) return;
          await ensureMotion();
          if (!host.alive()) return;
        }

        let result;
        if (item.kind === 'tap') result = await challengeTap(name, item);
        else if (item.kind === 'shake') result = await challengeShake(name, item);
        else result = await challengeStill(name, item);

        if (!host.alive()) return;

        const reward = store.settings.drinkMode === 'agua'
          ? 'reparte sorbos de agua'
          : store.settings.drinkMode === 'reto'
            ? 'reparte un reto'
            : 'reparte dos tragos';

        let headline = result.ok ? '¡Reto superado!' : 'Reto fallido';
        if (!result.ok && result.reason === 'moved') headline = 'Se movió';
        if (!result.ok && result.reason === 'time') headline = 'Se acabó el tiempo';

        const again = await ui.endRound({
          title: 'Resultado',
          kicker: 'Dados de acción · ronda ' + round,
          headline: headline,
          html: '<p class="hint" style="margin-top:6px">' + ui.esc(name) + ': «' + ui.esc(item.text) + '»</p>',
          body: result.ok
            ? name + ' lo consiguió y ' + reward + '.'
            : name + ' no lo consiguió: ' + B.drinkWord() + '.',
          again: 'Siguiente jugador',
          end: 'Terminar y ver resumen'
        });

        if (!host.alive()) return;
        if (again === 'end') { host.finish(); return; }
        idx += 1;
      }
    }
  };
})();
