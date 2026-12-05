import { cpSync, existsSync, lstatSync, mkdirSync, openSync, closeSync, readSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { buildDossier } from './vendor/makefun-game.ts';

const output = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const caps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function inspectGame(root: string) {
  if (!existsSync(root) || !lstatSync(root).isDirectory()) {
    console.error('game/: missing directory');
    return;
  }
  let entries = 0;
  let bytes = 0;
  function walk(relative: string) {
    for (const name of readdirSync(join(root, relative)).sort()) {
      const path = relative ? `${relative}/${name}` : name;
      const info = lstatSync(join(root, path));
      entries++;
      if (Buffer.byteLength(path) > caps.game_path_max_bytes) console.error(`game/${path}: path exceeds 1000 bytes`);
      if (info.isDirectory()) walk(path);
      else if (info.isFile()) bytes += info.size;
      else console.error(`game/${path}: expected a plain file or directory`);
    }
  }
  walk('');
  if (entries > caps.game_max_files) console.error(`game/: ${entries} entries exceed ${caps.game_max_files}`);
  if (bytes > caps.game_max_bytes) console.error(`game/: ${bytes} bytes exceed ${caps.game_max_bytes}`);
  const index = join(root, 'index.html');
  if (!existsSync(index) || !lstatSync(index).isFile()) console.error('game/index.html: missing regular file');
  else if (lstatSync(index).size > 1048576) console.error('game/index.html: exceeds 1 MiB');
}

function inspectScreenshots(root: string) {
  if (!existsSync(root) || !lstatSync(root).isDirectory()) {
    console.error('screenshots/: missing directory');
    return;
  }
  const names = readdirSync(root).filter(name => !name.startsWith('.')).sort();
  if (names.length > caps.screenshots.max) console.error(`screenshots/: ${names.length} entries exceed ${caps.screenshots.max}`);
  for (const name of names) {
    const path = join(root, name);
    const info = lstatSync(path);
    if (!/^[A-Za-z0-9_][A-Za-z0-9._-]{0,127}$/.test(name)) console.error(`screenshots/${name}: invalid name`);
    if (!info.isFile()) {
      console.error(`screenshots/${name}: expected a regular file`);
      continue;
    }
    if (info.size > caps.screenshots.max_bytes) console.error(`screenshots/${name}: exceeds 256 KiB`);
    const signature = Buffer.alloc(8);
    const file = openSync(path, 'r');
    try { readSync(file, signature); } finally { closeSync(file); }
    const hex = signature.toString('hex');
    if (hex !== '89504e470d0a1a0a' && !hex.startsWith('ffd8ff')) console.error(`screenshots/${name}: expected a PNG or JPEG`);
  }
}

try {
  mkdirSync(output, { recursive: true });
  for (const name of ['game', 'screenshots']) {
    const from = join(import.meta.dirname, name);
    if (existsSync(from)) cpSync(from, join(output, name), { recursive: true });
  }
  const dossier = buildDossier(output, caps);
  writeFileSync(join(output, 'dossier.json'), dossier);
  console.log(`Wrote dossier.json (${dossier.byteLength} bytes) to ${output}`);
} catch (error) {
  process.exitCode = 1;
  for (const [name, inspect] of [['game', inspectGame], ['screenshots', inspectScreenshots]] as const) {
    try {
      inspect(join(output, name));
    } catch (inspectionError) {
      console.error(`Could not inspect ${name}/: ${String(inspectionError)}`);
    }
  }
  console.error(`Dossier generation failed: ${error instanceof Error ? error.message : String(error)}`);
}
