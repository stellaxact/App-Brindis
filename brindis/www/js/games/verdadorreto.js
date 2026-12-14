/* Verdad o reto: por turnos, el jugador elige o decide el azar. */
(function () {
  const B = (window.B = window.B || {});
  const ui = B.ui;
  const store = B.store;
  B.games = B.games || {};

  function noContent() {
    ui.render(
      ui.gameTop('Sin frases', { kicker: 'Verdad o reto' }) +
      '<div class="stage grow"><p class="hint">No hay frases para este nivel. Añade frases propias o cambia de nivel.</p></div>' +
      '<div class="actions"><button class="btn btn-primary btn-wide" data-go="home">Volver</button></div>'
    );
  }

  function turnScreen(opts) {
    return new Promise(function (resolve) {
      const s = ui.render(
        ui.gameTop(opts.title, { kicker: opts.name }) +
        '<div class="stage grow">' +
          '<p class="eyebrow">' + ui.esc(opts.kindLabel) + '</p>' +
          '<div class="reveal tone-' + opts.tone + '">' +
            '<p class="reveal-text">' + ui.esc(opts.text) + '</p>' +
            (opts.note ? '<p class="reveal-soft">' + ui.esc(opts.note) + '</p>' : '') +
          '</div>' +
          (opts.seconds ? '<p class="timer" id="clock">' + opts.seconds + 's</p>' +
            '<div class="progress" style="width:100%"><i id="bar" style="width:100%"></i></div>' : '') +
          ui.tools(opts.item) +
        '</div>' +
        '<div class="actions">' +
          '<button class="btn btn-primary btn-wide" data-next>' + ui.esc(opts.action || 'Siguiente turno') + '</button>' +
          '<button class="btn btn-ghost btn-wide" data-end>Terminar y ver resumen</button>' +
        '</div>'
      );

      let timer = null;
      const clock = s.querySelector('#clock');
      const bar = s.querySelector('#bar');
      if (opts.seconds && clock) {
        timer = ui.timer(clock, bar, opts.seconds, {
          warnAt: 5,
          onEnd: function () { ui.sfx('bad'); ui.haptic('medium'); }
        });
      }

      function done(value) {
        if (timer) timer.stop();
        resolve(value);
      }

      s.querySelector('[data-next]').addEventListener('click', function () { ui.sfx('tap'); done('next'); });
      s.querySelector('[data-end]').addEventListener('click', function () { done('end'); });
      ui.bindTools(s, opts.item);
    });
  }

  B.games.verdadorreto = {
    id: 'verdadorreto',
    name: 'Verdad o reto',
    emoji: '🎭',
    tagline: 'Elige verdad o reto, sin escapatoria',
    accent: '#ff7d5c',
    min: 2,
    max: 20,
    levels: ['suave', 'picante', 'extremo'],
    options: [
      {
        key: 'pick',
        label: '¿Quién elige?',
        values: [{ label: 'El jugador', value: 'player' }, { label: 'El azar', value: 'random' }],
        default: 'player'
      },
      {
        key: 'timer',
        label: 'Tiempo para responder',
        values: [{ label: 'Sin límite', value: 0 }, { label: '20 s', value: 20 }, { label: '30 s', value: 30 }],
        default: 0
      }
    ],
    description: 'Por turnos, cada jugador elige verdad o reto. Si pasa, bebe. Los niveles van de suave a extremo para adaptarse al grupo.',
    rules: [
      'El móvil rota de jugador en jugador.',
      'Quien tiene el turno elige verdad o reto.',
      'Si no responde o no cumple el reto, bebe (o agua o reto, según Ajustes).',
      'Nadie está obligado a contar algo que no quiera: puede pasar y beber.',
      'Las frases no cambian de nivel solas: elegid el nivel antes de empezar.'
    ],
    play: async function (host) {
      const order = ui.shuffle(host.players);
      let idx = 0;
      let round = 0;
      store.countRound('verdadorreto');

      while (host.alive()) {
        const name = order[idx % order.length];
        let kind = host.config.pick === 'random'
          ? (Math.random() < 0.5 ? 'verdad' : 'reto')
          : null;

        if (!kind) {
          const chosen = await ui.choose({
            title: 'Verdad o reto',
            kicker: 'Turno de ' + name,
            question: '¿Qué eliges?',
            subtitle: 'Si pasas, ' + B.drinkWord() + '.',
            options: [
              { label: 'Verdad', hint: 'Responde con sinceridad', value: 'verdad' },
              { label: 'Reto', hint: 'Cumple el reto o ' + B.drinkWord(), value: 'reto' }
            ]
          });
          if (!host.alive()) return;
          kind = chosen;
        }

        const picked = store.pick('verdadorreto', { level: host.level, cat: kind });
        const item = picked.item;
        if (!item) { noContent(); return; }
        if (picked.exhausted) ui.toast('Banco agotado: vuelve a empezar');

        round += 1;
        host.save({ round: round });

        const isTruth = kind === 'verdad';
        const res = await turnScreen({
          name: name,
          title: isTruth ? 'Verdad' : 'Reto',
          kindLabel: isTruth ? 'Responde con sinceridad' : 'Cumple el reto',
          tone: isTruth ? 'mint' : 'pink',
          text: item.text,
          note: isTruth
            ? 'Si no quieres responder, ' + B.drinkWord() + '.'
            : 'Si no lo cumples, ' + B.drinkWord() + '.',
          seconds: Number(host.config.timer) || 0,
          item: item,
          action: 'Hecho · Siguiente turno'
        });

        if (!host.alive()) return;
        if (res === 'end') { host.finish(); return; }

        idx += 1;
      }
    }
  };
})();
