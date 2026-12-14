/* Ruleta de jugadores: elige a alguien al azar y dale una consigna. */
(function () {
  const B = (window.B = window.B || {});
  const ui = B.ui;
  const store = B.store;
  B.games = B.games || {};

  function outcomeScreen(playerName, item, round) {
    return new Promise(function (resolve) {
      const s = ui.render(
        ui.gameTop('Le toca a…', { kicker: 'Ruleta de jugadores' }) +
        '<div class="stage grow">' +
          '<p class="eyebrow">Tirada ' + round + '</p>' +
          '<h2 class="pass-name">' + ui.esc(playerName) + '</h2>' +
          '<div class="reveal tone-amber" style="width:100%">' +
            '<p class="reveal-text" style="font-size:1.3rem">' + ui.esc(item.text) + '</p>' +
          '</div>' +
          '<p class="note">Si no lo cumple, ' + B.drinkWord() + '. El grupo decide si vale.</p>' +
          ui.tools(item) +
        '</div>' +
        '<div class="actions">' +
          '<button class="btn btn-primary btn-wide" data-next>Otra tirada</button>' +
          '<button class="btn btn-ghost btn-wide" data-end>Terminar y ver resumen</button>' +
        '</div>'
      );
      s.querySelector('[data-next]').addEventListener('click', function () { ui.sfx('tap'); resolve('next'); });
      s.querySelector('[data-end]').addEventListener('click', function () { resolve('end'); });
      ui.bindTools(s, item);
    });
  }

  B.games['ruleta-jugadores'] = {
    id: 'ruleta-jugadores',
    name: 'Ruleta de jugadores',
    emoji: '🎯',
    tagline: 'La ruleta elige a quién le toca',
    accent: '#c06bff',
    min: 2,
    max: 30,
    description: 'La ruleta señala a un jugador al azar y le asigna una consigna: beber, repartir, hablar o hacer el ridículo un rato.',
    rules: [
      'Pulsa girar: la ruleta elige un nombre.',
      'Después sale una consigna para esa persona.',
      'Se cumple o se aplica el castigo elegido en Ajustes, sin negociar con la ruleta.',
      'En la siguiente tirada puede volver a salir cualquiera.',
      'Con más de 18 jugadores la ruleta no muestra nombres, pero el resultado sí.'
    ],
    play: async function (host) {
      let round = 0;
      let bag = ui.shuffle(host.players);

      while (host.alive()) {
        if (!host.players.length) return;
        if (!bag.length) bag = ui.shuffle(host.players);
        const name = bag.pop();

        const spun = await ui.spin({
          title: 'Ruleta de jugadores',
          kicker: 'Gira para elegir',
          subtitle: 'Quien salga, cumple la consigna.',
          labels: host.players,
          action: 'Girar',
          winner: host.players.indexOf(name)
        });

        if (!host.alive()) return;
        store.bumpStat('wheel', spun);

        const picked = store.pick('ruleta-jugadores');
        const item = picked.item;
        if (!item) {
          ui.render(
            ui.gameTop('Sin consignas', { kicker: 'Ruleta de jugadores' }) +
            '<div class="stage grow"><p class="hint">No hay consignas disponibles.</p></div>' +
            '<div class="actions"><button class="btn btn-primary btn-wide" data-go="home">Volver</button></div>'
          );
          return;
        }
        if (picked.exhausted) ui.toast('Banco agotado: vuelve a empezar');

        round += 1;
        store.countRound('ruleta-jugadores');
        host.save({ round: round, last: name });

        const res = await outcomeScreen(name, item, round);
        if (!host.alive()) return;
        if (res === 'end') { host.finish(); return; }
      }
    }
  };
})();
