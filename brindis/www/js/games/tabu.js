/* Tabú: describe la palabra sin decir las cinco prohibidas. */
(function () {
  const B = (window.B = window.B || {});
  const ui = B.ui;
  const store = B.store;
  B.games = B.games || {};

  function challenge(name, item, seconds) {
    return new Promise(function (resolve) {
      let done = false;
      let timer = null;

      const forbidden = (item.forbidden || []).map(function (w) {
        return '<span class="chip" style="cursor:default;min-height:34px;font-size:.8rem">' + ui.esc(w) + '</span>';
      }).join('');

      const s = ui.render(
        ui.gameTop('Tabú', { kicker: 'Turno de ' + name }) +
        '<div class="stage grow">' +
          '<p class="eyebrow">Describe sin decir</p>' +
          '<div class="reveal tone-pink" style="width:100%">' +
            '<p class="reveal-big" style="font-size:clamp(2rem,10vw,3.2rem)">' + ui.esc(item.text) + '</p>' +
            (forbidden
              ? '<p class="note" style="margin-top:12px;letter-spacing:.1em;text-transform:uppercase;font-size:.7rem">Prohibidas</p>' +
                '<div class="chips" style="justify-content:center;margin-top:8px">' + forbidden + '</div>'
              : '<p class="note" style="margin-top:10px">Sin palabras prohibidas: improvisa.</p>') +
          '</div>' +
          '<p class="timer" id="clock">' + seconds + 's</p>' +
          '<div class="progress" style="width:100%"><i id="bar" style="width:100%"></i></div>' +
          '<p class="note">El resto adivina. No vale decir la palabra ni sus derivados.</p>' +
          ui.tools(item) +
        '</div>' +
        '<div class="actions">' +
          '<button class="btn btn-primary btn-wide" data-ok>¡La adivinaron!</button>' +
          '<button class="btn btn-ghost btn-wide" data-fail>No la adivinaron</button>' +
        '</div>'
      );

      const clock = s.querySelector('#clock');
      const bar = s.querySelector('#bar');

      function finish(ok, reason) {
        if (done) return;
        done = true;
        if (timer) timer.stop();
        resolve({ ok: ok, reason: reason || '' });
      }

      timer = ui.timer(clock, bar, seconds, {
        warnAt: 10,
        onEnd: function () {
          ui.sfx('bad');
          finish(false, 'time');
        }
      });

      s.querySelector('[data-ok]').addEventListener('click', function () { ui.sfx('ok'); finish(true, 'guessed'); });
      s.querySelector('[data-fail]').addEventListener('click', function () { finish(false, 'fail'); });
      ui.bindTools(s, item);
    });
  }

  B.games.tabu = {
    id: 'tabu',
    name: 'Tabú',
    emoji: '🚫',
    tagline: 'Describe la palabra sin decir las prohibidas',
    accent: '#ff4f8b',
    min: 2,
    max: 20,
    options: [
      {
        key: 'time',
        label: 'Tiempo por palabra',
        values: [{ label: '60 s', value: 60 }, { label: '90 s', value: 90 }, { label: '2 min', value: 120 }],
        default: 60
      }
    ],
    description: 'Un jugador ve una palabra y cinco términos prohibidos. Tiene que hacer que el grupo la adivine sin decir ninguna de las prohibidas.',
    rules: [
      'El móvil se pasa al jugador del turno: solo él ve la palabra.',
      'Describe la palabra sin decirla ni usar las cinco prohibidas.',
      'El grupo adivina en voz alta antes de que se acabe el tiempo.',
      'Si la adivinan, el jugador reparte castigo; si no, bebe.',
      'No valen gestos con el móvil ni deletrear la palabra.'
    ],
    play: async function (host) {
      const order = ui.shuffle(host.players);
      let idx = 0;
      let round = 0;
      const seconds = Math.max(10, Number(host.config.time) || 60);
      store.countRound('tabu');

      while (host.alive()) {
        const name = order[idx % order.length];
        const picked = store.pick('tabu');
        const item = picked.item;
        if (!item) {
          ui.render(
            ui.gameTop('Sin palabras', { kicker: 'Tabú' }) +
            '<div class="stage grow"><p class="hint">No hay palabras disponibles.</p></div>' +
            '<div class="actions"><button class="btn btn-primary btn-wide" data-go="home">Volver</button></div>'
          );
          return;
        }
        if (picked.exhausted) ui.toast('Banco agotado: vuelve a empezar');

        round += 1;
        host.save({ round: round, player: name });

        await ui.pass(name, {
          title: 'Tabú',
          eyebrow: 'Pasa el móvil a',
          hint: 'Solo tú ves la palabra. Mantén la pantalla oculta al resto.'
        });
        if (!host.alive()) return;

        const result = await challenge(name, item, seconds);
        if (!host.alive()) return;

        const reward = store.settings.drinkMode === 'agua'
          ? 'reparte sorbos de agua'
          : store.settings.drinkMode === 'reto'
            ? 'reparte dos retos'
            : 'reparte dos tragos';

        const again = await ui.endRound({
          title: 'Resultado',
          kicker: 'Tabú · ronda ' + round,
          headline: result.ok ? '¡La adivinaron!' : 'No la adivinaron',
          html:
            '<p class="hint" style="margin-top:6px">Palabra: <b>' + ui.esc(item.text) + '</b>' +
            (item.forbidden && item.forbidden.length ? ' · Prohibidas: ' + ui.esc(item.forbidden.join(', ')) : '') + '</p>',
          body: result.ok
            ? name + ' lo bordó y ' + reward + '.'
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
