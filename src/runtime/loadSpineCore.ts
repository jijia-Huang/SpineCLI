/**
 * Loads the spine-core namespace from the Node wrapper (dist/spine-core-node.js).
 * Call getSpine() to obtain the spine namespace for TextureAtlas, SkeletonJson, etc.
 */

import path from "path";

const wrapperPath = path.join(__dirname, "..", "spine-core-node.js");

let spineNamespace: unknown = null;

/**
 * Returns the spine namespace (TextureAtlas, SkeletonJson, SkeletonBinary, AtlasAttachmentLoader, etc.).
 * Loaded once and cached.
 */
export function getSpine(): unknown {
  if (spineNamespace == null) {
    spineNamespace = require(wrapperPath);
  }
  return spineNamespace;
}
