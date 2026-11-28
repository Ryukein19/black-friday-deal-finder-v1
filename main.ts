// main.ts — hands in The Deal Hunt for black-friday-deal-finder-01.
// Node 22, standard library only. It copies app/ and screenshots/ from
// beside this file into the output directory (MAKEFUN_OUTPUT_DIR outside
// the grader, /output inside it) and writes dossier.json there with the
// vendored make.fun library, which must stay byte-for-byte the kit's copy.
//
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-frontend.ts";

const here = fileURLToPath(new URL(".", import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

mkdirSync(outDir, { recursive: true });
cpSync(join(here, "app"), join(outDir, "app"), { recursive: true });
mkdirSync(join(outDir, "screenshots"), { recursive: true });
if (existsSync(join(here, "screenshots"))) {
  cpSync(join(here, "screenshots"), join(outDir, "screenshots"), {
    recursive: true,
  });
}

// The scorer's caps: at most 4 screenshots, each at most 256 KiB; app/
// at most 993 files and directories and 16 MiB in all; the dossier text
// capped at 160 KiB.
writeFileSync(
  join(outDir, "dossier.json"),
  buildDossier(outDir, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    app_max_files: 993,
    app_max_bytes: 16777216,
  }),
);
