# Scientific Laboratory Workflow

**Scope:** Only interactive scientific laboratories. Encyclopedia articles, editorial approval, and bibliography management remain separate workflows.

**Rule:** A rendered field, trajectory, or plot must trace to an identified mathematical model and numerical/analytical method. A visually compelling animation alone is not evidence that the physics is simulated.

## Stage gates

| Stage | Required deliverable | Approval / acceptance gate |
| --- | --- | --- |
| 1. Research | Curated primary references, full governing equation, physical meaning, SI parameter table, experimental questions | Every symbol and source is unambiguous; established law vs approximation separated |
| 2. Model contract | Dimensions/geometry, initial and boundary conditions, constitutive assumptions, parameter ranges, validity limits | Well-posed initial/boundary value problem or exactly specified analytical calculation; no hidden physics |
| 3. Experiment brief | Two or three meaningful presets, user manipulation, probes, linked axes and diagnostics | Every control changes a model variable and every scope reports real solver state |
| 4. Numerical design | Discretization, integrator/solver, convergence order, stability/accuracy threshold, performance budget | Known benchmarks/limiting cases specified *before* implementation |
| 5. Implementation | Pure typed solver with automated tests; accessible browser-native lab with progressive depth | Solver tests pass; no false 2D/3D or analytic/transient claims |
| 6. Scientific QA | Unit checks, invariant/energy budget, convergence study, negative tests, boundary cases | Numeric residuals and tolerances documented; precision labels justified |
| 7. UX QA | Keyboard, mobile, reduced motion, legible SI scales, synchronized probes/plots | Usable on desktop and narrow screens, rendering never replaces numerical truth |
| 8. Release | README/PROJECT_SPEC update, benchmark summary, limitation callouts, review PR | Independent scientific + code review, CI green, deployment link verified after merge |

## Reproducible laboratory specification template

Each new lab must document the following headings in `docs/labs/RESEARCH_NOTES.md` or its own brief before coding:

1. **Scientific question and learning outcomes** for Intuitive / Applied / Advanced, with the same model for all depths.
2. **Model equation and dimensions**, coordinate system and reference frame, units and constants with source/version.
3. **Geometry, initial conditions, boundary conditions, source terms, constitutive laws**, conservation/invariance claims.
4. **Presets and controls:** exact input ranges, default values, reset behavior, what each changes physically.
5. **Computation:** analytical or numerical method, timestep/mesh, error/stability condition, performance constraints.
6. **Measurement:** visual fields, vector glyph definitions, probes, axes, units, history and conservation residuals.
7. **Verification:** at least one analytical/standard numerical benchmark; refinement/convergence check; invalid-input and regime-edge tests. Use tolerances tied to method, not aesthetics.
8. **Failure modes and honest exclusions:** regime changes, omitted physics, artifacts from discretization, known inaccurate settings.
9. **Bibliography:** primary published paper, standards institute or authoritative academic documentation with stable URL/DOI and access date.

## Numerical correctness conventions

- Use SI internally. Display alternate scales only with an explicit conversion and unit on every axis. For quantum contexts, a nondimensional formulation is allowed only if its conversion back to SI is stated and tested.
- Separate *physical time* from display speed; change in playback rate must not alter a material property.
- All presets and parameter changes affecting dynamics reset the simulation state, physical time and synchronized diagnostic histories, or explicitly support restart from current state.
- Report monitored invariants only under the assumptions that make them invariants (e.g. isolated Hamiltonian energy, no-work/no-drag conditions).
- State solver order and grid dependence. An explicit stability threshold prevents divergence; it is **not** by itself a guarantee of accuracy.
- Prefer bounded browser-side computation and data histories; move to Web Workers when frame steps block user input. Do not mask solver instability by clipping plotted values.
- Make visual geometry honest: a slice, projection, or extruded lower-dimensional field must be labeled as such. Avoid full-3D claims without a full-3D solver.
- Choose physically meaningful uncertainty/precision; use SI dimensional-analysis tests for the force/energy/flux budgets.

## Release evidence checklist

- [ ] Governing model, controls, boundary/initial conditions and exclusions visible near the experiment.
- [ ] Each numerical claim has a test and clearly reported tolerance.
- [ ] At least two independent checks: benchmark/invariant and refinement/regime check.
- [ ] Axis labels, values, units, coordinate direction, color map and vector scaling explain themselves.
- [ ] Play/pause/step/reset/presets agree on displayed physical time; plots share a snapshot.
- [ ] Academic depth preserves actual equations, validity limits and units.
- [ ] Keyboard and mobile interactions usable; reduced-motion respected.
- [ ] Sources linked and scientific notes reviewed; tests, typecheck, static export pass.
- [ ] README and `docs/PROJECT_SPEC.md` reflect **implemented** versus **research-stage** status.

## Publication policy

A lab may be `researched`, `in-development`, or `available`. `researched` does not expose a playable route; it means a scientifically reviewed design candidate, not an implemented simulator. The encyclopedia's `available` article flag is independent of the lab status. Merge and GitHub Pages deployment require the owner's instruction or normal protected workflow.
