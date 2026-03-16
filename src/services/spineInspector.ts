/**
 * Converts parsed spine runtime objects (SkeletonData, TextureAtlas) into plain
 * DTOs for CLI output. Uses only plain data shapes; no spine types in the API.
 */

/** DTO for skeleton inspect / list. */
export interface SkeletonDataDto {
  version: string | null;
  hash: string | null;
  boneCount: number;
  /** Bone 名稱僅含專案規格：以 hp_ 開頭者（大小寫不敏感） */
  boneNames: string[];
  slotCount: number;
  skinNames: string[];
  animationNames: string[];
  eventNames: string[];
}

/** Page summary for atlas DTO. */
export interface AtlasPageDto {
  name: string;
}

/** Region summary for atlas DTO (name only per spec). */
export interface AtlasRegionDto {
  name: string;
}

/** DTO for atlas inspect. */
export interface AtlasDto {
  pages: AtlasPageDto[];
  regions: AtlasRegionDto[];
}

/** Spine SkeletonData-like shape (runtime object from getSpine()). */
interface SkeletonDataLike {
  version?: string | null;
  hash?: string | null;
  bones?: Array<{ name: string }>;
  slots?: Array<{ name: string }>;
  skins?: Array<{ name: string }>;
  events?: Array<{ name: string }>;
  animations?: Array<{ name: string }>;
}

/** Spine TextureAtlas-like shape. */
interface TextureAtlasLike {
  pages?: Array<{ name?: string }>;
  regions?: Array<{ name?: string }>;
}

/**
 * Builds a plain DTO from parsed SkeletonData.
 */
export function skeletonDataToDto(data: SkeletonDataLike): SkeletonDataDto {
  const bones = data.bones ?? [];
  const slots = data.slots ?? [];
  const skins = data.skins ?? [];
  const events = data.events ?? [];
  const animations = data.animations ?? [];

  const boneNames = bones
    .map((b) => b.name ?? "")
    .filter((n) => n.toLowerCase().startsWith("hp_"));

  return {
    version: data.version ?? null,
    hash: data.hash ?? null,
    boneCount: bones.length,
    boneNames,
    slotCount: slots.length,
    skinNames: skins.map((s) => s.name ?? ""),
    animationNames: animations.map((a) => a.name ?? ""),
    eventNames: events.map((e) => e.name ?? ""),
  };
}

/**
 * Builds a plain DTO from parsed TextureAtlas (pages and regions with names).
 */
export function atlasToDto(atlas: TextureAtlasLike): AtlasDto {
  const pages = (atlas.pages ?? []).map((p) => ({
    name: p.name ?? "",
  }));
  const regions = (atlas.regions ?? []).map((r) => ({
    name: r.name ?? "",
  }));
  return { pages, regions };
}
