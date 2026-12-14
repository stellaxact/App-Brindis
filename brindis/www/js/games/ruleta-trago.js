/* Ruleta del trago: la ruleta decide el castigo. */
(function () {
  const B = (window.B = window.B || {});
  const ui = B.ui;
  const store = B.store;
  B.games = B.games || {};

  function adapt(item) {
    const mode = store.settings.drinkMode;
    if (mode === 'drink') return String(item.text || '');
    if (mode === 'agua') {
      if (item.kind === 'bad') return 'Bebe un sorbo de agua';
      if (item.kind === 'all') return 'Todos beben agua';
      if (item.kind === 'good' && item.cat === 'reparto') return 'Reparte sorbos de agua';
      return String(item.text || '');
    }
    if (item.kind === 'bad') return 'Cumple un reto rápido';
    if (item.kind === 'all') return 'Todos cumplen un reto';
    if (item.kind === 'good' && item.cat === 'reparto') return 'Reparte dos retos';
    return String(item.text || '');
  }

  function emojiFor(kind) {
    if (kind === 'good') return '🎉';
    if (kind === 'all') return '🥂';
    return '💀';
  }

  B.games['ruleta-trago'] = {
    id: 'ruleta-trago',
    name: 'Ruleta del trago',
    emoji: '🎡',
    tagline: 'Gira y cumple lo que toque',
    accent: '#5a8dff',
    min: 2,
    max: 20,
    description: 'Una ruleta con castigos, repartos y brindis. Gira y cumple lo que salga. No hay estrategia: solo suerte.',
    rules: [
      'Pulsa girar y espera a que la ruleta se detenga.',
      'Cumple lo que indique la casilla.',
      'Si sale "todos", todos cumplen la casilla a la vez.',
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

        const labels = pool.map(adapt);
        const label = await ui.spin({
          title: 'Ruleta del trago',
          kicker: 'Gira y cumple',
          subtitle: 'Un toque y la suerte decide.',
          labels: labels,
          action: 'Girar'
        });

        if (!host.alive()) return;

        const item = pool[labels.indexOf(label)] || pool[0];
        round += 1;
        store.countRound('ruleta-trago');
        host.save({ round: round, last: item.id });

        const again = await ui.endRound({
          title: 'Resultado',
          kicker: 'Ruleta del trago · tirada ' + round,
          headline: label,
          html:
            '<div class="reveal tone-' + (item.kind === 'good' ? 'mint' : item.kind === 'all' ? 'amber' : 'pink') + '" style="width:100%;margin-top:8px">' +
              '<p class="reveal-big">' + emojiFor(item.kind) + '</p>' +
              '<p class="reveal-text" style="font-size:1.25rem;margin-top:10px">' + ui.esc(label) + '</p>' +
            '</div>',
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
