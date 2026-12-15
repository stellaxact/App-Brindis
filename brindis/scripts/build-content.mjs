/* Valida el contenido en JSON y genera www/data/content.js.
   Uso: npm run content
*/
import { readdir, readFile, mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dir = path.join(root, 'content', 'es');
const out = path.join(root, 'www', 'data', 'content.js');

const LEVELS = new Set(['suave', 'picante', 'extremo', 'mixto']);
const files = (await readdir(dir)).filter((f) => f.endsWith('.json')).sort();

const games = {};
const problems = [];
const report = [];

for (const file of files) {
  let pack;
  try {
    pack = JSON.parse(await readFile(path.join(dir, file), 'utf8'));
  } catch (e) {
    problems.push(`${file}: JSON inválido — ${e.message}`);
    continue;
  }

  if (!pack.game) {
    problems.push(`${file}: falta "game"`);
    continue;
  }
  if (!Array.isArray(pack.items) || !pack.items.length) {
    problems.push(`${file}: "items" vacío o inválido`);
    continue;
  }
  if (games[pack.game]) problems.push(`${file}: juego duplicado "${pack.game}"`);

  const ids = new Set();
  let maxLen = 0;
  pack.items.forEach((item, i) => {
    const where = `${file} · item ${i + 1}`;
    if (!item.id) problems.push(`${where}: sin id`);
    else if (ids.has(item.id)) problems.push(`${where}: id repetido (${item.id})`);
    else ids.add(item.id);

    if (!item.text) problems.push(`${where}: sin texto`);
    else {
      maxLen = Math.max(maxLen, item.text.length);
      if (item.text.length > 140) problems.push(`${where}: texto de ${item.text.length} caracteres (máx. 140)`);
    }

    if (item.level && !LEVELS.has(item.level)) problems.push(`${where}: nivel inválido "${item.level}"`);

    if (pack.game === 'tabu') {
      if (!Array.isArray(item.forbidden) || item.forbidden.length !== 5) {
        problems.push(`${where}: Tabú necesita 5 palabras prohibidas`);
      }
    }
    // sin alternativa, los modos agua y reto mandarían beber igualmente
    if (['rey', 'patata', 'ruleta-jugadores', 'ruleta-trago'].includes(pack.game) && /trago|\bbeb|\bsorbo/i.test(item.text || '')) {
      if (!item.reto) problems.push(`${where}: habla de beber y le falta la alternativa "reto"`);
      if (!item.agua && !/agua/i.test(item.text)) problems.push(`${where}: habla de beber y le falta la alternativa "agua"`);
    }
    for (const alt of ['agua', 'reto']) {
      if (item[alt] !== undefined && (typeof item[alt] !== 'string' || !item[alt] || item[alt].length > 140)) problems.push(`${where}: "${alt}" inválido`);
    }
    if (pack.game === 'preferirias' && item.text && !/^[^|]*[^|\s][^|]*\|[^|]*[^|\s][^|]*$/.test(item.text)) {
      problems.push(`${where}: Preferirías necesita dos opciones separadas por "|"`);
    }
    if (pack.game === 'rey' && typeof item.rank !== 'number') {
      problems.push(`${where}: la carta necesita "rank" numérico`);
    }
    if (pack.game === 'dados' && !['still', 'shake', 'tap'].includes(item.kind)) {
      problems.push(`${where}: tipo de reto desconocido "${item.kind}"`);
    }
  });

  games[pack.game] = { lang: pack.lang || 'es', target: pack.target || 0, items: pack.items };
  report.push({
    game: pack.game,
    file,
    items: pack.items.length,
    target: pack.target || 0,
    maxLen
  });
}

await mkdir(path.dirname(out), { recursive: true });
await writeFile(
  out,
  '/* GENERADO por scripts/build-content.mjs — no editar a mano.\n' +
    '   Fuente: content/es/*.json */\n' +
    'window.BRINDIS_CONTENT = ' +
    JSON.stringify(games) +
    ';\n',
  'utf8'
);

const pad = (s, n) => String(s).padEnd(n, ' ');
console.log('\nContenido de Brindis\n');
console.log(pad('Juego', 20) + pad('Ítems', 8) + pad('Meta', 8) + 'Estado');
console.log('-'.repeat(52));
let total = 0;
let target = 0;
for (const r of report) {
  total += r.items;
  target += r.target;
  const pct = r.target ? Math.round((r.items / r.target) * 100) : 100;
  const state = r.target && r.items < r.target ? `${pct}%` : 'ok';
  console.log(pad(r.game, 20) + pad(r.items, 8) + pad(r.target || '-', 8) + state);
}
console.log('-'.repeat(52));
console.log(pad('TOTAL', 20) + pad(total, 8) + pad(target || '-', 8));
console.log(`\nGenerado: ${path.relative(root, out)}`);

if (problems.length) {
  console.error(`\n${problems.length} problema(s):`);
  problems.forEach((p) => console.error('  · ' + p));
  process.exitCode = 1;
} else {
  console.log('Sin problemas de validación.');
}
