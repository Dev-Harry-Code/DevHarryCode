# WebGL liquid glass notes for the loader

## What makes the spill read as water

A convincing liquid spill needs a moving surface, coherent flow, and light response. A blurred color smear alone looks like paint or a transition. Keep the simulation two dimensional and spend the visual budget on a stable flow field, a crisp wet boundary, and refraction of the rendered scene.

## Practical rendering plan

1. **Simulate motion on the GPU.** Use WebGL2 fragment passes with ping-pong framebuffers for velocity and dye. Start from Jos Stam's stable-fluids method: advect velocity, project it toward an incompressible field, then advect dye. Vorticity confinement restores small swirls that coarse grids lose. A 256–384px simulation grid is a sensible starting range for a decorative loader.
2. **Build the spill silhouette from dye.** Threshold and smooth the dye field to get a continuous mask. Use its gradient as the surface normal. Render a thin bright Fresnel rim, a tighter specular highlight, and a softer inner body. Small droplets should merge into a connected sheet at the advancing front.
3. **Refract the scene beneath it.** Render the loader backdrop to a texture, then sample it with UVs offset by the surface normal and thickness. Add restrained RGB separation, roughness blur (few mip levels or a small multi-tap blur), and a faint reflected environment gradient. This gives a glass appearance while keeping the liquid silhouette readable.
4. **Drive the spill deliberately.** Feed pointer/loader progress as force and dye impulses, then let flow carry the shape. Keep a deterministic seeded field and time-based animation so the intro has a clean start and settled end instead of a hard loop reset.
5. **Use a graceful fallback.** Detect WebGL2 and required renderable float/half-float formats. If unavailable, use a lightweight Canvas/CSS ripple mask and preserve timing and colors. Respect reduced motion with a static glass form or short fade.

## Implementation choices for this codebase

- The app already has `ogl`, `three`, and a WebGL canvas in `LiquidPreloader.tsx`; reuse one rendering path rather than adding another graphics dependency.
- Keep simulation resolution independent of device pixel ratio. Render the final pass at capped DPR (1.5–2) and lower the solver grid on narrow/low-power screens.
- Pause RAF when the loader is hidden, and cap delta time after tab suspension. Dispose framebuffers, textures, and listeners on unmount/context loss.
- First prototype: dye + velocity ping-pong, 10–16 pressure iterations, half-float targets where supported, one scene-refraction pass, one composite pass. Profile on a mid-range phone before increasing resolution or iterations.
- For a cheaper stylized version, use a 2D signed-distance mask with animated curl-noise displacement and screen-texture refraction. It costs less than fluid simulation but will not respond to injected flow like liquid.

## References

- Jos Stam, [Stable Fluids](https://graphics.stanford.edu/courses/cs448-01-spring/papers/stam.pdf): stable grid-based fluid method and its advection/projection approach.
- Jos Stam, [Real-Time Fluid Dynamics for Games](https://graphics.cs.cmu.edu/nsp/course/15-464/Fall09/papers/StamFluidforGames.pdf): practical real-time formulation.
- [GPU Gems 3, Real-Time Simulation and Rendering of 3D Fluids](https://www.cs.cmu.edu/~kmcrane/Projects/GPUFluid/paper.pdf): GPU pass-based simulation and rendering tradeoffs.
- [WebGL fluid simulation example](https://github.com/piellardj/navier-stokes-webgl): browser implementation notes, including compact texture formats.
