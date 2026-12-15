/* Ruleta del trago: la ruleta decide el castigo. */
(function () {
  const B = (window.B = window.B || {});
  const ui = B.ui;
  const store = B.store;
  B.games = B.games || {};

  B.games['ruleta-trago'] = {
    id: 'ruleta-trago',
    name: 'Ruleta del trago',
    tagline: 'Gira y cumple lo que toque',
    min: 2,
    max: 20,
    description: 'Una ruleta con castigos, repartos y brindis. Gira y cumple lo que salga. No hay estrategia: solo suerte.',
    rules: [
      'Pulsa girar y espera a que la ruleta se detenga.',
      'Cumple lo que indique la casilla.',
      'Si sale «todos», todos cumplen la casilla a la vez.',
      'Si no quieres beber, usa agua o cumple un reto.',
      'La ruleta es azar puro: puede repetir casilla.'
    ],
    play: async function (host) {
      let round = 0;

      while (host.alive()) {
        const pool = store.content('ruleta-trago')
          .concat(store.custom('ruleta-trago'))
          .filter(function (i) { return !store.data.reported.includes(i.id); });

        if (!pool.length) {
          ui.render(
            ui.gameTop('Sin casillas', { kicker: 'Ruleta del trago' }) +
            '<div class="stage grow"><p class="hint">No hay casillas disponibles.</p></div>' +
            '<div class="actions"><button class="btn btn-primary btn-wide" data-go="home">Volver</button></div>'
          );
          return;
        }

        const winner = Math.floor(Math.random() * pool.length);
        const item = store.adapt(pool[winner]);
        const label = item.text;
        await ui.spin({
          title: 'Ruleta del trago',
          kicker: 'Gira y cumple',
          subtitle: 'Un toque y la suerte decide.',
          labels: pool.map(function (i) { return store.adapt(i).text; }),
          winner: winner,
          action: 'Girar'
        });

        if (!host.alive()) return;

        round += 1;
        store.countRound('ruleta-trago');
        host.save({ round: round, last: item.id });

        const again = await ui.endRound({
          title: 'Resultado',
          kicker: 'Ruleta del trago, tirada ' + round,
          headline: label,
          body: item.kind === 'all'
            ? 'Todos a la vez. Sin excusas.'
            : item.kind === 'good'
              ? 'Puedes repartirlo como quieras.'
              : 'Sin excusas: cumplido y siguiente.',
          again: 'Otra tirada',
          end: 'Terminar y ver resumen'
        });

        if (!host.alive()) return;
        if (again === 'end') { host.finish(); return; }
      }
    }
  };
})();
