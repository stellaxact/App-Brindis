/* Mentiroso: una afirmación sobre un jugador. ¿Verdad o mentira? */
(function () {
  const B = (window.B = window.B || {});
  const ui = B.ui;
  const store = B.store;
  B.games = B.games || {};

  function guessBallot(voter, claim, subject, isSubject) {
    const pass = isSubject
      ? ui.pass(voter, {
          title: 'Tu afirmación',
          eyebrow: 'Responde en secreto',
          hint: 'Marca si es verdad sobre ti. El grupo no verá tu respuesta.'
        })
      : ui.pass(voter, {
          title: 'Voto secreto',
          eyebrow: 'Pasa el móvil a',
          hint: 'Di si crees que es verdad. Nadie verá tu voto.'
        });

    return pass.then(function () {
      return ui.ballot({
        title: isSubject ? '¿Es verdad sobre ti?' : '¿Verdad o mentira?',
        kicker: isSubject ? 'Solo tú lo ves' : 'Sobre ' + subject,
        question: claim,
        candidates: ['Verdad', 'Mentira'],
        allowSkip: false
      });
    });
  }

  B.games.mentiroso = {
    id: 'mentiroso',
    name: 'Mentiroso',
    emoji: '🤥',
    tagline: 'Una frase sobre ti: ¿verdad o mentira?',
    accent: '#3fe0b0',
    min: 3,
    max: 12,
    description: 'Sale una afirmación sobre un jugador. Esa persona marca en secreto si es verdad y el resto vota si se la cree. Si aciertan, bebe; si no, bebéis vosotros.',
    rules: [
      'El móvil pasa primero al protagonista, que marca en secreto si la frase es verdad.',
      'Después vota cada jugador en secreto: verdad o mentira.',
      'Si la mayoría acierta, el protagonista bebe.',
      'Si la mayoría falla, beben los demás.',
      'En caso de empate, la duda no salva a nadie: bebe el protagonista.'
    ],
    play: async function (host) {
      const order = ui.shuffle(host.players);
      let idx = 0;
      let round = 0;
      store.countRound('mentiroso');

      while (host.alive()) {
        const subject = order[idx % order.length];
        const picked = store.pick('mentiroso');
        const item = picked.item;
        if (!item) {
          ui.render(
            ui.gameTop('Sin frases', { kicker: 'Mentiroso' }) +
            '<div class="stage grow"><p class="hint">No hay afirmaciones disponibles.</p></div>' +
            '<div class="actions"><button class="btn btn-primary btn-wide" data-go="home">Volver</button></div>'
          );
          return;
        }
        if (picked.exhausted) ui.toast('Banco agotado: vuelve a empezar');

        round += 1;
        host.save({ round: round, subject: subject });

        const actual = await guessBallot(subject, item.text, subject, true);
        if (!host.alive()) return;

        const votes = { Verdad: 0, Mentira: 0 };
        for (const voter of host.players) {
          if (voter === subject) continue;
          if (!host.alive()) return;
          const guess = await guessBallot(voter, item.text, subject, false);
          if (!host.alive()) return;
          if (guess === 'Verdad' || guess === 'Mentira') votes[guess] += 1;
        }
        if (!host.alive()) return;

        const majority = votes.Verdad > votes.Mentira
          ? 'Verdad'
          : votes.Mentira > votes.Verdad
            ? 'Mentira'
            : null;

        let headline;
        let body;
        if (!majority) {
          headline = 'Empate: la duda no salva';
          body = 'Nadie se decide, así que ' + subject + ' ' + B.drinkWord() + '. La respuesta era: ' + actual + '.';
        } else if (majority === actual) {
          headline = actual === 'Mentira' ? 'Le pillaron la mentira' : 'Acertaron';
          body = actual === 'Mentira'
            ? 'La mayoría no se creyó la mentira: ' + subject + ' ' + B.drinkWord() + '.'
            : 'La mayoría creyó la verdad: ' + subject + ' ' + B.drinkWord() + '.';
        } else {
          headline = 'Se la colaron';
          body = 'La mayoría se equivocó: los demás ' + B.drinkWordPlural() + '. La respuesta era: ' + actual + '.';
        }

        if (actual === 'Mentira' && majority === 'Verdad') store.bumpStat('lieWins', subject);

        const again = await ui.endRound({
          title: 'Resultado',
          kicker: 'Mentiroso · ronda ' + round,
          headline: headline,
          html:
            '<p class="hint" style="margin-top:6px">«' + ui.esc(item.text) + '»</p>' +
            '<p class="note" style="margin-top:10px">Respuesta de ' + ui.esc(subject) + ': <b>' + ui.esc(actual) + '</b></p>' +
            ui.tally(votes),
          body: body,
          again: 'Otra frase',
          end: 'Terminar y ver resumen'
        });

        if (!host.alive()) return;
        if (again === 'end') { host.finish(); return; }
        idx += 1;
      }
    }
  };
})();
