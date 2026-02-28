// central definition of built-in frames and stickers
// automatically enumerates all image files in the assets directories

function makeLabel(path) {
  // take filename, strip extension and decode
  const parts = path.split("/");
  const name = parts[parts.length - 1];
  return decodeURIComponent(name.replace(/\.[^/.]+$/, ""));
}

// Vite glob import to gather URLs at build time
const frameModules = import.meta.glob(
  "../assets/frames/*.{png,jpg,jpeg,svg}",
  { as: "url", eager: true }
);
export const FRAME_PALETTE = Object.entries(frameModules).map(
  ([path, url], idx) => ({
    id: `frame-${idx}`,
    label: makeLabel(path),
    url,
  })
);

const stickerModules = import.meta.glob(
  "../assets/stickers/*.{png,jpg,jpeg,svg}",
  { as: "url", eager: true }
);
export const STICKER_PALETTE = Object.entries(stickerModules).map(
  ([path, url], idx) => ({
    id: `sticker-${idx}`,
    label: makeLabel(path),
    url,
  })
);

export default { FRAME_PALETTE, STICKER_PALETTE };