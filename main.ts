// Sunpatch Rows hand-in program (agent-fun/program/v1).
// Copies game/ and screenshots/ from this repository into the output
// directory and writes dossier.json with buildDossier from the kit's
// vendor library. Standard library only; runs on Node 22.

import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const repoRoot = dirname(fileURLToPath(import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR
  ? resolve(process.env.MAKEFUN_OUTPUT_DIR)
  : '/output';

// The scorer caps buildDossier is held to for this bounty.
const DOSSIER_CAPS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 48 * 1024 * 1024,
  game_path_max_bytes: 1000,
};

function copyTree(sourceDir: string, targetDir: string): void {
  mkdirSync(targetDir, { recursive: true });
  const entries = readdirSync(sourceDir).sort();
  for (const entry of entries) {
    const from = join(sourceDir, entry);
    const to = join(targetDir, entry);
    if (statSync(from).isDirectory()) {
      copyTree(from, to);
    } else {
      cpSync(from, to);
    }
  }
}

function requireDir(path: string, label: string): void {
  if (!existsSync(path) || !statSync(path).isDirectory()) {
    throw new Error(`missing ${label} directory: ${path}`);
  }
}

function main(): void {
  const gameDir = join(repoRoot, 'game');
  const screenshotsDir = join(repoRoot, 'screenshots');
  requireDir(gameDir, 'game');
  requireDir(screenshotsDir, 'screenshots');

  // Clear anything a previous run left behind so a rerun into a dirty
  // directory still writes exactly the same bytes as a fresh one.
  for (const stale of ['game', 'screenshots', 'dossier.json']) {
    rmSync(join(outputDir, stale), { recursive: true, force: true });
  }
  mkdirSync(outputDir, { recursive: true });
  copyTree(gameDir, join(outputDir, 'game'));
  copyTree(screenshotsDir, join(outputDir, 'screenshots'));

  const dossier = buildDossier(outputDir, DOSSIER_CAPS);
  writeFileSync(join(outputDir, 'dossier.json'), dossier);
}

main();
