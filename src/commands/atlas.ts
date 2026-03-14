/**
 * atlas inspect <file> [--json]
 * For .atlas only: output page and region details.
 */

import * as fs from "fs";
import * as path from "path";
import { getSpine } from "../runtime/loadSpineCore";
import { createStubTextureLoader } from "../runtime/atlasTextureStub";
import { atlasToDto } from "../services/spineInspector";
import { format } from "../services/output";

export interface AtlasInspectOptions {
  file: string;
  json: boolean;
}

/**
 * Runs atlas inspect. Throws if file is not .atlas or on parse error.
 */
export function runAtlasInspect(opts: AtlasInspectOptions): void {
  const ext = path.extname(opts.file).toLowerCase();
  if (ext !== ".atlas") {
    throw new Error("atlas inspect expects a .atlas file.");
  }

  const content = fs.readFileSync(opts.file, "utf8");
  const spine = getSpine() as {
    TextureAtlas: new (atlasText: string, textureLoader: (path: string) => unknown) => unknown;
  };
  const textureLoader = createStubTextureLoader();
  const atlas = new spine.TextureAtlas(content, textureLoader) as {
    pages?: Array<{ name?: string }>;
    regions?: Array<{ name?: string }>;
  };
  const dto = atlasToDto(atlas);
  console.log(format(dto, { json: opts.json }));
}
