// Twin Lanterns — make.fun entry point.
// Copies game/ and screenshots/ from this repository into the output
// directory (MAKEFUN_OUTPUT_DIR, default /output), then asks the kit's
// dossier builder to describe that output and writes dossier.json.
//
// Grader constraints honoured here:
// - the repository may be read-only and the working directory may be /,
//   so every source path is resolved relative to this file, never cwd;
// - the output directory is a mounted volume: it must never be deleted,
//   only emptied entry by entry;
// - copies of read-only files keep their read-only mode, so copied
//   trees are chmod'ed writable before anything writes into them.

import { cpSync, chmodSync, existsSync, mkdirSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-game.ts";

const repoDir = dirname(fileURLToPath(import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";

function makeWritableRecursive(target: string): void {
  const info = statSync(target);
  chmodSync(target, info.isDirectory() ? 0o755 : 0o644);
  if (info.isDirectory()) {
    for (const entry of readdirSync(target)) {
      makeWritableRecursive(join(target, entry));
    }
  }
}

function emptyDirectoryContents(dir: string): void {
  for (const entry of readdirSync(dir)) {
    const entryPath = join(dir, entry);
    try {
      makeWritableRecursive(entryPath);
    } catch {
      // Best effort: removal below reports any real problem.
    }
    rmSync(entryPath, { recursive: true, force: true });
  }
}

function copyTreeIntoOutput(sourceName: string): void {
  const source = join(repoDir, sourceName);
  const destination = join(outputDir, sourceName);
  cpSync(source, destination, { recursive: true });
  makeWritableRecursive(destination);
}

function main(): void {
  if (!existsSync(outputDir)) {
    mkdirSync(outputDir, { recursive: true });
  }
  emptyDirectoryContents(outputDir);

  copyTreeIntoOutput("game");
  if (existsSync(join(repoDir, "screenshots"))) {
    copyTreeIntoOutput("screenshots");
  }

  const caps = {
    text_max_bytes: 512 * 1024,
    total_max_bytes: 8 * 1024 * 1024,
    file_max_bytes: 1024 * 1024,
    max_files: 128,
  };
  const dossier: Uint8Array = buildDossier(outputDir, caps as never);
  writeFileSync(join(outputDir, "dossier.json"), dossier);
}

main();
