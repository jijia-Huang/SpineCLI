#!/usr/bin/env node
/**
 * spine-ts-cli — inspect, list, validate, and atlas commands for Spine assets.
 * Supports .json, .skel, .atlas. Use --json for machine output.
 * Exit codes: 0 success, 1 parse/runtime error, 2 invalid args.
 */

import { runInspect } from "./commands/inspect";
import { runList, type ListType } from "./commands/list";
import { runValidate } from "./commands/validate";
import { runAtlasInspect } from "./commands/atlas";

const argv = process.argv.slice(2);

const EXIT_SUCCESS = 0;
const EXIT_PARSE_ERROR = 1;
const EXIT_INVALID_ARGS = 2;

function printHelp(): void {
  const help = `
spine-ts — Spine skeleton/atlas CLI (spine-ts)

Usage:
  spine-ts inspect <file> [--atlas <atlas>] [--json]
  spine-ts list <file> --type <animations|skins|bones|slots|events|all> [--atlas <atlas>] [--prefix <prefix>] [--json]
  spine-ts validate <file> [--atlas <atlas>] [--json]
  spine-ts atlas inspect <file> [--json]

Commands:
  inspect   Summary of skeleton or atlas (version, bounds, counts).
  list      List names (animations, skins, bones, slots, events). Use --prefix to filter (e.g. HP_ for bones).
  validate  Parse and report success/failure and version warnings.
  atlas     Atlas-specific commands (e.g. atlas inspect).

Options:
  --json    Output stable JSON instead of human-readable text.
  --atlas   Path to .atlas file for skeleton-aware validation/inspect.
  --prefix  (list only) Only list names starting with this string (e.g. --prefix HP_ for bones).

Supported formats: .json, .skel, .atlas.
Exit codes: 0 success, 1 parse/runtime error, 2 invalid args.
`.trim();
  console.log(help);
}

/** Parse flags: --json, --atlas <path>, --type <value>, --prefix <value>. Rest are positional. */
function parseArgs(args: string[]): { json: boolean; atlas?: string; type?: string; prefix?: string; positional: string[] } {
  let json = false;
  let atlas: string | undefined;
  let typeVal: string | undefined;
  let prefix: string | undefined;
  const positional: string[] = [];

  for (let i = 0; i < args.length; i++) {
    if (args[i] === "--json") {
      json = true;
    } else if (args[i] === "--atlas" && i + 1 < args.length) {
      atlas = args[++i];
    } else if (args[i] === "--type" && i + 1 < args.length) {
      typeVal = args[++i];
    } else if (args[i] === "--prefix" && i + 1 < args.length) {
      prefix = args[++i];
    } else if (!args[i].startsWith("--")) {
      positional.push(args[i]);
    }
  }
  return { json, atlas, type: typeVal, prefix, positional };
}

function main(): void {
  const cmd = argv[0];
  if (!cmd || cmd === "--help" || cmd === "-h") {
    printHelp();
    process.exit(EXIT_SUCCESS);
  }

  const known = ["inspect", "list", "validate", "atlas"];
  if (!known.includes(cmd)) {
    console.error(`Unknown command: ${cmd}`);
    printHelp();
    process.exit(EXIT_INVALID_ARGS);
  }

  if (cmd === "atlas") {
    const sub = argv[1];
    if (sub !== "inspect") {
      console.error("atlas subcommand must be: atlas inspect <file> [--json]");
      process.exit(EXIT_INVALID_ARGS);
    }
    const { json, positional } = parseArgs(argv.slice(2));
    const file = positional[0];
    if (!file) {
      console.error("atlas inspect requires <file>");
      process.exit(EXIT_INVALID_ARGS);
    }
    try {
      runAtlasInspect({ file, json });
      process.exit(EXIT_SUCCESS);
    } catch (err) {
      console.error(err instanceof Error ? err.message : err);
      process.exit(EXIT_PARSE_ERROR);
    }
  }

  const { json, atlas, type: typeOpt, prefix, positional } = parseArgs(argv.slice(1));
  const file = positional[0];

  if (cmd === "inspect") {
    if (!file) {
      console.error("inspect requires <file>");
      process.exit(EXIT_INVALID_ARGS);
    }
    try {
      runInspect({ file, atlas, json });
      process.exit(EXIT_SUCCESS);
    } catch (err) {
      console.error(err instanceof Error ? err.message : err);
      process.exit(EXIT_PARSE_ERROR);
    }
  }

  if (cmd === "list") {
    const listTypes: ListType[] = ["animations", "skins", "bones", "slots", "events", "all"];
    if (!file) {
      console.error("list requires <file>");
      process.exit(EXIT_INVALID_ARGS);
    }
    if (!typeOpt || !listTypes.includes(typeOpt as ListType)) {
      console.error("list requires --type <animations|skins|bones|slots|events|all>");
      process.exit(EXIT_INVALID_ARGS);
    }
    try {
      runList({ file, type: typeOpt as ListType, atlas, prefix, json });
      process.exit(EXIT_SUCCESS);
    } catch (err) {
      console.error(err instanceof Error ? err.message : err);
      process.exit(EXIT_PARSE_ERROR);
    }
  }

  if (cmd === "validate") {
    if (!file) {
      console.error("validate requires <file>");
      process.exit(EXIT_INVALID_ARGS);
    }
    const result = runValidate({ file, atlas, json });
    process.exit(result.success ? EXIT_SUCCESS : EXIT_PARSE_ERROR);
  }

  printHelp();
  process.exit(EXIT_SUCCESS);
}

main();
