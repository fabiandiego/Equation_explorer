# Heat Equation — Plate-First Experience

## Design intent

The flagship route is an experimental learning surface rather than an article with an embedded widget. Visitors first encounter a computed 2D temperature field, act on it, then follow the scientific explanation. Preserve Equation Explorer's deep-blue/copper editorial identity and its equation-specific visual world.

## Sequence

1. Concise invitation: *Watch heat find its way.*
2. Academic depth selector (Intuitive, Applied, Advanced), always in the same location.
3. Live 2D insulated plate with Play/Pause, Step and Reset, elapsed physical time, calibrated temperature scale, and user-selectable horizontal cross-section.
4. Linked centerline plot and contextual observation; both reflect the current computed field.
5. Governing equation, depth-sensitive explanation, assumptions and planned cinematic media.

## Progressive controls

| Depth | Experiment controls |
| --- | --- |
| Intuitive | Guided initial condition presets and playback; accessible sampling line |
| Applied | Adds thermal diffusivity and peak initial temperature |
| Advanced | Adds explicit Euler stability factor and solver readouts; insulated boundaries remain fixed |

## Scientific boundaries

- Homogeneous isotropic 1 m × 1 m plate; source-free, insulated edges.
- Constant thermal diffusivity; Gaussian initial temperature field in kelvin.
- Cell-centered conservative stencil, explicit Euler integration, stable step fraction ≤ 0.9.
- Changing initial-condition presets resets time. Changing diffusivity or stability factor changes subsequent evolution but does not reconstruct the current field.
- The advanced laboratory is **not** yet a general PDE solver: boundary-condition editing, source terms, mesh convergence studies and Manim cinematic explanations remain future work.

## Interaction and accessibility

- Canvas offers an editable sampling height through both pointer selection and a labeled native range input.
- Temperature scale and evolving numerical readouts complement color.
- The layout stacks visualization and controls on narrow screens; focus and reduced-motion styles follow the shared design system.
- Verification: numerical tests, TypeScript typecheck and static GitHub Pages export.
