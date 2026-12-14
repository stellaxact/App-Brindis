/* Comprueba sintaxis de todos los JS y valida el contenido JSON. */
import { readdir, readFile } from 'node:fs/promises';
import { execFile } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';

const run = promisify(execFile);
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

async function walk(dir, filter) {
  const out = [];
  const entries = await readdir(dir, { withFileTypes: true });
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...(await walk(full, filter)));
    else if (filter(entry.name)) out.push(full);
  }
  return out;
}

const jsFiles = await walk(path.join(root, 'www'), (n) => n.endsWith('.js'));
const contentFiles = await walk(path.join(root, 'content'), (n) => n.endsWith('.json'));

let errors = 0;

for (const file of jsFiles) {
  try {
    await run(process.execPath, ['--check', file]);
  } catch (e) {
    errors++;
    console.error(`\nSintaxis: ${path.relative(root, file)}\n${e.stderr || e.message}`);
  }
}

for (const file of contentFiles) {
  try {
    const pack = JSON.parse(await readFile(file, 'utf8'));
    if (!pack.game || !Array.isArray(pack.items)) throw new Error('estructura inválida');
  } catch (e) {
    errors++;
    console.error(`\nContenido: ${path.relative(root, file)}\n${e.message}`);
  }
}

if (errors) {
  console.error(`\n${errors} error(es).`);
  process.exitCode = 1;
} else {
  console.log(`OK · ${jsFiles.length} archivos JS y ${contentFiles.length} JSON revisados.`);
}
