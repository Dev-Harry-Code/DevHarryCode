import type { SyntheticEvent } from "react";

export const FALLBACK_IMAGE = "/assets/matrix/matrix-01.jpg";
export const FALLBACK_VIDEO = "/media/hero-code.mp4";
export const FALLBACK_POSTER = "/media/hero-poster.jpg";

/** Keep a failed remote image from leaving an empty card or gallery panel. */
export function handleImageError(event: SyntheticEvent<HTMLImageElement>) {
  const image = event.currentTarget;
  if (image.dataset.fallbackApplied === "true") return;
  image.dataset.fallbackApplied = "true";
  image.srcset = "";
  image.src = FALLBACK_IMAGE;
}

/** Use a bundled clip/poster when a remote project clip is unavailable. */
export function handleVideoError(event: SyntheticEvent<HTMLVideoElement>) {
  const video = event.currentTarget;
  if (video.dataset.fallbackApplied === "true") return;
  video.dataset.fallbackApplied = "true";
  video.poster = FALLBACK_POSTER;
  video.src = FALLBACK_VIDEO;
  video.load();
}
