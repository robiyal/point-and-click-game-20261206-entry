// main.ts — hand-in program (Node 22 stdlib only): mkdir + copy game/ and
// screenshots/ to /output, write dossier.json via vendor buildDossier.
// Never deletes the output dir itself (rmSync on a mount point = EBUSY).
import { mkdirSync, readdirSync, copyFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join, dirname } from 'node:path';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

function getRepoRoot(): string {
  return dirname(fileURLToPath(import.meta.url));
}

function ensureDir(path: string): void {
  mkdirSync(path, { recursive: true });
}

function copyRecursive(src: string, dest: string): number {
  let count = 0;
  const entries = readdirSync(src, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name));
  for (const entry of entries) {
    const srcPath = join(src, entry.name);
    const destPath = join(dest, entry.name);
    if (entry.isDirectory()) {
      ensureDir(destPath);
      count += copyRecursive(srcPath, destPath);
    } else if (entry.isFile()) {
      copyFileSync(srcPath, destPath);
      count++;
    }
    // ignore other types (symlinks, etc.)
  }
  return count;
}

// Determine output directory
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
ensureDir(outDir);

// Compute repository root
const repoRoot = getRepoRoot();

// Copy game/ and screenshots/ (never delete the output dir itself)
let totalCopied = 0;
const gameSrc = join(repoRoot, 'game');
const gameDest = join(outDir, 'game');
ensureDir(gameDest);
totalCopied += copyRecursive(gameSrc, gameDest);

const screenshotsSrc = join(repoRoot, 'screenshots');
const screenshotsDest = join(outDir, 'screenshots');
ensureDir(screenshotsDest);
totalCopied += copyRecursive(screenshotsSrc, screenshotsDest);

console.log(`Copied ${totalCopied} files to ${outDir}`);

// Build dossier (buildDossier returns the exact bytes to write)
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  const dossier = buildDossier(outDir, caps);
  const dossierPath = join(outDir, 'dossier.json');
  writeFileSync(dossierPath, dossier);
} catch (e) {
  if (e instanceof DossierError) {
    process.stderr.write(e.message + '\n');
    process.exitCode = 1;
  } else {
    throw e;
  }
}
