# Full-screen, Multi-geometry Heat Laboratory — Design Specification

**Status:** Approved by the project owner on 2026-12-01; implementation underway.

## Purpose

Build an equation-specific **scientific workstation** within Equation Explorer, preserving the existing human-facing landing page and detailed textbook. The laboratory must fit the desktop viewport without page-level vertical scrolling, feel precise rather than toy-like, and provide immediately manipulable real transient heat-conduction experiments.

## Approved direction

- Visual balance: **60% ParaView/COMSOL scientific rigor, 25% SimScale interface clarity, 15% Falstad immediate experiment feedback**.
- Separate full-screen **Lab** and **Learn** environments; visible navigation between them.
- Three geometry modes: **2D rectangular plate**, **long solid cylinder with radial symmetry**, and **solid sphere with radial symmetry**.
- Both **insulated** and **fixed-temperature outer boundaries** selectable for radial geometries; **insulated default**.
- All geometries evolve through actual transient numerical simulation. 3D cylinder/sphere views render radially symmetric fields in spatial form; they do **not** imply general 3D numerical solutions.

## Interface contract

- Route: propose `/equations/heat-equation/lab/` with an obvious Lab entry from the existing Heat Equation page. Keep textbook page route and current prose intact.
- Desktop: app-height workspace (viewport minus persistent site chrome) with a thin instrument toolbar, left geometry/experiment rail, dominant render viewport, narrow property inspector, docked plots and compact status strip. No body scrolling while using Lab. Dock panels may scroll internally when their content exceeds available height.
- Narrow screens: one visible primary visualization; tabs switch between Scopes and Parameters. Native scrolling within focused panels is acceptable where a single-screen layout would make axes unreadable.
- Visual language: dark restrained technical surfaces, square-ish panels, fine separators, meaningful color maps, explicit SI dimensions and units, focus styling, no ornamental cards or decorative motion.
- Scopes: radial or Cartesian cross-section and time-history diagnostics, synchronized to the same numerical snapshot. Hover/keyboard probes report coordinate, `T` in K and gradient in K/m. Plot legends, calibrated ticks, and dynamic ranges remain legible.
- Main viewport: temperature map/3D cutaway, contours, gradient/flux direction, and camera manipulation. The radial cutaway/surface coloring must be derived from the radial profile, not a prerecorded animation.
- Playback: play/pause, one stable step, reset, speed multiplier, elapsed physical time, clear preset/boundary labels; playback speed must not silently alter material diffusivity.
- Depth: Intuitive / Applied / Advanced controls progressively reveal parameter and numerical diagnostics without changing the model's scientific truth.

## Numerical models

### Plate

Retain the existing cell-centred conservative 2D Cartesian explicit diffusion model with homogeneous insulated edges as the baseline. The existing discrete stability constraint and known tests remain authoritative.

### Cylinder and sphere

For a homogeneous isotropic material, constant `α = k/(ρcₚ) > 0`, no internal sources, negligible advection and radial symmetry, solve:

\[
\frac{\partial T}{\partial t} = \alpha\,r^{1-d}\frac{\partial}{\partial r}\left(r^{d-1}\frac{\partial T}{\partial r}\right),\qquad d=2\;\text{(long cylinder)},\quad d=3\;\text{(sphere)}.
\]

For `d=2`, neglect axial variation and end effects. Use a *solid* domain `0 ≤ r ≤ R`, not the hollow-shell steady formula already documented elsewhere. The center is handled by zero face area and symmetry, never by directly dividing by `r=0`.

Discretize radial shells with a conservative finite-volume formulation. For cell `i`, the volume weight is proportional to `r_{i+1/2}^d-r_{i-1/2}^d` and face conductance to `r_{i+1/2}^{d-1}/Δr`. Use a positivity-preserving explicit step with `Δt` below the local sum-of-outgoing-coefficients limit. The `k` parameter controls absolute conductive flux `q''=-k ∂T/∂r`; `α` controls transient diffusion, and if both are editable require the relation `α=k/(ρcₚ)` or state the separate assumptions.

At `r=0`: symmetry, zero radial flux. At `r=R`, selectable:

- **Insulated (default):** `∂T/∂r=0`; volume-weighted mean temperature is conserved up to floating-point tolerance.
- **Fixed temperature:** `T(R,t)=T_b` (K); implement the outer half-cell face flux with correct distance from cell centre to boundary. Interior mean temperature may change as energy exits/enters; do not claim conservation of the interior alone.

Suggested reproducible default: radius `R=0.1 m`, uniform background `293 K`, a bounded warm radial core approaching the background at the outer surface, and constant positive diffusivity `α=1×10⁻⁵ m²/s`. Presets reset simulation time and diagnostic history with explicit feedback. If initial data do not exactly satisfy the selected Dirichlet boundary, disclose the boundary jump or construct a compatible initial field.

## Experimental plots and explainers

- Show radial temperature `T(r,t)` and either `-∂T/∂r` (directional transport proxy) or absolute `q''` only with a specified `k`, using consistent units.
- Show centre, surface, and volume-weighted mean temperature over time; annotate that the mean is conserved only for insulated boundaries.
- Explain distinct geometry terms visually: increasing shell volume and area with radius, and how they alter the radial divergence operator.
- Surface rendering extrudes a 1D radial solution into a visual 3D cylinder/sphere; the result remains 1D radial physics. The plate's perspective temperature-height surface is a graph, not plate deformation.

## Validation and release boundary

- Numerical tests: constant equilibrium, nonnegative coefficients under stability constraint, insulated weighted-mean conservation, centre regularity, fixed-boundary energy exchange, grid refinement against a known analytical or manufactured benchmark, and independent plate regressions.
- UI tests: geometry/boundary switches produce the correct model/labels and reset history; plots and probes sample the same field/time; keyboard controls; mobile tab behavior; reduced-motion mode.
- Performance: browser-native computation first; use a worker if simulation step costs block input responsiveness. No backend/API or user accounts required for this release.
- Out of scope: arbitrary 3D conduction, anisotropy, thermal contact resistance, non-Fourier heat flow, phase change, 3D meshing, and CFD coupling.

## Approaches considered

1. **Selected: per-geometry conservative numerical kernels with a shared experiment interface.** Correct physics and coherent UX, moderate implementation effort.
2. One generic 3D PDE solver for all shapes: excessive scope, complexity and browser cost for radially symmetric demonstrations.
3. Geometry-specific analytical-only animations: inadequate because the owner explicitly chose fully simulated transient experiments.

## Open to implementation judgment

- Exact panel widths, keyboard shortcuts, renderer library and camera controls.
- Solver grid resolution and adaptive frame budgeting, subject to stability and numerical benchmarks.
- Whether fixed-boundary plate experiments join this milestone; the request confirms boundary selection for cylinder and sphere only.
