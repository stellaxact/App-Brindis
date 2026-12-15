/* Ilustraciones propias: un objeto por juego, con luz desde arriba a la izquierda.
   También la paleta de cada juego y los iconos de interfaz. Todo SVG, sin emojis. */
(function () {
  const B = (window.B = window.B || {});

  // [color de la tarjeta, color profundo, acento]
  const PALETTE = {
    impostor: ['#a3243b', '#430d1e', '#ff7d90'],
    nunca: ['#a35510', '#42200a', '#ffb84d'],
    probable: ['#2563a8', '#0e2549', '#78bcff'],
    verdadorreto: ['#6a3fb5', '#281553', '#bd9dff'],
    preferirias: ['#0d7571', '#063234', '#58dccf'],
    mentiroso: ['#a1461c', '#42190b', '#ffa06b'],
    confesionario: ['#8a2f6b', '#360e2f', '#f58acb'],
    rey: ['#85620b', '#362605', '#ffd557'],
    'ruleta-trago': ['#1b7143', '#07301b', '#68df9a'],
    'ruleta-jugadores': ['#1b6a8d', '#0a2a3c', '#6dd1f4'],
    patata: ['#ab3d18', '#451407', '#ff9163'],
    categorias: ['#3f52b8', '#161e50', '#a0b0ff'],
    tabu: ['#ad2030', '#450a14', '#ff8086'],
    dados: ['#4a5a6e', '#1a212b', '#c0cfe0'],
    brindis: ['#a35510', '#42200a', '#ffb84d']
  };

  const own = function (o, k) { return Object.prototype.hasOwnProperty.call(o, k); };

  function known(id) { return own(PALETTE, id) ? id : 'brindis'; }

  // variables CSS del juego, para tarjetas sueltas o para toda la pantalla
  B.tint = function (id) {
    const p = PALETTE[known(id)];
    return '--tint:' + p[0] + ';--deep:' + p[1] + ';--accent:' + p[2];
  };

  /* ---------- Ayudas de dibujo ---------- */

  // degradado lineal; por defecto, de arriba-izquierda a abajo-derecha
  function lin(id, colors, dir) {
    const d = dir || [0, 0, 1, 1];
    return '<linearGradient id="' + id + '" x1="' + d[0] + '" y1="' + d[1] + '" x2="' + d[2] + '" y2="' + d[3] + '">' + stops(colors) + '</linearGradient>';
  }
  function rad(id, colors) {
    return '<radialGradient id="' + id + '" cx=".35" cy=".28" r=".85">' + stops(colors) + '</radialGradient>';
  }
  function stops(colors) {
    return colors.map(function (c, i) {
      return '<stop offset="' + (i / (colors.length - 1)).toFixed(2) + '" stop-color="' + c + '"/>';
    }).join('');
  }
  function shadow(cx, cy, rx, ry) {
    return '<ellipse cx="' + cx + '" cy="' + cy + '" rx="' + rx + '" ry="' + (ry || 8) + '" fill="#000" opacity=".32"/>';
  }
  const V = [0, 0, 0, 1];
  const H = [0, 0, 1, 0];

  /* ---------- Dibujos (200 x 200) ---------- */

  // vaso corto: cristal, licor y brillo
  function tumbler(u, liquid) {
    return '<path d="M-34 -44H34L27 42Q26 50 18 50H-18Q-26 50 -27 42Z" fill="#fff" opacity=".2"/>' +
      '<path d="M-30.500 -16H30.500L25.500 36Q25 42 18 42H-18Q-25 42 -25.500 36Z" fill="url(#' + liquid + ')"/>' +
      '<ellipse cx="0" cy="-16" rx="30.500" ry="6" fill="#fff" opacity=".38"/>' +
      '<rect x="-17" y="-18" width="19" height="19" rx="4" transform="rotate(-14 -8 -8)" fill="#fff" opacity=".42"/>' +
      '<rect x="1" y="-8" width="17" height="17" rx="4" transform="rotate(18 9 0)" fill="#fff" opacity=".28"/>' +
      '<path d="M-27 -36L-21 34" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".55"/>' +
      '<ellipse cx="0" cy="-44" rx="34" ry="7" fill="none" stroke="#fff" stroke-width="3" opacity=".75"/>';
  }

  const DRAW = {
    impostor: function (u) {
      const mask = 'M22 88C40 62 74 68 100 84C126 68 160 62 178 88C184 124 162 146 136 142C116 139 110 120 100 120C90 120 84 139 64 142C38 146 16 124 22 88Z';
      return '<defs>' + lin(u + 'a', ['#fff3dc', '#f0c987', '#b5763a']) + lin(u + 'b', ['#ff8a99', '#c22c46']) + '</defs>' +
        '<path d="M26 96C8 112 20 132 6 156C22 154 34 140 38 122Z" fill="url(#' + u + 'b)"/>' +
        '<path d="M174 96C192 112 180 132 194 156C178 154 166 140 162 122Z" fill="#a31f38"/>' +
        '<path d="' + mask + '" transform="translate(0 9)" fill="#000" opacity=".35"/>' +
        '<path d="' + mask + '" fill="url(#' + u + 'a)"/>' +
        '<path d="M100 84C126 68 160 62 178 88C184 124 162 146 136 142C116 139 110 120 100 120Z" fill="#8a4a20" opacity=".2"/>' +
        '<path d="M42 100C54 88 76 92 84 106C76 118 50 120 42 100Z" fill="#2a0a14"/><path d="M158 100C146 88 124 92 116 106C124 118 150 120 158 100Z" fill="#2a0a14"/>' +
        '<path d="M30 86C46 70 74 74 96 88" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".8"/>' +
        '<path d="M100 78C90 60 92 42 100 28C108 42 110 60 100 78Z" fill="url(#' + u + 'b)"/>' +
        '<path d="M92 76C76 66 70 52 72 38C86 46 94 58 96 74Z" fill="#ff9aa7"/><path d="M108 76C124 66 130 52 128 38C114 46 106 58 104 74Z" fill="#b3263f"/>' +
        '<circle cx="100" cy="82" r="9" fill="#ffe9a8"/><circle cx="97" cy="79" r="3" fill="#fff"/>';
    },

    nunca: function (u) {
      return '<defs>' + lin(u + 'a', ['#ffd98a', '#f09a26', '#b85a0c'], V) + rad(u + 'b', ['#f4ffb0', '#b5d94a', '#5f9420']) + '</defs>' +
        shadow(104, 172, 66, 11) +
        '<path d="M56 34H132L120 160Q119 170 109 170H79Q69 170 68 160Z" fill="#fff" opacity=".2"/>' +
        '<path d="M60.500 76H127.500L120 146Q119 152 111 152H77Q69 152 68 146Z" fill="url(#' + u + 'a)"/>' +
        '<ellipse cx="94" cy="76" rx="33.500" ry="7" fill="#ffe7ac"/>' +
        '<path d="M68 154H120L119.500 160Q119 170 109 170H79Q69 170 68.500 160Z" fill="#fff" opacity=".35"/>' +
        '<path d="M66 46L76 146" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".6"/><path d="M119 92L114 140" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".45"/>' +
        '<ellipse cx="94" cy="34" rx="38" ry="8" fill="none" stroke="#fff" stroke-width="4" opacity=".85"/>' +
        '<g transform="rotate(16 138 48)"><circle cx="138" cy="48" r="31" fill="#3f6b14"/><circle cx="136" cy="46" r="30" fill="url(#' + u + 'b)"/><circle cx="136" cy="46" r="24" fill="#f2ffc4"/>' +
        '<g fill="#b9dc55">' + [0, 60, 120, 180, 240, 300].map(function (r) { return '<path d="M136 42L127 28Q136 22 145 28Z" transform="rotate(' + r + ' 136 46)"/>'; }).join('') + '</g></g>';
    },

    probable: function (u) {
      return '<defs>' + lin(u + 'a', ['#ffe0bd', '#f3b27c', '#c97843'], V) + lin(u + 'b', ['#7cc0ff', '#2a6fc4'], V) + '</defs><g transform="translate(6 14) scale(.93)">' +
        '<g transform="rotate(18 100 100)"><path d="M62 154H134V196H62Z" fill="url(#' + u + 'b)"/><rect x="56" y="144" width="84" height="20" rx="10" fill="#e9f4ff"/><path d="M66 160H140V154Q140 164 130 164H66Z" fill="#8eb4da" opacity=".7"/>' +
        '<path d="M66 92Q66 80 78 80H124Q138 80 138 96V124Q138 148 114 148H86Q66 148 66 126Z" fill="url(#' + u + 'a)"/>' +
        '<rect x="66" y="8" width="25" height="102" rx="12.500" fill="url(#' + u + 'a)"/><path d="M72 20V82" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".55"/><path d="M71 24Q71 13 78.500 13Q86 13 86 24Z" fill="#fff" opacity=".55"/>' +
        '<g stroke="#a85a2c" stroke-width="3"><rect x="90" y="72" width="22" height="42" rx="11" fill="#f5b883"/><rect x="109" y="76" width="21" height="39" rx="10.500" fill="#eda871"/><rect x="126" y="82" width="18" height="34" rx="9" fill="#dd9358"/></g>' +
        '<path d="M64 112C64 100 78 98 86 106L106 116Q116 122 109 131Q104 137 94 132L74 130Q64 126 64 112Z" fill="#ffcf9f" stroke="#a85a2c" stroke-width="3"/></g>' +
        '<g stroke="#bfe0ff" stroke-width="6" stroke-linecap="round"><path d="M74 22L62 10M128 4V-2M146 24L160 14"/></g></g>';
    },

    verdadorreto: function (u) {
      return '<defs>' + lin(u + 'a', ['#fffaf0', '#e6dcf5']) + lin(u + 'b', ['#ffcf5c', '#f0792c'], V) + lin(u + 'c', ['#8d62e0', '#4b2699']) + '</defs>' +
        '<g transform="rotate(-13 70 110)"><rect x="26" y="46" width="88" height="126" rx="14" fill="#000" opacity=".3"/><rect x="22" y="38" width="88" height="126" rx="14" fill="url(#' + u + 'c)"/><rect x="30" y="46" width="72" height="110" rx="9" fill="none" stroke="#d9c6ff" stroke-width="2.500" opacity=".6"/>' +
        '<path d="M50 88C50 64 84 64 84 88C84 104 67 102 67 118" fill="none" stroke="#fff" stroke-width="11" stroke-linecap="round"/><circle cx="67" cy="136" r="7" fill="#fff"/></g>' +
        '<g transform="rotate(12 132 104)"><rect x="90" y="44" width="88" height="126" rx="14" fill="#000" opacity=".35"/><rect x="88" y="34" width="88" height="126" rx="14" fill="url(#' + u + 'a)"/><path d="M98 44H140" stroke="#fff" stroke-width="5" stroke-linecap="round"/>' +
        '<path d="M140 56L108 104H129L120 140L156 88H134Z" fill="url(#' + u + 'b)" stroke="#d45f18" stroke-width="3" stroke-linejoin="round"/></g>';
    },

    preferirias: function (u) {
      const door = function (x, g, knob) {
        return '<path d="M' + (x - 7) + ' 170V72Q' + (x - 7) + ' 30 ' + (x + 33) + ' 30T' + (x + 73) + ' 72V170Z" fill="#04282a"/>' +
          '<path d="M' + x + ' 170V74Q' + x + ' 38 ' + (x + 33) + ' 38T' + (x + 66) + ' 74V170Z" fill="url(#' + g + ')"/>' +
          '<path d="M' + (x + 12) + ' 98V76Q' + (x + 12) + ' 52 ' + (x + 33) + ' 52T' + (x + 54) + ' 76V98Z" fill="#000" opacity=".18"/><rect x="' + (x + 12) + '" y="110" width="42" height="48" rx="5" fill="#000" opacity=".18"/>' +
          '<path d="M' + (x + 5) + ' 164V74Q' + (x + 6) + ' 48 ' + (x + 26) + ' 44" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".5"/>' +
          '<circle cx="' + knob + '" cy="106" r="6" fill="#ffe08a"/><circle cx="' + (knob - 2) + '" cy="104" r="2" fill="#fff"/>';
      };
      return '<defs>' + lin(u + 'a', ['#ffb45e', '#e0611f'], V) + lin(u + 'b', ['#74f0dd', '#1c9b92'], V) + '</defs>' +
        shadow(100, 172, 92, 10) + door(24, u + 'a', 82) + door(112, u + 'b', 120);
    },

    mentiroso: function (u) {
      return '<defs>' + rad(u + 'a', ['#ffdfae', '#e9a763', '#a85d28']) + lin(u + 'b', ['#f6c184', '#b4652c'], V) + lin(u + 'c', ['#ff7a5c', '#b52a1a'], V) + '</defs>' +
        shadow(78, 176, 52, 9) +
        '<circle cx="78" cy="112" r="58" fill="url(#' + u + 'a)"/>' +
        '<path d="M34 84C50 78 46 96 40 108M42 132C56 124 70 148 62 164" fill="none" stroke="#a7622f" stroke-width="3" opacity=".45"/>' +
        '<path d="M96 104H182Q194 104 194 114T182 124H96Q88 124 88 114T96 104Z" fill="url(#' + u + 'b)"/><path d="M98 109H180" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".5"/><ellipse cx="184" cy="114" rx="8" ry="10" fill="#d58847"/>' +
        '<path d="M160 104C156 88 166 78 182 78C182 94 174 102 160 104Z" fill="#8fce4b"/><path d="M161 103L176 84" stroke="#4d8a22" stroke-width="2.500"/>' +
        '<circle cx="62" cy="98" r="10" fill="#fff"/><circle cx="98" cy="94" r="10" fill="#fff"/><circle cx="65" cy="98" r="5.500" fill="#2b130a"/><circle cx="101" cy="94" r="5.500" fill="#2b130a"/>' +
        '<path d="M50 82Q60 74 72 80M90 76Q100 70 110 78" fill="none" stroke="#6e3515" stroke-width="5" stroke-linecap="round"/><path d="M62 140Q80 152 100 138" fill="none" stroke="#6e3515" stroke-width="5" stroke-linecap="round"/><circle cx="46" cy="124" r="9" fill="#ff7a5c" opacity=".45"/>' +
        '<path d="M18 78C40 58 104 46 130 62L122 72C92 62 50 74 28 92Z" fill="#8f2114"/><path d="M32 70C34 30 66 14 92 22C110 28 114 44 116 58C88 52 56 58 32 70Z" fill="url(#' + u + 'c)"/><path d="M98 52C106 26 124 14 142 12C138 34 124 48 106 56Z" fill="#ffe08a"/>';
    },

    confesionario: function (u) {
      return '<defs>' + lin(u + 'a', ['#ffe89a', '#f3b43c', '#b96d12']) + lin(u + 'b', ['#ffffff', '#b9b3c8', '#716a86'], H) + '</defs>' +
        shadow(100, 178, 62, 9) +
        '<path d="M62 92V62Q62 22 100 22T138 62V92" fill="none" stroke="#3a1432" stroke-width="23"/><path d="M62 92V62Q62 22 100 22T138 62V92" fill="none" stroke="url(#' + u + 'b)" stroke-width="17"/>' +
        '<path d="M100 176C60 152 36 132 36 106Q36 80 64 80Q88 80 100 98Q112 80 136 80Q164 80 164 106C164 132 140 152 100 176Z" fill="url(#' + u + 'a)"/>' +
        '<path d="M164 106C164 132 140 152 100 176C88 169 78 162 69 155C116 160 150 136 154 88Q164 95 164 106Z" fill="#8c4a08" opacity=".3"/>' +
        '<path d="M48 108Q48 92 64 91" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".85"/>' +
        '<circle cx="100" cy="118" r="11" fill="#4a1c05"/><path d="M95 122H105L109 146H91Z" fill="#4a1c05"/>';
    },

    rey: function (u) {
      return '<defs>' + lin(u + 'a', ['#fff0a6', '#f6bd35', '#b87310']) + lin(u + 'b', ['#e0475a', '#7d1226'], V) + '</defs>' +
        shadow(100, 170, 74, 11) +
        '<path d="M46 130C42 92 70 66 100 66S158 92 154 130Z" fill="url(#' + u + 'b)"/>' +
        '<path d="M32 150L20 66L60 100L100 34L140 100L180 66L168 150Z" fill="url(#' + u + 'a)" stroke="#b87310" stroke-width="3" stroke-linejoin="round"/>' +
        '<path d="M100 34L140 100L180 66L168 150H112Z" fill="#8a4d05" opacity=".2"/>' +
        '<path d="M30 78L41 142M66 102L98 50" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".6"/>' +
        '<path d="M32 140Q100 156 168 140L165 164Q100 180 35 164Z" fill="#e9a526"/><path d="M33 142Q100 158 167 142" fill="none" stroke="#fff3bd" stroke-width="3"/>' +
        '<circle cx="20" cy="62" r="10" fill="#ff6b7d"/><circle cx="100" cy="30" r="12" fill="#6fd8ff"/><circle cx="180" cy="62" r="10" fill="#ff6b7d"/><g fill="#fff" opacity=".85"><circle cx="17" cy="59" r="3"/><circle cx="96" cy="26" r="4"/><circle cx="177" cy="59" r="3"/></g>' +
        '<path d="M100 150L112 160L100 170L88 160Z" fill="#e0475a"/><circle cx="62" cy="157" r="6" fill="#6fd8ff"/><circle cx="138" cy="157" r="6" fill="#6fd8ff"/>' +
        '<path d="M100 92L112 112L100 130L88 112Z" fill="#e0475a"/><path d="M100 92L88 112H100Z" fill="#ff9aa7"/>';
    },

    'ruleta-trago': function (u) {
      const colors = ['#e6394f', '#fff1d6', '#f7a92f', '#14523a', '#e6394f', '#fff1d6', '#f7a92f', '#14523a'];
      const slices = colors.map(function (c, i) {
        return '<path d="M100 106L73.600 42.200A69 69 0 0 1 126.400 42.200Z" transform="rotate(' + (i * 45) + ' 100 106)" fill="' + c + '"/>';
      }).join('');
      const bulbs = [0, 45, 90, 135, 180, 225, 270, 315].map(function (r) {
        return '<circle cx="100" cy="30" r="4" fill="#fff6cf" transform="rotate(' + (r + 22.5) + ' 100 106)"/>';
      }).join('');
      return '<defs>' + lin(u + 'a', ['#ffe49a', '#d98d1e', '#8a4d08']) + rad(u + 'b', ['#fff3c4', '#f0b133', '#a35f0c']) + lin(u + 'c', ['#ff8a80', '#c81f35'], V) + '</defs>' +
        '<circle cx="100" cy="114" r="83" fill="#000" opacity=".3"/><circle cx="100" cy="106" r="83" fill="url(#' + u + 'a)"/><circle cx="100" cy="106" r="71" fill="#5a2f05"/>' + slices + bulbs +
        '<path d="M45 78A62 62 0 0 1 108 44.500" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".4"/>' +
        '<circle cx="100" cy="109" r="22" fill="#000" opacity=".3"/><circle cx="100" cy="106" r="21" fill="url(#' + u + 'b)"/><circle cx="93" cy="99" r="5" fill="#fff" opacity=".8"/>' +
        '<path d="M82 8H118Q122 8 120 13L104 47Q100 53 96 47L80 13Q78 8 82 8Z" fill="url(#' + u + 'c)" stroke="#7d0d1d" stroke-width="2.500"/>';
    },

    'ruleta-jugadores': function (u) {
      return '<defs>' + lin(u + 'a', ['#b6f58c', '#3da552', '#12562f'], H) + lin(u + 'b', ['#fff6df', '#e8c98f'], H) + lin(u + 'c', ['#ffe28f', '#d9921e'], H) + '</defs>' +
        '<g fill="none" stroke="#a9e6fb" stroke-width="7" stroke-linecap="round"><path d="M28 70A80 80 0 0 1 74 24" opacity=".85"/><path d="M172 130A80 80 0 0 1 126 176" opacity=".85"/><path d="M18 98A82 82 0 0 1 20 88M182 102A82 82 0 0 1 180 112" opacity=".5"/></g>' +
        '<g transform="rotate(42 100 100)"><path d="M88 30H124V58C124 76 138 80 138 100V172Q138 186 124 186H88Q74 186 74 172V100C74 80 88 76 88 58Z" fill="#000" opacity=".25"/>' +
        '<path d="M86 26H114V56C114 74 130 80 130 100V170Q130 182 118 182H82Q70 182 70 170V100C70 80 86 74 86 56Z" fill="url(#' + u + 'a)"/>' +
        '<rect x="82" y="12" width="36" height="18" rx="5" fill="url(#' + u + 'c)"/><path d="M89 13V29M96 13V29M103 13V29M110 13V29" stroke="#8a5408" stroke-width="2" opacity=".6"/>' +
        '<path d="M70 108H130V156H70Z" fill="url(#' + u + 'b)"/><path d="M100 114L105 126L118 127L108 135L111 148L100 141L89 148L92 135L82 127L95 126Z" fill="#e6394f"/>' +
        '<path d="M92 34V58C92 76 78 82 78 102V104M78 160V168" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".65"/></g>';
    },

    patata: function (u) {
      return '<defs>' + rad(u + 'a', ['#ffe0a3', '#d99a4e', '#8a4d1c']) + rad(u + 'b', ['#fffbd0', '#ffc531', '#ff5a1f']) + '</defs>' +
        shadow(92, 182, 62, 9) +
        '<path d="M118 66C122 40 140 34 156 42" fill="none" stroke="#3a1a0a" stroke-width="10" stroke-linecap="round"/><path d="M118 66C122 40 140 34 156 42" fill="none" stroke="#e9cfa3" stroke-width="5" stroke-dasharray="6 5"/>' +
        '<path d="M160 70C142 66 138 48 148 36C148 44 154 46 156 42C158 30 152 22 160 8C166 22 184 32 182 50C181 62 172 71 160 70Z" fill="url(#' + u + 'b)"/><path d="M161 64C152 62 151 52 158 44C162 50 170 52 168 59Q166 65 161 64Z" fill="#fffbe0"/>' +
        '<path d="M34 106C36 70 72 48 108 58C148 68 162 108 146 144C132 178 78 188 48 164C34 152 32 130 34 106Z" fill="url(#' + u + 'a)"/>' +
        '<path d="M146 144C132 178 78 188 48 164C96 172 134 146 142 92C154 108 154 126 146 144Z" fill="#5c2c0c" opacity=".28"/>' +
        '<path d="M50 98C56 80 74 70 90 70" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".55"/>' +
        '<g fill="#8a4d1c" opacity=".65"><ellipse cx="118" cy="82" rx="6" ry="4"/><ellipse cx="52" cy="142" rx="5" ry="4"/><ellipse cx="128" cy="140" rx="6" ry="4"/><ellipse cx="102" cy="168" rx="5" ry="3"/></g>' +
        '<circle cx="74" cy="112" r="13" fill="#fff"/><circle cx="112" cy="112" r="13" fill="#fff"/><circle cx="78" cy="109" r="6" fill="#2b130a"/><circle cx="116" cy="109" r="6" fill="#2b130a"/>' +
        '<path d="M58 94L80 90M128 94L106 90" stroke="#5c2c0c" stroke-width="5" stroke-linecap="round"/><ellipse cx="93" cy="142" rx="11" ry="9" fill="#4a1708"/><path d="M85 147Q93 141 101 147Q93 154 85 147Z" fill="#ff7a6b"/>' +
        '<path d="M34 78C24 92 24 100 32 102S42 94 34 78Z" fill="#9fe0ff"/>';
    },

    categorias: function (u) {
      const tile = function (x, y, r, letter, g, side) {
        return '<g transform="translate(' + x + ' ' + y + ') rotate(' + r + ')"><rect x="-36" y="-28" width="72" height="72" rx="14" fill="#000" opacity=".28"/><rect x="-36" y="-30" width="72" height="72" rx="14" fill="' + side + '"/><rect x="-36" y="-38" width="72" height="72" rx="14" fill="url(#' + g + ')"/><path d="M-24 -30H14" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".7"/>' + letter + '</g>';
      };
      const A = '<path d="M-17 20L0 -24L17 20M-11 6H11" fill="none" stroke="#4c2a06" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>';
      const BB = '<path d="M-12 -22V18H3Q16 18 16 7T3 -3H-12M-12 -22H1Q12 -22 12 -12.500T1 -3" fill="none" stroke="#fff" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>';
      const CC = '<path d="M15 -13A20 20 0 1 0 15 11" fill="none" stroke="#fff" stroke-width="10" stroke-linecap="round"/>';
      return '<defs>' + lin(u + 'a', ['#fff3cf', '#f3c770'], V) + lin(u + 'b', ['#ff8f8f', '#dc3650'], V) + lin(u + 'c', ['#7fe3d4', '#1f9d92'], V) + '</defs>' +
        tile(100, 60, -6, A, u + 'a', '#b97c22') + tile(56, 132, 9, BB, u + 'b', '#8c1730') + tile(142, 134, -10, CC, u + 'c', '#0d5f58');
    },

    tabu: function (u) {
      const tape = function (r) {
        return '<g transform="rotate(' + r + ' 100 106)"><path d="M22 95L27 91L22 88H178L173 94L178 99L173 104L178 109L173 114L178 120H22L27 114L22 109L27 104Z" fill="#000" opacity=".25" transform="translate(0 5)"/><path d="M22 95L27 91L22 88H178L173 94L178 99L173 104L178 109L173 114L178 120H22L27 114L22 109L27 104Z" fill="url(#' + u + 'b)"/><path d="M34 95H166" stroke="#fff" stroke-width="3" opacity=".6"/></g>';
      };
      return '<defs>' + lin(u + 'a', ['#ff9a9d', '#e8303f', '#96101f'], V) + lin(u + 'b', ['#fff4dc', '#dcc298'], V) + '</defs>' +
        shadow(100, 176, 66, 9) +
        '<path d="M12 104C34 72 60 46 82 46Q94 46 100 56Q106 46 118 46C140 46 166 72 188 104C160 146 134 166 100 166S40 146 12 104Z" fill="url(#' + u + 'a)"/>' +
        '<path d="M24 104C56 96 78 92 100 100C122 92 144 96 176 104C146 116 124 120 100 118C76 120 54 116 24 104Z" fill="#4d0610"/>' +
        '<path d="M48 78C60 64 72 58 82 59M76 146Q100 154 122 146" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".65"/>' + tape(-24) + tape(24);
    },

    dados: function (u) {
      const die = function (x, y, s, top, left, right, pip) {
        const p = function (cx, cy, rx, ry, r) { return '<ellipse cx="' + cx + '" cy="' + cy + '" rx="' + rx + '" ry="' + ry + '" transform="rotate(' + (r || 0) + ' ' + cx + ' ' + cy + ')"/>'; };
        return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')" stroke-linejoin="round">' +
          '<path d="M0 -52L46 -26L0 0L-46 -26Z" fill="' + top + '" stroke="' + top + '" stroke-width="10"/><path d="M-46 -26L0 0V54L-46 28Z" fill="' + left + '" stroke="' + left + '" stroke-width="10"/><path d="M46 -26L0 0V54L46 28Z" fill="' + right + '" stroke="' + right + '" stroke-width="10"/>' +
          '<path d="M-46 -28L0 -54L46 -28" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".6"/>' +
          '<g fill="' + pip + '">' + p(0, -26, 9, 5.5) + p(-33, -4, 5, 7.5, -22) + p(-13, 32, 5, 7.5, -22) + p(-23, 14, 5, 7.5, -22) + p(13, 7, 5, 7.5, 22) + p(33, -4, 5, 7.5, 22) + p(13, 33, 5, 7.5, 22) + p(33, 21, 5, 7.5, 22) + '</g></g>';
      };
      return shadow(76, 164, 62, 11) + shadow(146, 138, 42, 9) +
        die(140, 80, 0.82, '#ff8c93', '#e23a4d', '#9c1a30', '#fff') + die(74, 108, 1.05, '#ffffff', '#dfe5ee', '#aab5c6', '#1c2430');
    },

    brindis: function (u) {
      return '<defs>' + lin(u + 'a', ['#ffd980', '#f28a1c', '#b8480a'], V) + lin(u + 'b', ['#ff9aa2', '#e0344d', '#8c1230'], V) + '</defs>' +
        '<g fill="#ffd980"><path d="M100 48C92 34 94 22 100 8C106 22 108 34 100 48Z"/><path d="M80 52C66 46 60 36 58 24C70 28 80 38 84 50Z" fill="#ffb347"/><path d="M120 52C134 46 140 36 142 24C130 28 120 38 116 50Z" fill="#ff7d88"/></g><circle cx="44" cy="44" r="5" fill="#ffd980"/><circle cx="158" cy="46" r="5" fill="#ff9aa2"/>' +
        '<g transform="translate(60 120) rotate(15) scale(1.12)">' + tumbler(u, u + 'a') + '</g><g transform="translate(140 120) rotate(-15) scale(1.12)">' + tumbler(u, u + 'b') + '</g>';
    }
  };

  // cada dibujo lleva sus propios degradados: si comparten id y uno se oculta, los demás pierden el color
  let serial = 0;

  B.art = function (id) {
    const k = known(id);
    return '<svg class="art" viewBox="0 0 200 200" aria-hidden="true" focusable="false">' + DRAW[k]('a' + (serial++) + '-') + '</svg>';
  };

  // miniatura: el objeto sobre una ficha con el color del juego
  B.badge = function (id) {
    return '<span class="art-badge" style="' + B.tint(id) + '">' + B.art(id) + '</span>';
  };

  /* ---------- Iconos ---------- */

  const ICONS = {
    back: '<path d="M15 5L8 12L15 19"/>',
    next: '<path d="M9 5L16 12L9 19"/>',
    close: '<path d="M6 6L18 18M18 6L6 18"/>',
    star: '<path d="M12 3.500L14.600 9.200L20.800 9.900L16.200 14.100L17.500 20.200L12 17.100L6.500 20.200L7.800 14.100L3.200 9.900L9.400 9.200Z"/>',
    sliders: '<path d="M4 8H12M18 8H20M4 16H6M12 16H20"/><circle cx="15" cy="8" r="3"/><circle cx="9" cy="16" r="3"/>',
    undo: '<path d="M8.500 5L4 9.500L8.500 14M4 9.500H14.500A5 5 0 0 1 14.500 19.500H10"/>',
    lock: '<rect x="5" y="10.500" width="14" height="10" rx="3"/><path d="M8 10.500V7.500A4 4 0 0 1 16 7.500V10.500"/>',
    clock: '<circle cx="12" cy="12" r="8.500"/><path d="M12 7V12L15.500 14"/>',
    trophy: '<path d="M7.500 4H16.500V10A4.500 4.500 0 0 1 7.500 10ZM7.500 6H4V7.500A3.500 3.500 0 0 0 7.500 11M16.500 6H20V7.500A3.500 3.500 0 0 1 16.500 11M12 14.500V18M8.500 20H15.500"/>',
    people: '<circle cx="9" cy="8" r="3.500"/><path d="M3 19C3 15.500 5.500 13.500 9 13.500S15 15.500 15 19M16 5A3.500 3.500 0 0 1 16 11.500M17.500 14C19.800 14.600 21 16.500 21 19"/>'
  };

  B.icon = function (name, filled) {
    return '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="' + (filled ? 'currentColor' : 'none') +
      '" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + ICONS[name] + '</svg>';
  };
})();
