import { createHash } from 'node:crypto';
import { copyFileSync, existsSync, lstatSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { buildDossier } from './vendor/makefun-game.ts';

const OUT = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const ROOT = import.meta.dirname;

function clearDir(dir: string): void {
  if (!existsSync(dir)) return;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    try {
      if (entry.isDirectory()) rmSync(full, { recursive: true });
      else rmSync(full);
    } catch {
    }
  }
}

function copyRecursive(src: string, dst: string): void {
  mkdirSync(dst, { recursive: true });
  for (const entry of readdirSync(src, { withFileTypes: true })) {
    const s = join(src, entry.name);
    const d = join(dst, entry.name);
    if (entry.isDirectory()) copyRecursive(s, d);
    else copyFileSync(s, d);
  }
}

function sha256File(path: string): string {
  return createHash('sha256').update(readFileSync(path)).digest('hex');
}

function main(): void {
  if (!existsSync(join(ROOT, 'game'))) {
    console.error('game/ directory not found at', ROOT);
    process.exit(1);
  }
  if (!existsSync(join(ROOT, 'screenshots'))) {
    console.error('screenshots/ directory not found at', ROOT);
    process.exit(1);
  }

  console.log('Clearing output directory:', OUT);
  clearDir(OUT);
  console.log('Copying game/ and screenshots/');
  copyRecursive(join(ROOT, 'game'), join(OUT, 'game'));
  copyRecursive(join(ROOT, 'screenshots'), join(OUT, 'screenshots'));

  const caps = {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    game_max_files: 993,
    game_max_bytes: 50331648,
    game_path_max_bytes: 1000,
  };

  let dossier: Uint8Array;
  try {
    dossier = buildDossier(OUT, caps);
  } catch (err) {
    console.error('buildDossier refused:', (err as Error).message);
    if ((err as Error).limit) console.error('Limit hit:', (err as Error).limit);
    process.exit(1);
  }

  writeFileSync(join(OUT, 'dossier.json'), dossier);
  const hash = sha256File(join(OUT, 'dossier.json'));
  console.log('dossier.json written, sha256:', hash);
}

main();