#!/usr/bin/env node

import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const testDirectory = path.dirname(fileURLToPath(import.meta.url));
const kitRoot = path.resolve(testDirectory, "..");
const fixtureConfig = path.join(testDirectory, "fixtures", "bootstrap-config.json");
const target = fs.mkdtempSync(path.join(os.tmpdir(), "vibe-check-self-test-"));

const manifest = JSON.parse(
  fs.readFileSync(path.join(kitRoot, "manifest.json"), "utf8"),
);
const packageMetadata = JSON.parse(
  fs.readFileSync(path.join(kitRoot, "package.json"), "utf8"),
);
assert.equal(packageMetadata.version, manifest.version);

function run(command, args, cwd = target) {
  const result = spawnSync(command, args, {
    cwd,
    encoding: "utf8",
  });
  if (result.status !== 0) {
    throw new Error(
      `${command} ${args.join(" ")} failed (${result.status})\n${result.stdout}\n${result.stderr}`,
    );
  }
  return result;
}

function runWithoutAsserting(command, args, cwd = target, options = {}) {
  return spawnSync(command, args, {
    cwd,
    encoding: "utf8",
    ...options,
  });
}

try {
  fs.writeFileSync(
    path.join(target, "package.json"),
    JSON.stringify(
      {
        name: "fixture",
        scripts: {
          dev: "echo dev",
          build: "echo build",
          "type-check": "echo types",
          test: "echo test",
        },
      },
      null,
      2,
    ) + "\n",
  );

  run(process.execPath, [
    path.join(kitRoot, "init.mjs"),
    "--config",
    fixtureConfig,
    "--target",
    target,
  ]);

  const packageJson = JSON.parse(
    fs.readFileSync(path.join(target, "package.json"), "utf8"),
  );
  assert.equal(packageJson.scripts["vibe-check"], "node scripts/vibe-check.mjs");
  for (const script of ["dev", "build", "type-check", "test"]) {
    assert.match(packageJson.scripts[script], /^npm run vibe-check && /);
  }

  const config = JSON.parse(
    fs.readFileSync(path.join(target, "vibe-check.config.json"), "utf8"),
  );
  assert.deepEqual(config.enforcement.roots, ["app/**"]);
  assert.deepEqual(config.requirements.categories, ["GOV", "UX", "APP"]);
  assert.equal(config.checks.emptyEnforcementSeverity, "warning");

  const emptyEnforcement = run(process.execPath, [
    path.join(target, "scripts", "vibe-check.mjs"),
  ]);
  assert.match(emptyEnforcement.stdout, /No source files matched/);
  assert.match(emptyEnforcement.stdout, /No blocking failures/);

  fs.mkdirSync(path.join(target, "app"), { recursive: true });
  fs.writeFileSync(
    path.join(target, "app", "page.ts"),
    "// REQ-UX-001\nexport const page = true;\n",
  );
  const traceabilityPath = path.join(target, "docs", "Traceability.md");
  fs.appendFileSync(
    traceabilityPath,
    "\n| REQ-GOV-001 | `app/page.ts` | Deliberately wrong row |\n",
  );

  const mismatchedTraceability = runWithoutAsserting(process.execPath, [
    path.join(target, "scripts", "vibe-check.mjs"),
  ]);
  assert.equal(mismatchedTraceability.status, 1);
  assert.match(mismatchedTraceability.stdout, /not on a row for its requirement tag/);

  fs.appendFileSync(
    traceabilityPath,
    "| REQ-UX-001 | `app/page.ts` | Correct self-test mapping |\n",
  );

  const enforcement = run(process.execPath, [
    path.join(target, "scripts", "vibe-check.mjs"),
  ]);
  assert.match(enforcement.stdout, /Scanned 1 files/);
  assert.match(enforcement.stdout, /All checks passed/);

  const pipedTarget = fs.mkdtempSync(path.join(os.tmpdir(), "vibe-check-piped-test-"));
  try {
    const pipedAnswers = [
      "Piped Fixture",
      "prototype",
      "src/**",
      "",
      "manual",
      "y",
      "n",
      "n",
      "n",
      "n",
      "n",
      "n",
    ].join("\n");
    const pipedInstall = runWithoutAsserting(
      process.execPath,
      [path.join(kitRoot, "init.mjs"), "--target", pipedTarget],
      pipedTarget,
      { input: pipedAnswers },
    );
    assert.equal(pipedInstall.status, 0, pipedInstall.stderr);
    assert.equal(
      JSON.parse(
        fs.readFileSync(path.join(pipedTarget, "vibe-check.config.json"), "utf8"),
      ).enforcement.roots[0],
      "src/**",
    );
  } finally {
    fs.rmSync(pipedTarget, { recursive: true, force: true });
  }

  console.log(`Self-test passed: ${target}`);
} finally {
  fs.rmSync(target, { recursive: true, force: true });
}
