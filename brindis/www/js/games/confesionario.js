/* Confesionario: una pregunta incómoda por turno, con opción de pasar. */
(function () {
  const B = (window.B = window.B || {});
  const ui = B.ui;
  const store = B.store;
  B.games = B.games || {};

  function confessionScreen(name, item, round) {
    return new Promise(function (resolve) {
      const s = ui.render(
        ui.gameTop('Confesionario', { kicker: 'Turno de ' + name }) +
        '<div class="stage grow">' +
          '<p class="eyebrow">Confiesa o pasa</p>' +
          '<div class="reveal tone-pink">' +
            '<p class="reveal-soft" style="margin:0;font-size:.78rem;letter-spacing:.12em;text-transform:uppercase">' + ui.esc(name) + ', cuéntanos</p>' +
            '<p class="reveal-text" style="margin-top:10px">' + ui.esc(item.text) + '</p>' +
          '</div>' +
          '<p class="note">Nadie está obligado a contar nada. Si pasas, ' + B.drinkWord() + '.</p>' +
          ui.tools(item) +
        '</div>' +
        '<div class="actions">' +
          '<button class="btn btn-primary btn-wide" data-next>Confesado</button>' +
          '<button class="btn btn-ghost btn-wide" data-pass>Paso · ' + ui.esc(B.drinkWord()) + '</button>' +
          '<button class="btn btn-ghost btn-wide" data-end>Terminar y ver resumen</button>' +
        '</div>'
      );
      function done(value) { resolve(value); }
      s.querySelector('[data-next]').addEventListener('click', function () { ui.sfx('ok'); done('next'); });
      s.querySelector('[data-pass]').addEventListener('click', function () { ui.sfx('bad'); done('next'); });
      s.querySelector('[data-end]').addEventListener('click', function () { done('end'); });
      ui.bindTools(s, item);
    });
  }

  B.games.confesionario = {
    id: 'confesionario',
    name: 'Confesionario',
    emoji: '🕯️',
    tagline: 'Una verdad por turno, o un trago',
    accent: '#c06bff',
    min: 2,
    max: 20,
    levels: ['suave', 'picante', 'extremo'],
    description: 'Por turnos, cada jugador recibe una pregunta para confesar algo. Puede contar la verdad o pasar bebiendo. Sin presiones: cada uno decide hasta dónde llega.',
    rules: [
      'El móvil llega a un jugador y solo él lee la pregunta.',
      'Puede confesar en voz alta o pasar y beber.',
      'Nadie puede obligar a otro a contar algo.',
      'Las confesiones no se repiten fuera de la partida.',
      'Elegid el nivel antes de empezar para no incomodar a nadie.'
    ],
    play: async function (host) {
      const order = ui.shuffle(host.players);
      let idx = 0;
      let round = 0;
      store.countRound('confesionario');

      while (host.alive()) {
        const name = order[idx % order.length];
        const picked = store.pick('confesionario', { level: host.level });
        const item = picked.item;
        if (!item) {
          ui.render(
            ui.gameTop('Sin preguntas', { kicker: 'Confesionario' }) +
            '<div class="stage grow"><p class="hint">No hay preguntas para este nivel. Añade frases propias o cambia de nivel.</p></div>' +
            '<div class="actions"><button class="btn btn-primary btn-wide" data-go="home">Volver</button></div>'
          );
          return;
        }
        if (picked.exhausted) ui.toast('Banco agotado: vuelve a empezar');

        round += 1;
        host.save({ round: round, player: name });

        await ui.pass(name, {
          title: 'Confesionario',
          eyebrow: 'Pasa el móvil a',
          hint: 'Solo tú lees la pregunta hasta que decidas contarla.'
        });
        if (!host.alive()) return;

        const res = await confessionScreen(name, item, round);
        if (!host.alive()) return;
        if (res === 'end') { host.finish(); return; }
        idx += 1;
      }
    }
  };
})();
