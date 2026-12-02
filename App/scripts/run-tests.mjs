#!/usr/bin/env node
import { readdirSync } from "node:fs";
import { join } from "node:path";
import { spawnSync } from "node:child_process";

function findTests(directory, extension) {
  return readdirSync(directory, { withFileTypes: true })
    .flatMap((entry) => {
      const path = join(directory, entry.name);
      if (entry.isDirectory()) return findTests(path, extension);
      return entry.isFile() && entry.name.endsWith(`.test.${extension}`) ? [path] : [];
    })
    .sort();
}

function run(args) {
  const result = spawnSync(process.execPath, args, { stdio: "inherit" });
  if (result.error) {
    console.error("[tests] failed to start Node test runner:", result.error.message);
    return 1;
  }
  if (result.signal) {
    console.error(`[tests] Node test runner stopped by ${result.signal}`);
    return 1;
  }
  return result.status ?? 1;
}

const scriptTests = findTests("scripts", "mjs");
const sourceTests = findTests("src", "ts");

if (scriptTests.length === 0 && sourceTests.length === 0) {
  console.error("[tests] no test files found.");
  process.exitCode = 1;
} else {
  let failed = false;

  if (scriptTests.length > 0) {
    console.log(`\n=== JavaScript tests (${scriptTests.length} files) ===`);
    failed = run(["--test", ...scriptTests]) !== 0 || failed;
  }

  if (sourceTests.length > 0) {
    console.log(`\n=== TypeScript tests (${sourceTests.length} files) ===`);
    failed =
      run([
        "--disable-wasm-trap-handler",
        "--experimental-strip-types",
        "--test",
        ...sourceTests,
      ]) !== 0 || failed;
  }

  process.exitCode = failed ? 1 : 0;
}
