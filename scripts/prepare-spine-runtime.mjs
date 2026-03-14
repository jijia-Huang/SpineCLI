/**
 * Reads spine-ts/build/spine-core.js and writes a Node-loadable wrapper to dist/spine-core-node.js.
 * The bundle uses a global IIFE (var spine; (function(spine){ ... })(spine || (spine = {})));
 * We append module.exports = spine so require() returns the spine namespace.
 * No DOM/browser globals are required for atlas/skeleton parsing only.
 */

import { readFileSync, writeFileSync, mkdirSync } from "fs";
import { dirname, join } from "path";
import { fileURLToPath } from "url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, "..");
const inputPath = join(root, "spine-ts", "build", "spine-core.js");
const outputDir = join(root, "dist");
const outputPath = join(outputDir, "spine-core-node.js");

const bundle = readFileSync(inputPath, "utf8");
const wrapper = bundle.trimEnd() + "\nmodule.exports = spine;\n";

mkdirSync(outputDir, { recursive: true });
writeFileSync(outputPath, wrapper, "utf8");

console.log("prepare-spine-runtime: wrote", outputPath);
