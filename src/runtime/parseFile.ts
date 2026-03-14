/**
 * Load file by path, detect .json / .skel / .atlas by extension, and parse
 * using spine-core. Returns skeleton data or atlas; throws on parse error.
 */

import * as fs from "fs";
import * as path from "path";
import { getSpine } from "./loadSpineCore";
import { createAtlasAttachmentLoader, createStubAttachmentLoader } from "./attachmentLoaders";
import { createStubTextureLoader } from "./atlasTextureStub";

export type ParseResult =
  | { kind: "skeleton"; data: unknown }
  | { kind: "atlas"; data: unknown };

const EXT_JSON = ".json";
const EXT_SKEL = ".skel";
const EXT_ATLAS = ".atlas";

/**
 * Detects format from file extension. Returns "json" | "skel" | "atlas" or null if unsupported.
 */
export function detectFormat(filePath: string): "json" | "skel" | "atlas" | null {
  const ext = path.extname(filePath).toLowerCase();
  if (ext === EXT_JSON) return "json";
  if (ext === EXT_SKEL) return "skel";
  if (ext === EXT_ATLAS) return "atlas";
  return null;
}

/**
 * Load and parse a single file. Format is inferred from extension.
 * - .json / .skel: use stub attachment loader (no atlas). If atlasPath is provided, use atlas loader.
 * - .atlas: parse atlas only; atlasPath is ignored.
 * @throws on read or parse error
 */
export function loadAndParse(
  filePath: string,
  atlasPath?: string
): ParseResult {
  const format = detectFormat(filePath);
  if (format === null) {
    throw new Error(`Unsupported file extension. Use .json, .skel, or .atlas: ${filePath}`);
  }

  const spine = getSpine() as {
    SkeletonJson: new (loader: unknown) => { readSkeletonData: (json: string | object) => unknown };
    SkeletonBinary: new (loader: unknown) => { readSkeletonData: (binary: Uint8Array) => unknown };
    TextureAtlas: new (atlasText: string, textureLoader: (path: string) => unknown) => unknown;
  };

  if (format === "atlas") {
    const content = fs.readFileSync(filePath, "utf8");
    const textureLoader = createStubTextureLoader();
    const atlas = new spine.TextureAtlas(content, textureLoader);
    return { kind: "atlas", data: atlas };
  }

  // Skeleton: .json or .skel
  const loader =
    atlasPath != null
      ? createAtlasAttachmentLoader(fs.readFileSync(atlasPath, "utf8"))
      : createStubAttachmentLoader();

  if (format === "json") {
    const content = fs.readFileSync(filePath, "utf8");
    const json = content.trim().startsWith("{") ? content : JSON.parse(content);
    const reader = new spine.SkeletonJson(loader);
    const data = reader.readSkeletonData(json);
    return { kind: "skeleton", data };
  }

  // .skel
  const buffer = fs.readFileSync(filePath);
  const binary = new Uint8Array(buffer.buffer, buffer.byteOffset, buffer.byteLength);
  const reader = new spine.SkeletonBinary(loader);
  const data = reader.readSkeletonData(binary);
  return { kind: "skeleton", data };
}
