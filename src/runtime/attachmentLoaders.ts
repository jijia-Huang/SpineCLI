/**
 * AttachmentLoader for SkeletonJson/SkeletonBinary: AtlasAttachmentLoader using
 * the atlas stub so we can parse skeleton structure (inspect/validate) with or
 * without real texture images. Optional stub loader for parse-only when no atlas.
 */

import { getSpine } from "./loadSpineCore";
import { createStubTextureLoader } from "./atlasTextureStub";

/**
 * Creates an AttachmentLoader by parsing atlas text with stub textures and
 * returning spine.AtlasAttachmentLoader(atlas). Use for skeleton parsing when
 * you have .atlas content; region/mesh attachments will resolve by name.
 */
export function createAtlasAttachmentLoader(atlasText: string): unknown {
  const spine = getSpine() as {
    TextureAtlas: new (atlasText: string, textureLoader: (path: string) => unknown) => unknown;
    AtlasAttachmentLoader: new (atlas: unknown) => unknown;
  };
  const textureLoader = createStubTextureLoader();
  const atlas = new spine.TextureAtlas(atlasText, textureLoader);
  return new spine.AtlasAttachmentLoader(atlas);
}

/**
 * Minimal AttachmentLoader that returns stub attachments so skeleton JSON/binary
 * can be parsed without an atlas (inspect/validate structure only). Region and
 * mesh attachments get a dummy region object so parsing does not throw.
 */
export function createStubAttachmentLoader(): unknown {
  const spine = getSpine() as {
    RegionAttachment: new (name: string) => { setRegion: (r: unknown) => void };
    MeshAttachment: new (name: string) => { region: unknown };
    BoundingBoxAttachment: new (name: string) => unknown;
    PathAttachment: new (name: string) => unknown;
    PointAttachment: new (name: string) => unknown;
    ClippingAttachment: new (name: string) => unknown;
  };

  const dummyRegion: Record<string, unknown> = {
    renderObject: null,
    u: 0,
    v: 0,
    u2: 1,
    v2: 1,
    width: 1,
    height: 1,
    rotate: false,
    offsetX: 0,
    offsetY: 0,
    originalWidth: 1,
    originalHeight: 1,
  };

  return {
    newRegionAttachment(_skin: unknown, name: string, _path: string) {
      const a = new spine.RegionAttachment(name);
      a.setRegion(dummyRegion);
      return a;
    },
    newMeshAttachment(_skin: unknown, name: string, _path: string) {
      const a = new spine.MeshAttachment(name);
      a.region = dummyRegion;
      return a;
    },
    newBoundingBoxAttachment(_skin: unknown, name: string) {
      return new spine.BoundingBoxAttachment(name);
    },
    newPathAttachment(_skin: unknown, name: string) {
      return new spine.PathAttachment(name);
    },
    newPointAttachment(_skin: unknown, name: string) {
      return new spine.PointAttachment(name);
    },
    newClippingAttachment(_skin: unknown, name: string) {
      return new spine.ClippingAttachment(name);
    },
  };
}
