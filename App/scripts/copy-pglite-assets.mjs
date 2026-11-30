import { copyFileSync, existsSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";

// The production bundle loads PGLite from a rewritten file under
// `.vercel/output/.../_libs/`. PGLite reads its wasm next to that file.
// Deployed apps use Neon and never open these files; local preview does.
const require = createRequire(import.meta.url);
const srcDir = dirname(require.resolve("@electric-sql/pglite"));
const dest = join(process.cwd(), ".vercel/output/functions/__server.func/_libs");
if (!existsSync(dest)) {
  console.log("[pglite] no server bundle yet — skip");
  process.exit(0);
}
for (const name of ["pglite.data", "pglite.wasm", "initdb.wasm"]) {
  copyFileSync(join(srcDir, name), join(dest, name));
}
console.log("[pglite] wasm assets copied next to the server bundle");
