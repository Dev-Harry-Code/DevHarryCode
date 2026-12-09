/**
 * One spring setting for every scroll-linked scene.
 *
 * Sections previously each picked their own stiffness/damping, which made the
 * page feel like it was settling in several tempos at once: the hero would
 * glide, then the project deck would snap. Importing a single config means the
 * hero, projects, stack and footer all ease out on the same curve, so a flick
 * of the wheel reads as one continuous motion down the page.
 *
 * Values are intentionally slow and slightly under-damped: stiffness 62 gives a
 * ~450ms settle at 60fps, damping 27 keeps a trace of trailing momentum without
 * the visible bounce that damping < 25 produces. restDelta is tight so motion
 * values stop invalidating frames once they have visually landed.
 */
export const SCROLL_SPRING = {
  stiffness: 62,
  damping: 27,
  mass: 1,
  restDelta: 0.0004,
} as const;
