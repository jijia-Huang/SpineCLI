/**
 * validate <file> [--atlas <atlas>] [--json]
 * Parse and report success/failure, version warning (e.g. not 3.8.xx). Exit code 1 on parse error.
 */

import { loadAndParse } from "../runtime/parseFile";

export interface ValidateOptions {
  file: string;
  atlas?: string;
  json: boolean;
}

const SUPPORTED_VERSION_PREFIX = "3.8";

function checkVersion(version: string | null | undefined): { ok: boolean; message: string } {
  if (version == null || version === "") {
    return { ok: true, message: "No version in file." };
  }
  if (version.startsWith(SUPPORTED_VERSION_PREFIX)) {
    return { ok: true, message: `Version ${version} is supported (3.8.xx).` };
  }
  return {
    ok: false,
    message: `Version warning: ${version} is not 3.8.xx. Spine CLI targets 3.8.xx.`,
  };
}

/**
 * Runs validate command. Returns a result object; does not throw on parse success.
 * Throws only on parse error (caller should use exit code 1).
 */
export function runValidate(opts: ValidateOptions): { success: true; versionWarning?: string } | { success: false; error: string } {
  try {
    const result = loadAndParse(opts.file, opts.atlas);

    if (result.kind === "atlas") {
      if (opts.json) {
        console.log(JSON.stringify({ success: true, type: "atlas", message: "Atlas parsed successfully." }, null, 2));
      } else {
        console.log("OK (atlas parsed successfully).");
      }
      return { success: true };
    }

    const data = result.data as { version?: string | null };
    const v = checkVersion(data.version);
    if (opts.json) {
      const out: { success: boolean; type: string; version?: string; versionWarning?: string } = {
        success: true,
        type: "skeleton",
      };
      if (data.version != null) out.version = data.version;
      if (!v.ok) out.versionWarning = v.message;
      console.log(JSON.stringify(out, null, 2));
    } else {
      console.log("OK (skeleton parsed successfully).");
      if (!v.ok) {
        console.warn("Warning:", v.message);
        return { success: true, versionWarning: v.message };
      }
    }
    return { success: true };
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    if (opts.json) {
      console.log(JSON.stringify({ success: false, error: message }, null, 2));
    } else {
      console.error("Parse error:", message);
    }
    return { success: false, error: message };
  }
}
