/**
 * Automated tests: loadAndParse, inspect, list, validate, atlas, and CLI.
 * Run after build: npm run test
 * Fixtures: test/fixtures/minimal.json, test/fixtures/minimal.atlas
 */

import * as path from "path";
import * as childProcess from "child_process";
import { describe, it } from "node:test";
import assert from "node:assert";

// Run against built output (dist)
const dist = path.join(process.cwd(), "dist");
const fixtures = path.join(process.cwd(), "test", "fixtures");
const minimalJson = path.join(fixtures, "minimal.json");
const minimalAtlas = path.join(fixtures, "minimal.atlas");

// Lazy require so dist is built first
function loadParseFile() {
  return require(path.join(dist, "runtime", "parseFile"));
}
function loadInspect() {
  return require(path.join(dist, "commands", "inspect"));
}
function loadList() {
  return require(path.join(dist, "commands", "list"));
}
function loadValidate() {
  return require(path.join(dist, "commands", "validate"));
}
function loadAtlas() {
  return require(path.join(dist, "commands", "atlas"));
}

function captureConsoleLog<T>(fn: () => T): { result: T; stdout: string } {
  const chunks: string[] = [];
  const orig = console.log;
  console.log = (...args: unknown[]) => {
    chunks.push(args.map((a) => (typeof a === "string" ? a : JSON.stringify(a))).join(" "));
  };
  try {
    const result = fn();
    return { result, stdout: chunks.join("\n") };
  } finally {
    console.log = orig;
  }
}

describe("loadAndParse", () => {
  it("parses minimal.json and returns skeleton", () => {
    const { loadAndParse } = loadParseFile();
    const result = loadAndParse(minimalJson);
    assert.strictEqual(result.kind, "skeleton");
    const data = result.data as { bones?: { name: string }[]; slots?: { name: string }[] };
    assert.ok(Array.isArray(data.bones));
    assert.ok(Array.isArray(data.slots));
    assert.ok(data.bones.some((b) => b.name === "root"));
    assert.ok(data.slots.some((s) => s.name === "slot1"));
  });

  it("parses minimal.atlas and returns atlas", () => {
    const { loadAndParse } = loadParseFile();
    const result = loadAndParse(minimalAtlas);
    assert.strictEqual(result.kind, "atlas");
    const data = result.data as { pages?: unknown[]; regions?: unknown[] };
    assert.ok(Array.isArray(data.pages));
    assert.ok(Array.isArray(data.regions));
  });
});

describe("inspect", () => {
  it("inspect minimal.json --json: no throw, output has expected keys", () => {
    const { runInspect } = loadInspect();
    const { stdout } = captureConsoleLog(() => {
      runInspect({ file: minimalJson, json: true });
    });
    const out = JSON.parse(stdout) as Record<string, unknown>;
    assert.ok("version" in out);
    assert.ok("hash" in out);
    assert.strictEqual(typeof out.boneCount, "number");
    assert.strictEqual(typeof out.slotCount, "number");
    assert.ok(Array.isArray(out.skinNames));
    assert.ok(Array.isArray(out.animationNames));
    assert.ok(Array.isArray(out.eventNames));
  });

  it("inspect minimal.atlas --json: no throw, output has pages and regions", () => {
    const { runAtlasInspect } = loadAtlas();
    const { stdout } = captureConsoleLog(() => {
      runAtlasInspect({ file: minimalAtlas, json: true });
    });
    const out = JSON.parse(stdout) as { pages?: { name: string }[]; regions?: { name: string }[] };
    assert.ok(Array.isArray(out.pages));
    assert.ok(Array.isArray(out.regions));
    assert.ok(out.pages!.length >= 1);
    assert.ok(out.regions!.some((r) => r.name === "region1"));
  });
});

describe("list", () => {
  it("list minimal.json --type bones --json: no throw, names include root", () => {
    const { runList } = loadList();
    const { stdout } = captureConsoleLog(() => {
      runList({ file: minimalJson, type: "bones", json: true });
    });
    const out = JSON.parse(stdout) as { type: string; names: string[] };
    assert.strictEqual(out.type, "bones");
    assert.ok(out.names.includes("root"));
  });

  it("list minimal.json --type slots --json: no throw, names include slot1", () => {
    const { runList } = loadList();
    const { stdout } = captureConsoleLog(() => {
      runList({ file: minimalJson, type: "slots", json: true });
    });
    const out = JSON.parse(stdout) as { type: string; names: string[] };
    assert.strictEqual(out.type, "slots");
    assert.ok(out.names.includes("slot1"));
  });
});

describe("validate", () => {
  it("validate minimal.json --json: no throw, success true", () => {
    const { runValidate } = loadValidate();
    captureConsoleLog(() => {
      const result = runValidate({ file: minimalJson, json: true });
      assert.strictEqual(result.success, true);
    });
  });

  it("validate minimal.atlas --json: no throw", () => {
    const { runValidate } = loadValidate();
    captureConsoleLog(() => {
      const result = runValidate({ file: minimalAtlas, json: true });
      assert.strictEqual(result.success, true);
    });
  });
});

describe("atlas inspect", () => {
  it("atlas inspect minimal.atlas --json: no throw, expected keys", () => {
    const { runAtlasInspect } = loadAtlas();
    const { stdout } = captureConsoleLog(() => {
      runAtlasInspect({ file: minimalAtlas, json: true });
    });
    const out = JSON.parse(stdout) as { pages?: unknown[]; regions?: unknown[] };
    assert.ok(Array.isArray(out.pages));
    assert.ok(Array.isArray(out.regions));
  });
});

describe("CLI subprocess", () => {
  const cliPath = path.join(dist, "cli.js");

  it("spine-ts validate minimal.json --json: exit 0, stdout contains success", () => {
    const proc = childProcess.spawnSync(process.execPath, [cliPath, "validate", minimalJson, "--json"], {
      encoding: "utf8",
      cwd: process.cwd(),
    });
    assert.strictEqual(proc.status, 0, proc.stderr || proc.error?.message || "exit non-zero");
    assert.ok(proc.stdout.includes("success"), "stdout should contain success");
  });

  it("spine-ts inspect minimal.json --json: exit 0, stdout contains boneCount", () => {
    const proc = childProcess.spawnSync(process.execPath, [cliPath, "inspect", minimalJson, "--json"], {
      encoding: "utf8",
      cwd: process.cwd(),
    });
    assert.strictEqual(proc.status, 0, proc.stderr || proc.error?.message || "exit non-zero");
    assert.ok(proc.stdout.includes("boneCount"), "stdout should contain boneCount");
  });
});
