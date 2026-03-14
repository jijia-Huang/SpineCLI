/**
 * Minimal texture stub for TextureAtlas parsing in Node (no real images).
 * TextureAtlas constructor expects textureLoader(path) => object with:
 *   setFilters(minFilter, magFilter), setWraps(uWrap, vWrap),
 *   getImage() => { width, height }, dispose().
 */

export interface StubTextureImage {
  width: number;
  height: number;
}

export interface StubTexture {
  setFilters(_minFilter: number, _magFilter: number): void;
  setWraps(_uWrap: number, _vWrap: number): void;
  getImage(): StubTextureImage;
  dispose(): void;
}

const defaultSize = 1;

/**
 * Creates a stub texture object suitable for TextureAtlas.load():
 * setFilters/setWraps/dispose are no-ops; getImage() returns a fake { width, height }.
 * Use so that atlas text can be parsed without loading real images.
 */
export function createStubTexture(
  width: number = defaultSize,
  height: number = defaultSize
): StubTexture {
  const image: StubTextureImage = { width, height };
  return {
    setFilters() {},
    setWraps() {},
    getImage() {
      return image;
    },
    dispose() {},
  };
}

/**
 * Returns a textureLoader function for spine.TextureAtlas constructor:
 * (path: string) => stub texture. Each path gets a stub with default 1x1 dimensions.
 */
export function createStubTextureLoader(
  defaultWidth: number = defaultSize,
  defaultHeight: number = defaultSize
): (path: string) => StubTexture {
  return (_path: string) =>
    createStubTexture(defaultWidth, defaultHeight);
}
