/* Rey de la barra: cartas con una orden cada una. */
(function () {
  const B = (window.B = window.B || {});
  const ui = B.ui;
  const store = B.store;
  B.games = B.games || {};

  function cardScreen(opts) {
    return new Promise(function (resolve) {
      const s = ui.render(
        ui.gameTop('Rey de la barra', { kicker: 'Turno de ' + opts.name }) +
        '<div class="stage grow">' +
          '<div class="reveal">' +
            '<div class="playing-card">' + ui.esc(opts.card) + '</div>' +
            '<p class="reveal-text">' + ui.esc(opts.text) + '</p>' +
          '</div>' +
          '<p class="note">Quien saca la carta cumple la orden. Si hay duda, ' + B.drinkWord() + '.</p>' +
          ui.tools(opts.item) +
        '</div>' +
        '<div class="actions">' +
          '<button class="btn btn-primary btn-wide" data-next>Siguiente carta</button>' +
          '<button class="btn btn-ghost btn-wide" data-end>Terminar y ver resumen</button>' +
        '</div>'
      );
      s.querySelector('[data-next]').addEventListener('click', function () { ui.sfx('tap'); resolve('next'); });
      s.querySelector('[data-end]').addEventListener('click', function () { resolve('end'); });
      ui.bindTools(s, opts.item);
    });
  }

  B.games.rey = {
    id: 'rey',
    name: 'Rey de la barra',
    tagline: 'Cada carta, una orden para quien la saca',
    min: 2,
    max: 20,
    options: [
      {
        key: 'order',
        label: '¿Quién saca carta?',
        values: [{ label: 'Por turnos', value: 'turns' }, { label: 'Al azar', value: 'random' }],
        default: 'turns'
      }
    ],
    description: 'Se sacan cartas de una baraja imaginaria. Cada carta tiene una orden: bebe, reparte, inventa una regla o brinda. La baraja se recorre sin repetir hasta agotarla.',
    rules: [
      'El móvil va pasando de jugador en jugador.',
      'Cada uno saca una carta y cumple lo que dice.',
      'Las reglas inventadas duran hasta el final de la partida.',
      'El rey bebe y todos brindan con él.',
      'Al agotar las trece cartas, la baraja vuelve a empezar.'
    ],
    play: async function (host) {
      const order = ui.shuffle(host.players);
      let idx = 0;
      let round = 0;
      store.countRound('rey');

      while (host.alive()) {
        const name = host.config.order === 'random'
          ? host.players[Math.floor(Math.random() * host.players.length)]
          : order[idx % order.length];

        const picked = store.pick('rey');
        const item = picked.item;
        if (!item) {
          ui.render(
            ui.gameTop('Sin cartas', { kicker: 'Rey de la barra' }) +
            '<div class="stage grow"><p class="hint">No hay cartas disponibles.</p></div>' +
            '<div class="actions"><button class="btn btn-primary btn-wide" data-go="home">Volver</button></div>'
          );
          return;
        }
        if (picked.exhausted) ui.toast('Baraja completa: vuelve a empezar');

        round += 1;
        host.save({ round: round });

        const res = await cardScreen({
          name: name,
          card: item.card || String(item.rank || '?'),
          text: item.text,
          item: item
        });

        if (!host.alive()) return;
        if (res === 'end') { host.finish(); return; }
        idx += 1;
      }
    }
  };
})();
