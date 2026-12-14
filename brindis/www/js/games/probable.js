/* ¿Quién es más probable?: votación secreta y recuento anónimo. */
(function () {
  const B = (window.B = window.B || {});
  const ui = B.ui;
  const store = B.store;
  B.games = B.games || {};

  B.games.probable = {
    id: 'probable',
    name: '¿Quién es más probable?',
    emoji: '🤔',
    tagline: function () { return 'Voto secreto, el m?s votado ' + B.drinkWord(); },
    accent: '#7b6bff',
    min: 3,
    max: 12,
    options: [
      { key: 'allowSelf', label: '¿Se puede votar a uno mismo?', values: [{ label: 'No', value: false }, { label: 'Sí', value: true }], default: false }
    ],
    description: 'Sale una pregunta. Cada jugador vota en secreto a alguien y el más votado bebe. En caso de empate, beben los empatados.',
    rules: [
      'Se lee la pregunta en voz alta.',
      'El móvil pasa de uno en uno para votar en secreto.',
      'El más votado bebe. Si hay empate, beben los empatados.',
      'Los resultados se muestran sin decir quién votó a quién.',
      'Al terminar la noche verás al más votado en el resumen.'
    ],
    play: async function (host) {
      store.countRound('probable');
      let round = 0;

      while (host.alive()) {
        const picked = store.pick('probable');
        const item = picked.item;
        if (!item) {
          ui.render(
            ui.gameTop('Sin preguntas', { kicker: '¿Quién es más probable?' }) +
            '<div class="stage grow"><p class="hint">No hay preguntas disponibles.</p></div>' +
            '<div class="actions"><button class="btn btn-primary btn-wide" data-go="home">Volver</button></div>'
          );
          return;
        }
        if (picked.exhausted) ui.toast('Banco agotado: vuelve a empezar');

        round += 1;
        host.save({ round: round });

        const votes = {};
        for (const voter of host.players) {
          if (!host.alive()) return;
          await ui.pass(voter, {
            title: 'Voto secreto',
            eyebrow: 'Pasa el móvil a',
            hint: 'Vota sin que nadie vea la pantalla.'
          });
          if (!host.alive()) return;

          const candidates = host.config.allowSelf
            ? host.players.slice()
            : host.players.filter(function (n) { return n !== voter; });

          const target = await ui.ballot({
            title: 'Voto secreto',
            kicker: 'Pregunta ' + round,
            question: item.text,
            candidates: candidates,
            allowSkip: true
          });
          if (target) votes[target] = (votes[target] || 0) + 1;
        }

        if (!host.alive()) return;

        const entries = Object.keys(votes).sort(function (a, b) { return votes[b] - votes[a]; });
        const max = entries.length ? votes[entries[0]] : 0;
        const top = entries.filter(function (n) { return votes[n] === max; });
        top.forEach(function (n) { store.bumpStat('votes', n); });

        let headline = 'Nadie votó';
        let body = 'Se salva todo el mundo esta vez.';
        if (top.length === 1) {
          headline = top[0] + ' es el más probable';
          body = top[0] + ' ' + B.drinkWord() + '.';
        } else if (top.length > 1) {
          headline = 'Empate';
          body = 'Los empatados ' + B.drinkWordPlural() + ': ' + top.join(', ') + '.';
        }

        const again = await ui.endRound({
          title: 'Resultado',
          kicker: '¿Quién es más probable? · ' + round,
          headline: headline,
          html: '<p class="hint" style="margin-top:6px">' + ui.esc(item.text) + '</p>' + ui.tally(votes),
          body: body,
          again: 'Otra pregunta',
          end: 'Terminar y ver resumen'
        });

        if (!host.alive()) return;
        if (again === 'again') continue;
        host.finish();
        return;
      }
    }
  };
})();
