/* Preferirías: dos opciones, voto secreto, la minoría bebe. */
(function () {
  const B = (window.B = window.B || {});
  const ui = B.ui;
  const store = B.store;
  B.games = B.games || {};

  B.games.preferirias = {
    id: 'preferirias',
    name: 'Preferirías',
    tagline: 'Elige A o B y que decida la minoría',
    min: 2,
    max: 20,
    description: 'Salen dos opciones imposibles. Todos votan en secreto y la minoría bebe. Si hay empate, no se salva nadie.',
    rules: [
      'Se leen las dos opciones en voz alta.',
      'El móvil pasa de uno en uno para votar en secreto.',
      'La opción menos votada bebe.',
      'Si hay empate, beben todos. Si todos eligen lo mismo, no bebe nadie.',
      'No hay respuestas correctas: solo decisiones difíciles.'
    ],
    play: async function (host) {
      store.countRound('preferirias');
      let round = 0;

      while (host.alive()) {
        const picked = store.pick('preferirias');
        const item = picked.item;
        if (!item) {
          ui.render(
            ui.gameTop('Sin dilemas', { kicker: 'Preferirías' }) +
            '<div class="stage grow"><p class="hint">No hay dilemas disponibles.</p></div>' +
            '<div class="actions"><button class="btn btn-primary btn-wide" data-go="home">Volver</button></div>'
          );
          return;
        }
        if (picked.exhausted) ui.toast('Banco agotado: vuelve a empezar');

        const parts = String(item.text).split('|');
        const a = (parts[0] || '').trim();
        const b = (parts[1] || '').trim();
        if (!a || !b) continue;

        round += 1;
        host.save({ round: round });

        const votes = { a: 0, b: 0 };
        for (const voter of host.players) {
          if (!host.alive()) return;
          await ui.pass(voter, {
            title: 'Voto secreto',
            eyebrow: 'Pasa el móvil a',
            hint: 'Elige sin que nadie vea la pantalla.'
          });
          if (!host.alive()) return;

          const target = await ui.ballot({
            title: 'Preferirías',
            kicker: 'Dilema ' + round,
            question: '¿Qué preferirías?',
            candidates: [a, b],
            allowSkip: true
          });
          if (target === a) votes.a += 1;
          if (target === b) votes.b += 1;
        }

        if (!host.alive()) return;

        let headline;
        let body;
        if (!votes.a && !votes.b) {
          headline = 'Nadie votó';
          body = 'Se salva todo el mundo esta vez.';
        } else if (!votes.a || !votes.b) {
          headline = 'Todos de acuerdo';
          body = 'No hay minoría: esta vez os libráis.';
        } else if (votes.a === votes.b) {
          headline = 'Empate';
          body = 'Aquí no se salva nadie: todos ' + B.drinkWordPlural() + '.';
        } else if (votes.a < votes.b) {
          headline = 'Minoría: ' + a;
          body = 'Quienes eligieron «' + a + '» ' + B.drinkWordPlural() + '.';
        } else {
          headline = 'Minoría: ' + b;
          body = 'Quienes eligieron «' + b + '» ' + B.drinkWordPlural() + '.';
        }

        const again = await ui.endRound({
          title: 'Resultado',
          kicker: 'Preferirías, ronda ' + round,
          headline: headline,
          html: '<div class="list" style="width:100%;margin-top:8px">' +
            '<div class="result-row"><span class="rname">' + ui.esc(a) + '</span><span class="bar"><i style="width:' + Math.round((votes.a / Math.max(1, host.players.length)) * 100) + '%"></i></span><span class="rcount">' + votes.a + '</span></div>' +
            '<div class="result-row"><span class="rname">' + ui.esc(b) + '</span><span class="bar"><i style="width:' + Math.round((votes.b / Math.max(1, host.players.length)) * 100) + '%"></i></span><span class="rcount">' + votes.b + '</span></div>' +
            '</div>',
          body: body,
          again: 'Otro dilema',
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
