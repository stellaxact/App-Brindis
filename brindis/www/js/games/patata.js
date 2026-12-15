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
          '<div class="prop">' + B.art('patata') + '</div>' +
          '<h2 class="display">La patata está caliente</h2>' +
          '<p class="hint">Pásala de mano en mano sin parar. Cuando explote, quien la tenga cumple el castigo.</p>' +
          '<p class="note">El tictac se acelera, pero nadie sabe cuándo explota.</p>' +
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

  /* La mecha es secreta: solo se oye un tictac que se acelera. */
  function burn(seconds) {
    return new Promise(function (resolve) {
      const s = ui.render(
        ui.gameTop('¡Pásala!', { kicker: 'La patata' }) +
        '<div class="stage grow stage-center">' +
          '<div class="prop" id="potato">' + B.art('patata') + '</div>' +
          '<h2 class="display" id="potato-text">Pásala ya</h2>' +
        '</div>'
      );
      const potato = s.querySelector('#potato');
      const STEP = 100;
      let elapsed = 0;
      let nextTick = 0;

      const id = setInterval(function () {
        if (!potato.isConnected) { clearInterval(id); return; }
        if (ui.paused()) return;
        elapsed += STEP / 1000;
        if (elapsed >= seconds) {
          clearInterval(id);
          s.querySelector('#potato-text').textContent = '¡Bum!';
          potato.classList.add('hot');
          ui.sfx('boom');
          ui.haptic('heavy');
          setTimeout(resolve, 850);
          return;
        }
        if (elapsed >= nextTick) {
          ui.sfx('tick');
          ui.haptic('light');
          nextTick = elapsed + Math.max(0.25, 1 - 0.75 * (elapsed / seconds));
        }
      }, STEP);
    });
  }

  B.games.patata = {
    id: 'patata',
    name: 'La patata',
    tagline: 'Pásala antes de que explote',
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
        await burn(seconds);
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
          title: '¡Bum!',
          kicker: 'La patata, ronda ' + round,
          eyebrow: 'Quien tenga el móvil, cumple',
          text: item.text,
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
