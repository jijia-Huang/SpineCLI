/**
 * Format DTOs as human-readable text or JSON for CLI output.
 */

import type { SkeletonDataDto, AtlasDto } from "./spineInspector";

export type InspectDto = SkeletonDataDto | AtlasDto;

function isAtlasDto(dto: InspectDto): dto is AtlasDto {
  return "pages" in dto && "regions" in dto && !("boneCount" in dto);
}

/**
 * Formats a skeleton or atlas DTO as human-readable text or JSON.
 * - json: true  → JSON.stringify(dto, null, 2)
 * - json: false → human-readable lines
 */
export function format(
  dto: InspectDto,
  opts: { json: boolean }
): string {
  if (opts.json) {
    return JSON.stringify(dto, null, 2);
  }

  const lines: string[] = [];

  if (isAtlasDto(dto)) {
    lines.push(`pages: ${dto.pages.length}`);
    for (const p of dto.pages) {
      lines.push(`  - ${p.name}`);
    }
    lines.push(`regions: ${dto.regions.length}`);
    for (const r of dto.regions) {
      lines.push(`  - ${r.name}`);
    }
  } else {
    lines.push(`version: ${dto.version ?? "(none)"}`);
    lines.push(`hash: ${dto.hash ?? "(none)"}`);
    lines.push(`bones: ${dto.boneCount}`);
    for (const n of dto.boneNames) {
      lines.push(`  - ${n}`);
    }
    lines.push(`slots: ${dto.slotCount}`);
    lines.push(`skins: ${dto.skinNames.length}`);
    for (const n of dto.skinNames) {
      lines.push(`  - ${n}`);
    }
    lines.push(`animations: ${dto.animationNames.length}`);
    for (const n of dto.animationNames) {
      lines.push(`  - ${n}`);
    }
    lines.push(`events: ${dto.eventNames.length}`);
    for (const n of dto.eventNames) {
      lines.push(`  - ${n}`);
    }
  }

  return lines.join("\n");
}
