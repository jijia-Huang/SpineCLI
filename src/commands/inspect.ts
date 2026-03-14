/**
 * inspect <file> [--atlas <atlas>] [--json]
 * Load file (detect .json/.skel/.atlas), parse, call spineInspector, output.
 */

import { loadAndParse } from "../runtime/parseFile";
import { skeletonDataToDto, atlasToDto } from "../services/spineInspector";
import { format } from "../services/output";

export interface InspectOptions {
  file: string;
  atlas?: string;
  json: boolean;
}

/**
 * Runs inspect command: load, parse, convert to DTO, format.
 * Prints to console. Throws on parse error.
 */
export function runInspect(opts: InspectOptions): void {
  const result = loadAndParse(opts.file, opts.atlas);

  if (result.kind === "atlas") {
    const dto = atlasToDto(result.data as { pages?: Array<{ name?: string }>; regions?: Array<{ name?: string }> });
    console.log(format(dto, { json: opts.json }));
    return;
  }

  const dto = skeletonDataToDto(result.data as {
    version?: string | null;
    hash?: string | null;
    bones?: Array<{ name: string }>;
    slots?: Array<{ name: string }>;
    skins?: Array<{ name: string }>;
    events?: Array<{ name: string }>;
    animations?: Array<{ name: string }>;
  });
  console.log(format(dto, { json: opts.json }));
}
