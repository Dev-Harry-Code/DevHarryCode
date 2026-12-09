/**
 * Local image pool used anywhere the old build reached out to a stock-photo CDN.
 *
 * The globe card textures, the preloader warm-up and the detail overlay all used
 * to request images.pexels.com at runtime. Those requests fail in offline /
 * sandboxed / privacy-blocked contexts, and each failure left a card blank, so
 * everything now resolves against /public instead. Files ship with the build:
 * no network round trip, no remote-pattern config to keep in sync.
 */
export const localImagePool = [
  "/assets/programmer/programmer-01.jpg",
  "/assets/matrix/matrix-01.jpg",
  "/assets/programmer/programmer-02.jpg",
  "/assets/matrix/matrix-02.jpg",
  "/assets/programmer/programmer-03.jpg",
  "/assets/matrix/matrix-03.jpg",
  "/assets/programmer/programmer-04.jpg",
  "/assets/matrix/matrix-04.jpg",
  "/assets/programmer/programmer-05.jpg",
  "/assets/matrix/matrix-05.jpg",
  "/assets/programmer/programmer-06.jpg",
  "/assets/matrix/matrix-06.jpg",
  "/assets/programmer/programmer-07.jpg",
  "/assets/matrix/matrix-07.jpg",
  "/assets/programmer/programmer-08.jpg",
  "/assets/matrix/matrix-08.jpg",
  "/assets/programmer/programmer-09.jpg",
  "/assets/matrix/matrix-09.jpg",
  "/assets/programmer/programmer-10.jpg",
  "/assets/matrix/matrix-10.jpg",
] as const;

/** Stable mapping: card index -> local file, so a card never changes art mid-scroll. */
export function localImageFor(index: number): string {
  return localImagePool[((index % localImagePool.length) + localImagePool.length) % localImagePool.length];
}
