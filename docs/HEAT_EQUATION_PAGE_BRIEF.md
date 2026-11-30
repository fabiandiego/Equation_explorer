# Heat Equation Page — UX and Scientific Design Brief

> **Status: Design reference.** A limited first browser-side prototype now implements the insulated-plate model and selected controls on a feature branch. The complete cinematic sequence, advanced boundary-condition editing, and production visual direction remain subject to review.
> **Date:** 2026-11-30
> **Product context:** [PRODUCT.md](../PRODUCT.md)
> **Project specification:** [PROJECT_SPEC.md](PROJECT_SPEC.md)

## Revised presentation direction — confirmed animation architecture

**The earlier static thermal-plate hero was rejected as boring and insufficiently intuitive.** Do not build it as the opening interaction. The owner wants **Manim-style mathematical storytelling** and confirmed **actual Manim for cinematic explanations plus browser-native interactive labs**.

The opening should lead with a comprehensible mathematical phenomenon, not a decorative heatmap or conventional simulation dashboard:

1. An initially sharp temperature profile evolves and becomes smoother, with axes and temperature/time labels.
2. Highlight local curvature and the corresponding temporal change; transform the visual explanation into the heat equation, with term-by-term semantic emphasis.
3. Extend the idea to two spatial dimensions, showing how the Laplacian describes local curvature in both directions.
4. Transition into the learner-controlled 2D plate laboratory, retaining visual continuity while switching to a live browser-native simulation.

This is a **proposed story sequence**, not an approved shot list. Colors, pacing, composition, presets, and exact physics framing still require owner review. Any Manim-rendered sequence must remain scientifically faithful and accessible; the interactive lab must compute from its actual parameters rather than replay a fixed video.

## 1. Job, audience, and outcome

The first complete Equation Explorer experience will teach the transient heat equation through a **2D rectangular heated plate**. It should work as a teaching companion and an independent scientific exploration tool for three academic backgrounds.

A visitor should be able to answer: *What does the heat equation predict? Why do hot and cold regions evolve? How do diffusivity and boundary conditions change the outcome? Where do the numerical solution and its limitations enter?*

Success means a learner can explain the evolving temperature field, connect it to the governing PDE and modeling assumptions, reproduce a guided experiment, and—at advanced depth—inspect the numerical solution critically.

The page combines **Read** (scientific article) and **Operate/Experience** (interactive laboratory). The first view should demonstrate thermal diffusion rather than merely advertise it.

## 2. Confirmed decisions

- **Framework:** Next.js + React + TypeScript.
- **Visual system:** A + C hybrid; a distinct heat/thermal world inside a consistent editorial interface.
- **Flagship subject:** Heat equation.
- **Physical setup:** transient **2D heated plate**.
- **Academic adaptation:** Intuitive, Applied, Advanced.
- **Control model:** **progressive disclosure**—guided at beginner level and increasingly configurable at advanced levels.
- **Content governance:** GitHub-reviewed scientific content and citations.
- **Status:** design only; no frontend code or numerical solver has been implemented.

## 3. Scientific model and proposed default experiment

For a homogeneous, isotropic plate with constant thermal diffusivity, no through-thickness variation, and no internal source:

```math
\frac{\partial T}{\partial t}=\alpha\left(\frac{\partial^2 T}{\partial x^2}+\frac{\partial^2 T}{\partial y^2}\right),\qquad \alpha=\frac{k}{\rho c_p}.
```

Use (T) in K or °C for differences, (x,y) in m, (t) in s, and \(\alpha\) in m²/s. The PDE shown applies only under the stated assumptions. A continuously heated source requires an additional source term and must not be conflated with an initially hot region.

**Proposed first preset (not yet approved):**

- Rectangular plate domain with a warm Gaussian initial-temperature region against a cooler uniform background.
- Insulated boundaries on all four edges (homogeneous Neumann conditions).
- Constant, positive thermal diffusivity.
- Time evolution governed by a numerical approximation with a user-visible time scale.
- In this closed, source-free model, the spatial mean temperature remains constant up to numerical error; the field tends toward a uniform temperature.

The default should be analytically or numerically benchmarkable; do not promise a general closed-form solution for arbitrary data. Alternative presets (fixed-temperature boundaries, imposed heat flux, multiple hot regions, or a source term) are candidates and must carry distinct mathematical definitions.

## 4. Information hierarchy and layout

1. **Scientific hero:** crisp equation, one-sentence physical interpretation, and a live or readily started thermal visualization; the learning-level control remains prominent.
2. **Core intuition:** what diffusion does, parameter glossary with SI units, and a short explanation that follows the live phenomenon.
3. **Interactive laboratory:** large temperature field alongside compact controls and dynamic plots; on narrow screens, field first and controls below.
4. **Theory at selected depth:** derivation, assumptions, boundary/initial conditions, and worked cases appropriate to the chosen level.
5. **Numerical lens:** method, discretization, stability/convergence, and error analyses exposed at Advanced level.
6. **Further study:** related equations, original and modern papers, DOI/BibTeX references.

Preserve the selected academic level when the learner switches between article and lab sections. Level switching changes explanation and control complexity, not the physical meaning of a parameter.

## 5. Progressive controls

| Capability | Intuitive | Applied | Advanced |
| --- | --- | --- | --- |
| Start/pause/restart, scrub time | Yes | Yes | Yes |
| Preset initial temperature patterns | Guided choices | More presets | Configurable field within validated constraints |
| Thermal diffusivity | Accessible slider | Numeric input with units | Numeric input plus parameter studies |
| Visualization | 2D heatmap, simple legend | Heatmap, cross-section plot, optional 3D height surface | All views, probes, numerical diagnostics |
| Boundary conditions | Named preset, physically explained | Choose documented boundary presets | Specify supported conditions per edge |
| Numerical settings | Hidden but safe | Method description | Grid resolution, time step/stability, convergence diagnostics within validated limits |
| References and derivations | Conceptual links | Undergraduate derivation | Full derivation, method references, limitations |

A level change should retain the experiment when its configuration is valid in the destination level. Otherwise the UI should explain why a guided preset is selected rather than silently losing state.

## 6. Core laboratory interactions

- Play/pause/reset and a time scrubber with actual units.
- A color scale with temperature values, not unexplained color alone.
- Click or hover a point to inspect its temperature; keyboard-accessible equivalent.
- Select a horizontal or vertical cross-section and view \(T\) versus position.
- Toggle an optional 3D temperature-as-height surface; clearly label height as a **visual encoding**, not physical plate deformation.
- Show material and initial/boundary assumptions near the experiment.
- Offer an explanation of what changed when the learner adjusts a parameter.
- Advanced diagnostics: discrete energy/mean-temperature behavior, grid/time-step sensitivity, residual/error measures appropriate to the selected scheme.

Controls must not invite parameter combinations the solver cannot safely handle. If an explicit finite-difference scheme is chosen, enforce or explain its 2D diffusive stability limit for the actual grid; solver selection and validation remain implementation-plan decisions.

## 7. Visual and motion direction

The thermal page's final palette is **undecided**. The primary design direction is Manim-style mathematical transformations: axes, profiles, curvature, equations, and evolving fields should communicate the phenomenon. Any warm palette or isotherm imagery is optional supporting material, not the lead concept.

- The heatmap is the visual anchor; contour/isotherm motion can reinforce the physics.
- Scientific labels, scales, and equations maintain high contrast.
- Reduced-motion mode offers static frames and explicit step controls.
- No color-only distinction for critical states, and no misleading 3D perspective.
- Shared site navigation, headings, learning-level switcher, citation style, and lab-control grammar remain consistent with future equation pages.

## 8. States, performance, and responsive behavior

- Initial: simulation paused at a clearly described initial condition, with an obvious start action.
- Running, paused, completed/steady approximation, reset, and parameter-change states.
- Numerical invalidity: prevent or clearly explain unsupported settings; never display fabricated values.
- Loading/compute delay: retain scientific context and show calculation progress without blocking article reading.
- Small screens: prioritize 2D heatmap and essential controls; 3D optional and lazily loaded.
- Limited graphics or reduced motion: accessible 2D/static fallback.
- Use dedicated computation off the main interaction thread when workload warrants it; avoid updating React state for every grid cell at animation-frame rates.
- Exact grid size, frame rate, solver scheme, and performance budget are open pending a technical spike.

## 9. Scope boundaries

**In scope for the flagship design:** one thoroughly explained plate experiment, three levels, interactive visualization, cross-section plot, progressive controls, citations, and rigorous model/numerical explanations.

**Not automatically in scope:** 3D solid heat conduction, arbitrary geometry meshing, conjugate heat transfer, anisotropic/nonlinear material properties, remote HPC, user accounts, course grading, saved experiments, or an authoring CMS.

## 10. Open choices before implementation planning

1. Approve the proposed baseline experiment: Gaussian hot region with four insulated edges, source-free.
2. Decide which alternative boundary presets must ship in V1.
3. Approve the Manim-inspired explanatory story sequence, visual composition, and transition into the live laboratory after reviewing a mockup.
4. Determine whether optional 3D temperature-surface view belongs in the first milestone or the next.
5. Choose solver and validation cases, numerical tolerances, mobile performance targets, and scientific references.
6. Select the build workflow preference: comp-first (visual north star before code) or code-first.

## 11. Acceptance criteria for a later implementation

- Three learning levels explain the *same* correct governing model at suitable depth.
- The default experiment uses a documented, dimensionally consistent PDE, initial condition, and four edge boundary conditions.
- Simulated temperature evolution is non-fabricated and validated against known properties or benchmarks.
- Temperature map, time, and cross-section plot remain numerically synchronized.
- Core controls work with keyboard input; informative non-color alternatives and reduced-motion behavior exist.
- The page is readable and operable on mobile and desktop.
- Scientific references are traceable.
- Shared UI remains recognizably Equation Explorer while the heat-specific graphical world is distinctive.
