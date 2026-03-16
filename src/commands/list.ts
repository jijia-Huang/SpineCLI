/**
 * list <file> --type <animations|skins|bones|slots|events|all> [--atlas <atlas>] [--prefix <prefix>] [--json]
 * Same load/parse, then list names by type. Optional --prefix filters names to those starting with the given string.
 */

import { loadAndParse } from "../runtime/parseFile";

export type ListType = "animations" | "skins" | "bones" | "slots" | "events" | "all";

export interface ListOptions {
  file: string;
  type: ListType;
  atlas?: string;
  /** If set, only list names that start with this prefix (e.g. HP_ for bones). */
  prefix?: string;
  json: boolean;
}

interface SkeletonDataLike {
  bones?: Array<{ name: string }>;
  slots?: Array<{ name: string }>;
  skins?: Array<{ name: string }>;
  animations?: Array<{ name: string }>;
  events?: Array<{ name: string }>;
}

function getNames(data: SkeletonDataLike, type: ListType): string[] {
  switch (type) {
    case "bones":
      return (data.bones ?? []).map((b) => b.name ?? "");
    case "slots":
      return (data.slots ?? []).map((s) => s.name ?? "");
    case "skins":
      return (data.skins ?? []).map((s) => s.name ?? "");
    case "animations":
      return (data.animations ?? []).map((a) => a.name ?? "");
    case "events":
      return (data.events ?? []).map((e) => e.name ?? "");
    case "all": {
      const names: string[] = [];
      (data.bones ?? []).forEach((b) => names.push(`bone:${b.name ?? ""}`));
      (data.slots ?? []).forEach((s) => names.push(`slot:${s.name ?? ""}`));
      (data.skins ?? []).forEach((s) => names.push(`skin:${s.name ?? ""}`));
      (data.animations ?? []).forEach((a) => names.push(`animation:${a.name ?? ""}`));
      (data.events ?? []).forEach((e) => names.push(`event:${e.name ?? ""}`));
      return names;
    }
    default:
      return [];
  }
}

/**
 * Runs list command. Throws on parse error or if file is atlas (list expects skeleton).
 */
export function runList(opts: ListOptions): void {
  const result = loadAndParse(opts.file, opts.atlas);

  if (result.kind === "atlas") {
    throw new Error("list command expects a skeleton file (.json or .skel), not .atlas. Use 'atlas inspect' for atlas files.");
  }

  let names = getNames(result.data as SkeletonDataLike, opts.type);

  // 專案規格：list bones 僅輸出名稱以 hp_ 開頭者（大小寫不敏感）
  if (opts.type === "bones") {
    names = names.filter((n) => n.toLowerCase().startsWith("hp_"));
  }

  if (opts.prefix !== undefined && opts.prefix !== "") {
    const p = opts.prefix.toLowerCase();
    names = names.filter((n) => n.toLowerCase().startsWith(p));
  }

  if (opts.json) {
    console.log(JSON.stringify({ type: opts.type, names }, null, 2));
  } else {
    for (const n of names) {
      console.log(n);
    }
  }
}
