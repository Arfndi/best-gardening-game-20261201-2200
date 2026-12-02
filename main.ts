import { cpSync, mkdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { dirname, isAbsolute, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const repoDir = dirname(fileURLToPath(import.meta.url));
const requestedOutput = process.env.MAKEFUN_OUTPUT_DIR;
const outputDir = resolve(requestedOutput && requestedOutput.trim() !== '' ? requestedOutput : '/output');

function isInside(parent, child) {
  const rel = relative(parent, child);
  return rel === '' || (!rel.startsWith('..') && !isAbsolute(rel));
}

function assertSeparateOutput() {
  const protectedDirs = [repoDir, join(repoDir, 'game'), join(repoDir, 'screenshots')];
  for (const protectedDir of protectedDirs) {
    if (isInside(protectedDir, outputDir)) {
      throw new Error(`output directory must be separate from the repository sources: ${outputDir}`);
    }
  }
}

const dossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function requireDirectory(path, label) {
  let info;
  try {
    info = statSync(path);
  } catch {
    throw new Error(`${label} directory is required but was not found at ${path}`);
  }
  if (!info.isDirectory()) {
    throw new Error(`${label} path is required to be a directory: ${path}`);
  }
}

function copyTree(sourceDir, targetDir) {
  cpSync(sourceDir, targetDir, {
    recursive: true,
    force: true,
    errorOnExist: false,
    dereference: false,
  });
}

function main() {
  const gameSource = join(repoDir, 'game');
  const screenshotsSource = join(repoDir, 'screenshots');
  const gameTarget = join(outputDir, 'game');
  const screenshotsTarget = join(outputDir, 'screenshots');
  const dossierTarget = join(outputDir, 'dossier.json');

  requireDirectory(gameSource, 'game');
  requireDirectory(screenshotsSource, 'screenshots');
  assertSeparateOutput();

  mkdirSync(outputDir, { recursive: true });
  rmSync(gameTarget, { recursive: true, force: true });
  rmSync(screenshotsTarget, { recursive: true, force: true });
  rmSync(dossierTarget, { force: true });

  copyTree(gameSource, gameTarget);
  copyTree(screenshotsSource, screenshotsTarget);
  writeFileSync(dossierTarget, buildDossier(outputDir, dossierCaps));
}

main();
