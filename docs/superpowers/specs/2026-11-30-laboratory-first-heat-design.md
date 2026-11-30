# Laboratory-first Heat Equation — Design

## Intent

Turn Equation Explorer's Heat Equation from a long article with isolated widgets into an immersive scientific instrument, inspired by the supplied Schrödinger explorer screenshot. A learner manipulates a single physical experiment and sees consistent motion in the field, mathematical terms, and diagnostic plots. Preserve the nine-chapter textbook and the three existing academic depths.

## Goals and exclusions

- First viewport: an operable laboratory, not a promotional hero. The existing introduction becomes a concise orientation.
- A dominant plate viewport and synchronized quantitative charts, transport interpretation, simulation controls, and parameter sidebar.
- Temperature heatmap, isotherm contours, heat-flux vectors, and optional perspective temperature-height surface. Height is visualization, **not** plate deformation or a 3D PDE.
- Three teaching depths: guided presets for Intuitive, parameter editing and worked examples for Applied, stability/energy diagnostics for Advanced.
- In-depth chapter-specific graphical explanations: Fourier gradient and flux, differential control-volume balance, transient profiles, geometry-dependent conduction, and solver stencil. Use browser-native interactions; Manim is reserved for authored cinematic sequences.
- Avoid arbitrary geometry meshing, new boundary-condition solvers, in-browser Manim, physical source terms not implemented by the PDE, and back-end computation in this milestone.

## Scientific contract

The live simulation remains the existing homogeneous isotropic source-free 2D heat equation, ∂T/∂t = α(∂²T/∂x² + ∂²T/∂y²), with Gaussian initial condition and insulated edges. The conservative explicit finite-volume-equivalent stencil and CFL-style diffusion stability bound stay authoritative. All live temperature maps, plots, probes, flux arrows, mean and range use **one** field array at **one** model time. Flux direction shown through −∇T; actual W/m² requires specified conductivity k, independent from diffusivity α unless ρcₚ is defined. Derived chapter demonstrations declare when their geometry, initial conditions, or analytic model differs from the plate.

## UX composition

1. Thin equation identity bar with depth switch, chapters button, and explicit model badge.
2. Large laboratory stage with mode switch (map / contours / flux / surface), view switch (top / perspective where appropriate), live coordinates and temperature probe.
3. Play/pause, single-step, reset, and simulation-time readout directly under stage.
4. Sidebar with scenario presets and progressive controls. Avoid changing a parameter silently resetting the experiment; explain reset when changing initial conditions.
5. Small synchronized diagnostics below stage: selected cross-section, spatial mean and maximum, and an interpretable heat-flow visualization.
6. Learning chapters beneath or beside laboratory, each with a focused interactive visual that illustrates its equations and assumptions; full prose, worked problems, variations, failures and references remain intact.

## Approach decision

- **Selected: laboratory-first, shared-state scientific dashboard + contextual textbook.** Strongest correspondence to the reference and easiest cross-link between manipulation and explanation.
- Separate laboratory and textbook modes: cleaner isolated reading but less immediate physics-to-equation feedback.
- Video-first Manim experience: cinematic but cannot react to parameters, so use only as supplementary directed sequences.

## Accessibility, performance, and verification

- Keyboard-operable controls and probes, explicit values/units, text alternative for each visualization, high-contrast mode, and reduced-motion state.
- Keep existing lightweight Canvas and SVG stack; avoid a mandatory WebGL dependency until the height surface needs it. An SVG/isometric projection may serve as an initial perspective view.
- No invented 3D material field; avoid colors as the sole indication of temperature.
- Verify conserved mean within scheme tolerance, flux direction for a known gradient, geometry calculations, and synchronized readouts after stepping/resetting.
- Test desktop and narrow viewport; report any 3D capability omitted from first slice.
