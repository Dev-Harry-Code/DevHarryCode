# LAIN Intro and 3D Field Reference Notes

Handoff notes for the next session. These are design observations only; no implementation changes are requested in this note.

## Intended sequence

This section comes **after the portfolio terminal section**. The video described here is a new part of this section, inspired by LAIN's intro video. It is not the website's existing hero video.

1. Finish the terminal section, then leave a short visual transition gap.
2. Start a video as the opening visual of the new LAIN-inspired section.
3. As the visitor scrolls, pull that video back and clip it into one panel in a much larger field of video clips, portfolio images, and visual fragments. The video becomes part of the section's background object canvas.
4. Reveal the metallic `DEVHARRYCODE` wordmark after that pullback. Keep it in the foreground, in front of the assembled visual field.
5. Continue the pinned, scroll-led sequence while the surrounding panels travel around the wordmark in a deep cylindrical / helix arrangement.

The new section video should visibly become part of the composition. It should not be confused with or reuse the site's preceding hero video. It should not linger as a blurred layer bleeding in from the edge, and the scene should not begin with a lone dashboard image behind the title.

## Visual reference

- Study the desktop intro sequence on [LAIN Agency](https://lainagency.com/), especially the transition from the hero video into the 3D wordmark and surrounding work panels.
- Use LAIN project imagery as visual reference where suitable, or source portfolio-style imagery from Pexels. Build a varied field of many separate panels with distinct images, sizes, depths, and slight angles.
- Keep the environment black and restrained, with the fine grid and edge fades. Let the panels and chrome wordmark carry the contrast.
- The wordmark should read as a compact, substantial 3D object with reflective metallic faces, bevels, and visible extrusion. Avoid the oversized thin-outline treatment from the rough local preview.

## Interaction

- The cards, clips, and wordmark respond to mouse / cursor movement. Pointer movement should affect depth, tilt, parallax, and the chrome reflections so the composition feels spatial and alive.
- Scrolling and pointer input work together: scroll advances the helix sequence; cursor movement adds local, responsive movement without taking control away from scrolling.
- Keep motion smooth and bounded. Respect reduced-motion preferences and leave normal page scrolling usable.

## Next-session review checklist

- First inspect LAIN at desktop size and document the reference video's pullback, timing of the wordmark reveal, panel distribution, and pointer response before changing code.
- Compare the result against the supplied LAIN screenshots and the current localhost composition.
- Make the video-to-panel transition the foundation of the sequence, then place the metallic wordmark in front of the panel field.
- Confirm the panel field reads as many independent floating works around the wordmark, rather than a single centered image or a spherical grid.
