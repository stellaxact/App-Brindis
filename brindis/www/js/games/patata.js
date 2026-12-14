/* La patata caliente: pasa el móvil antes de que explote. */
(function () {
  const B = (window.B = window.B || {});
  const ui = B.ui;
  const store = B.store;
  B.games = B.games || {};

  function ranges(mode) {
    if (mode === 'short') return [8, 18];
    if (mode === 'long') return [30, 60];
    return [15, 35];
  }

  function waitReady(round) {
    return new Promise(function (resolve) {
      const s = ui.render(
        ui.gameTop('La patata', { kicker: 'Ronda ' + round }) +
        '<div class="stage grow">' +
          '<div class="bomb">🥔</div>' +
          '<h2 class="display">La patata está caliente</h2>' +
          '<p class="hint">Pásala de mano en mano sin parar. Cuando explote, quien la tenga cumple el castigo.</p>' +
          '<p class="note">Consejo: el móvil no avisa antes de explotar. Pásalo rápido.</p>' +
        '</div>' +
        '<div class="actions">' +
          '<button class="btn btn-primary btn-wide" data-start>Empezar ronda</button>' +
          '<button class="btn btn-ghost btn-wide" data-end>Terminar y ver resumen</button>' +
        '</div>'
      );
      s.querySelector('[data-start]').addEventListener('click', function () { resolve('start'); });
      s.querySelector('[data-end]').addEventListener('click', function () { resolve('end'); });
    });
  }

  function countdown(seconds) {
    return new Promise(function (resolve) {
      let left = seconds;
      let stopped = false;

      const s = ui.render(
        ui.gameTop('¡Pásala!', { kicker: 'La patata' }) +
        '<div class="stage grow">' +
          '<div class="bomb" id="bomb">🥔</div>' +
          '<p class="timer" id="clock" style="font-size:2.4rem">' + left + 's</p>' +
          '<p class="hint">Pásala antes de que explote.</p>' +
        '</div>'
      );

      const clock = s.querySelector('#clock');
      const bomb = s.querySelector('#bomb');

      const id = setInterval(function () {
        if (stopped) return;
        if (clock.isConnected === false) {
          stopped = true;
          clearInterval(id);
          return;
        }
        left -= 1;
        if (left <= 0) {
          stopped = true;
          clearInterval(id);
          clock.textContent = '¡BOOM!';
          bomb.classList.add('hot');
          ui.sfx('boom');
          ui.haptic('heavy');
          setTimeout(resolve, 850);
          return;
        }
        clock.textContent = left + 's';
        if (left <= 5) {
          bomb.classList.add('hot');
          clock.classList.add('warn');
          ui.sfx('tick');
          ui.haptic('light');
        }
      }, 1000);

      // si el usuario sale de la pantalla no dejamos el intervalo vivo
      window.addEventListener('popstate', function () { stopped = true; clearInterval(id); }, { once: true });
    });
  }

  B.games.patata = {
    id: 'patata',
    name: 'La patata',
    emoji: '🥔',
    tagline: 'Pásala antes de que explote',
    accent: '#ff4f8b',
    min: 2,
    max: 20,
    levels: ['suave', 'picante', 'extremo'],
    options: [
      {
        key: 'duration',
        label: 'Duración de la mecha',
        values: [
          { label: 'Corta', value: 'short' },
          { label: 'Normal', value: 'normal' },
          { label: 'Larga', value: 'long' }
        ],
        default: 'normal'
      }
    ],
    description: 'El móvil es una patata caliente: se pasa de mano en mano hasta que explota. Quien la tenga al estallar cumple un castigo.',
    rules: [
      'El móvil se pasa al jugador de la derecha sin parar.',
      'La mecha dura un tiempo aleatorio: nadie sabe cuándo estalla.',
      'Quien tenga el móvil al explotar cumple el castigo.',
      'Los castigos salen del nivel elegido.',
      'Se puede jugar la ronda sin beber usando el modo agua o reto.'
    ],
    play: async function (host) {
      let round = 0;
      const [min, max] = ranges(host.config.duration);

      while (host.alive()) {
        round += 1;
        const ready = await waitReady(round);
        if (!host.alive()) return;
        if (ready === 'end') { host.finish(); return; }

        const seconds = ui.randInt(min, max);
        await countdown(seconds);
        if (!host.alive()) return;

        const picked = store.pick('patata', { level: host.level });
        const item = picked.item;
        if (!item) {
          ui.render(
            ui.gameTop('Sin castigos', { kicker: 'La patata' }) +
            '<div class="stage grow"><p class="hint">No hay castigos para este nivel. Añade frases propias o cambia de nivel.</p></div>' +
            '<div class="actions"><button class="btn btn-primary btn-wide" data-go="home">Volver</button></div>'
          );
          return;
        }
        if (picked.exhausted) ui.toast('Banco agotado: vuelve a empezar');

        store.countRound('patata');
        host.save({ round: round, last: item.id });

        const res = await ui.card({
          title: '¡BOOM!',
          kicker: 'La patata · ronda ' + round,
          eyebrow: 'Quien tenga el móvil, cumple',
          text: item.text,
          tone: 'pink',
          item: item,
          note: 'Sin excusas. Después, la patata vuelve a empezar.',
          action: 'Otra patata',
          endLabel: 'Terminar y ver resumen'
        });

        if (!host.alive()) return;
        if (res === 'end') { host.finish(); return; }
      }
    }
  };
})();
