/* Yo nunca: frases por nivel. */
(function () {
  const B = (window.B = window.B || {});
  const ui = B.ui;
  const store = B.store;
  B.games = B.games || {};

  B.games.nunca = {
    id: 'nunca',
    name: 'Yo nunca',
    emoji: '🙊',
    tagline: function () { return 'Quien lo haya hecho, ' + B.drinkWord(); },
    accent: '#ffb547',
    min: 2,
    max: 20,
    levels: ['suave', 'picante', 'extremo'],
    description: 'Sale una frase que empieza por «Yo nunca…». Quien lo haya hecho, bebe. Hay tres niveles para adaptarse al grupo.',
    rules: [
      'Se lee la frase en voz alta.',
      'Quien lo haya hecho, bebe (o cumple el castigo elegido).',
      'Nadie está obligado a contar nada: se puede pasar.',
      'Las frases no se repiten hasta agotar el banco.',
      'Puedes guardar frases como favoritas o reportar las que no funcionen.'
    ],
    play: async function (host) {
      store.countRound('nunca');
      let round = 0;

      while (host.alive()) {
        const picked = store.pick('nunca', { level: host.level });
        const item = picked.item;
        if (!item) {
          ui.render(
            ui.gameTop('Sin frases', { kicker: 'Yo nunca' }) +
            '<div class="stage grow"><p class="hint">No hay frases para este nivel. Añade frases propias o cambia de nivel.</p></div>' +
            '<div class="actions"><button class="btn btn-primary btn-wide" data-go="home">Volver</button></div>'
          );
          return;
        }
        if (picked.exhausted) ui.toast('Banco agotado: vuelve a empezar');

        round += 1;
        host.save({ round: round, level: host.level });

        const res = await ui.card({
          title: 'Yo nunca',
          kicker: 'Ronda ' + round,
          text: item.text,
          tone: 'pink',
          item: item,
          note: 'Quien lo haya hecho, ' + B.drinkWord() + '. Si no quieres contar nada, pasa.',
          action: 'Siguiente frase',
          endLabel: 'Terminar'
        });

        if (!host.alive()) return;
        if (res === 'end') { host.finish(); return; }
      }
    }
  };
})();
