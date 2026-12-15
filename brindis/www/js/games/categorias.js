/* Categorías: di N palabras de la categoría antes de que acabe el tiempo. */
(function () {
  const B = (window.B = window.B || {});
  const ui = B.ui;
  const store = B.store;
  B.games = B.games || {};

  function challenge(name, category, target, seconds, item) {
    return new Promise(function (resolve) {
      let count = 0;
      let done = false;
      let timer = null;

      const s = ui.render(
        ui.gameTop('Categorías', { kicker: 'Turno de ' + name }) +
        '<div class="stage grow">' +
          '<p class="eyebrow">Di ' + target + ' cosas de</p>' +
          '<h2 class="display">' + ui.esc(category) + '</h2>' +
          '<div class="big-number" id="count">' + count + '<span class="of">/' + target + '</span></div>' +
          '<div class="progress" style="width:100%"><i id="bar" style="width:100%"></i></div>' +
          '<p class="timer" id="clock">' + seconds + 's</p>' +
          '<p class="note">Cada palabra válida, un toque. Sin repetir ni valer derivados.</p>' +
          ui.tools(item) +
        '</div>' +
        '<div class="actions">' +
          '<button class="btn btn-primary btn-wide" data-valid>Válida</button>' +
          '<button class="btn btn-ghost btn-wide" data-giveup>Me rindo</button>' +
        '</div>'
      );

      const clock = s.querySelector('#clock');
      const bar = s.querySelector('#bar');
      const countEl = s.querySelector('#count');
      const validBtn = s.querySelector('[data-valid]');

      function finish(ok, reason) {
        if (done) return;
        done = true;
        if (timer) timer.stop();
        resolve({ ok: ok, reason: reason || '', count: count });
      }

      function paint() {
        countEl.innerHTML = count + '<span class="of">/' + target + '</span>';
      }

      timer = ui.timer(clock, bar, seconds, {
        warnAt: 8,
        onEnd: function () {
          ui.sfx('bad');
          finish(false, 'time');
        }
      });

      validBtn.addEventListener('click', function () {
        if (done) return;
        count += 1;
        ui.sfx('ok');
        ui.haptic('light');
        paint();
        if (count >= target) finish(true, 'target');
      });

      s.querySelector('[data-giveup]').addEventListener('click', function () {
        finish(false, 'giveup');
      });

      ui.bindTools(s, item);
    });
  }

  B.games.categorias = {
    id: 'categorias',
    name: 'Categorías',
    tagline: 'Di las palabras antes de que acabe el tiempo',
    min: 2,
    max: 20,
    options: [
      {
        key: 'target',
        label: 'Palabras para ganar',
        values: [{ label: '3', value: 3 }, { label: '5', value: 5 }, { label: '7', value: 7 }],
        default: 5
      },
      {
        key: 'time',
        label: 'Tiempo',
        values: [{ label: '20 s', value: 20 }, { label: '30 s', value: 30 }, { label: '45 s', value: 45 }],
        default: 30
      }
    ],
    description: 'Un jugador recibe una categoría y tiene que nombrar varias cosas que encajen antes de que se acabe el tiempo. El grupo decide si cada palabra vale.',
    rules: [
      'Sale una categoría y un objetivo de palabras.',
      'El jugador dice palabras y las cuenta tocando “Válida”.',
      'El grupo puede rechazar repetidas o palabras que no encajen.',
      'Si llega al objetivo, reparte castigo; si no, bebe.',
      'El criterio del grupo manda: jugad con sentido del humor.'
    ],
    play: async function (host) {
      const order = ui.shuffle(host.players);
      let idx = 0;
      let round = 0;
      const target = Math.max(1, Number(host.config.target) || 5);
      const seconds = Math.max(5, Number(host.config.time) || 30);
      store.countRound('categorias');

      while (host.alive()) {
        const name = order[idx % order.length];
        const picked = store.pick('categorias');
        const item = picked.item;
        if (!item) {
          ui.render(
            ui.gameTop('Sin categorías', { kicker: 'Categorías' }) +
            '<div class="stage grow"><p class="hint">No hay categorías disponibles.</p></div>' +
            '<div class="actions"><button class="btn btn-primary btn-wide" data-go="home">Volver</button></div>'
          );
          return;
        }
        if (picked.exhausted) ui.toast('Banco agotado: vuelve a empezar');

        round += 1;
        host.save({ round: round, player: name });

        await ui.pass(name, {
          title: 'Categorías',
          eyebrow: 'Turno de',
          hint: 'Di ' + target + ' palabras en ' + seconds + ' segundos. El reloj empieza al pulsar.',
          action: 'Ver categoría'
        });
        if (!host.alive()) return;

        const result = await challenge(name, item.text, target, seconds, item);
        if (!host.alive()) return;

        const reward = store.settings.drinkMode === 'agua'
          ? 'reparte sorbos de agua'
          : store.settings.drinkMode === 'reto'
            ? 'reparte dos retos'
            : 'reparte tres tragos';

        const again = await ui.endRound({
          title: 'Resultado',
          kicker: 'Categorías, ronda ' + round,
          headline: result.ok ? '¡Objetivo conseguido!' : result.reason === 'giveup' ? 'Se rindió' : 'Tiempo agotado',
          html: '<p class="hint" style="margin-top:6px">' + ui.esc(name) + ' dijo <b>' + result.count + '</b> de <b>' + target + '</b> palabras de «' + ui.esc(item.text) + '».</p>',
          body: result.ok
            ? name + ' gana y ' + reward + '.'
            : name + ' no llegó: ' + B.drinkWord() + '.',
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
