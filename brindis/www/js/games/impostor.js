/* Impostor: todos con la misma palabra menos uno. */
(function () {
  const B = (window.B = window.B || {});
  const ui = B.ui;
  const store = B.store;
  B.games = B.games || {};

  function noContent() {
    ui.render(
      ui.gameTop('Sin palabras', { kicker: 'Impostor' }) +
      '<div class="stage grow"><p class="hint">No hay palabras para esta categoría. Añade frases propias o elige otra.</p></div>' +
      '<div class="actions"><button class="btn btn-primary btn-wide" data-go="home">Volver</button></div>'
    );
  }

  function discussion(host, seconds) {
    return new Promise(function (resolve) {
      let finished = false;
      let clock = null;

      const s = ui.render(
        ui.gameTop('Debate', { kicker: 'Impostor' }) +
        '<div class="stage grow">' +
          '<div class="end-art">' + B.art('impostor') + '</div>' +
          '<p class="eyebrow">Hablad por turnos</p>' +
          '<h2 class="display">¿Quién es el impostor?</h2>' +
          '<p class="hint">Cada uno dice una palabra relacionada con la vuestra. Sin repetir.</p>' +
          (seconds ? '<p class="timer" id="clock">' + seconds + 's</p>' +
            '<div class="progress" style="width:100%"><i id="bar" style="width:100%"></i></div>' : '') +
        '</div>' +
        '<div class="actions">' +
          '<button class="btn btn-primary btn-wide" data-vote>Ir a votar</button>' +
          (seconds ? '<button class="btn btn-ghost btn-wide" data-more>30 segundos más</button>' : '') +
        '</div>'
      );

      function finish() {
        if (finished) return;
        finished = true;
        if (clock) clock.stop();
        resolve();
      }

      const clockEl = s.querySelector('#clock');
      const barEl = s.querySelector('#bar');
      function startClock(secs) {
        if (!clockEl) return;
        if (clock) clock.stop();
        clockEl.textContent = secs + 's';
        if (barEl) barEl.style.width = '100%';
        clock = ui.timer(clockEl, barEl, secs, {
          warnAt: 10,
          onEnd: function () { ui.sfx('bad'); finish(); }
        });
      }
      if (seconds) startClock(seconds);

      s.querySelector('[data-vote]').addEventListener('click', function () { ui.sfx('tap'); finish(); });
      const more = s.querySelector('[data-more]');
      if (more) more.addEventListener('click', function () {
        startClock(30);
        ui.toast('30 segundos más');
      });
    });
  }

  B.games.impostor = {
    id: 'impostor',
    name: 'Impostor',
    tagline: 'Todos tienen la palabra menos uno',
    min: 3,
    max: 12,
    categories: true,
    options: [
      { key: 'impostors', label: 'Impostores', values: [{ label: '1', value: 1 }, { label: '2', value: 2 }], default: 1 },
      { key: 'hard', label: 'Modo difícil', values: [{ label: 'No', value: false }, { label: 'Sí', value: true }], default: false },
      { key: 'timer', label: 'Tiempo de debate', values: [{ label: '60 s', value: 60 }, { label: '90 s', value: 90 }, { label: '2 min', value: 120 }, { label: 'Libre', value: 0 }], default: 90 }
    ],
    description: 'Todos reciben la misma palabra menos el impostor, que solo sabe que lo es. Por turnos decís una palabra relacionada y luego votáis en secreto.',
    rules: [
      'Se reparte una palabra secreta a todos menos al impostor.',
      'Por turnos, cada jugador dice una palabra relacionada sin repetir.',
      'Después se vota en secreto a quien parezca impostor.',
      'Si lo descubren, bebe el impostor. Si no, beben los demás.',
      'Si el impostor adivina la palabra al ser descubierto, se salva.'
    ],
    play: async function (host) {
      const players = ui.shuffle(host.players);
      const cats = store.categories('impostor').filter(function (c) { return store.pool('impostor', { cat: c }).length > 0; });
      const cat = host.config.cat && cats.indexOf(host.config.cat) !== -1
        ? host.config.cat
        : cats[Math.floor(Math.random() * cats.length)];

      const pool = store.pool('impostor', { cat: cat });
      if (!pool.length) { noContent(); return; }

      const wordItem = store.pick('impostor', { cat: cat }).item;
      let decoy = null;
      if (host.config.hard) {
        const others = pool.filter(function (i) { return i.id !== wordItem.id; });
        if (others.length) decoy = others[Math.floor(Math.random() * others.length)].text;
      }

      const nImp = Math.max(1, Math.min(Number(host.config.impostors) || 1, players.length - 2));
      const impostors = players.slice(0, nImp);

      host.save({ cat: cat, round: (host.config.round || 0) + 1 });
      store.countRound('impostor');

      for (const name of players) {
        if (!host.alive()) return;
        const isImp = impostors.indexOf(name) !== -1;

        await ui.pass(name, {
          title: 'Impostor',
          eyebrow: 'Pasa el móvil a',
          hint: 'Solo tú puedes ver la pantalla.',
          countdown: 3,
          countdownText: 'Que nadie más mire'
        });
        if (!host.alive()) return;

        const html = isImp
          // misma composición que la carta normal: de lejos no se distingue quién es
          ? '<p class="eyebrow">Eres el</p>' +
            '<p class="reveal-big"' + ui.fit('Impostor') + '>Impostor</p>' +
            '<p class="reveal-soft">' +
              (decoy
                ? 'Tu palabra es <b>' + ui.esc(decoy) + '</b>. Haz como si fuera la buena.'
                : 'No conoces la palabra. Escucha, improvisa y disimula.') +
            '</p>'
          : '<p class="eyebrow">' + ui.esc(cat) + '</p>' +
            '<p class="reveal-big"' + ui.fit(wordItem.text) + '>' + ui.esc(wordItem.text) + '</p>';

        const res = await ui.card({
          title: 'Impostor',
          item: wordItem,
          flip: true,
          html: html,
          seconds: 10,
          action: 'Ocultar y pasar',
          note: isImp ? 'Que nadie descubra que eres el impostor.' : 'Memoriza la palabra. No la digas directamente.'
        });
        if (res === 'end') { host.finish(); return; }
      }

      if (!host.alive()) return;
      await discussion(host, Number(host.config.timer) || 0);
      if (!host.alive()) return;

      // Votación secreta
      const votes = {};
      for (const voter of players) {
        if (!host.alive()) return;
        await ui.pass(voter, {
          title: 'Votación',
          eyebrow: 'Vota en secreto',
          hint: 'Elige a quien creas que es el impostor.'
        });
        if (!host.alive()) return;
        const candidates = players.filter(function (n) { return n !== voter; });
        const target = await ui.ballot({
          title: 'Votación',
          kicker: 'Nadie verá tu voto',
          question: '¿Quién es el impostor?',
          candidates: candidates,
          allowSkip: true
        });
        if (target) votes[target] = (votes[target] || 0) + 1;
      }

      if (!host.alive()) return;

      let max = 0;
      Object.keys(votes).forEach(function (n) { if (votes[n] > max) max = votes[n]; });
      const top = Object.keys(votes).filter(function (n) { return votes[n] === max; });
      const tally = ui.tally(votes);

      let headline;
      let body;
      let caught = false;
      let votedOut = null;

      if (!top.length) {
        headline = impostors.length > 1 ? 'Nadie votó: ganan los impostores' : 'Nadie votó: gana el impostor';
        body = impostors.join(' y ') + (impostors.length > 1 ? ' se salvan' : ' se salva') + '; los demás ' + B.drinkWordPlural() + '.';
      } else if (top.length > 1) {
        headline = 'Empate: nadie sale';
        body = impostors.join(' y ') + (impostors.length > 1 ? ' se salvan' : ' se salva') + '; los demás ' + B.drinkWordPlural() + '.';
      } else {
        votedOut = top[0];
        caught = impostors.indexOf(votedOut) !== -1;
        headline = caught ? '¡Descubristeis al impostor!' : 'Os equivocasteis';
        body = caught
          ? 'Era ' + impostors.join(' y ') + '. ' + votedOut + ' ' + B.drinkWord() + '.'
          : votedOut + ' no era el impostor. ' + (impostors.length > 1 ? 'Se salvan ' : 'Se salva ') + impostors.join(' y ') + '; los demás ' + B.drinkWordPlural() + '.';
      }

      if (caught && votedOut) {
        const guess = await ui.choose({
          title: 'Última oportunidad',
          kicker: 'Impostor',
          question: '¿El impostor adivina la palabra?',
          subtitle: 'Que la diga en voz alta antes de responder.',
          options: [
            { label: 'Sí, la adivinó', hint: 'Se salva y los demás ' + B.drinkWordPlural(), value: 'yes' },
            { label: 'No la adivinó', hint: 'El impostor ' + B.drinkWord(), value: 'no' }
          ]
        });

        if (guess === 'yes') {
          impostors.forEach(function (n) { store.bumpStat('impostorEscapes', n); });
          headline = 'El impostor se salvó';
          body = 'Adivinó la palabra justo a tiempo. Los demás ' + B.drinkWordPlural() + '.';
        } else {
          headline = 'El impostor ' + B.drinkWord();
          body = 'La palabra era «' + wordItem.text + '».';
        }
      } else {
        impostors.forEach(function (n) { store.bumpStat('impostorEscapes', n); });
      }

      const again = await ui.endRound({
        title: 'Resultado',
        kicker: 'Impostor: ' + cat,
        artMotion: 'unmask',
        headline: headline,
        html: '<p class="hint" style="margin-top:6px">' + ui.esc(body) + '</p>' +
          (top.length === 1 ? tally : '') +
          '<p class="note" style="margin-top:10px">Palabra: <b>' + ui.esc(wordItem.text) + '</b>' +
          (caught && votedOut ? '<br>Impostor: <b>' + ui.esc(votedOut) + '</b>' : '') + '</p>',
        again: 'Otra ronda',
        end: 'Terminar y ver resumen'
      });

      if (!host.alive()) return;
      if (again === 'again') {
        host.config.round = (host.config.round || 0) + 1;
        return B.games.impostor.play(host);
      }
      host.finish();
    }
  };
})();
