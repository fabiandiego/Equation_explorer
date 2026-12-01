# Scientific Lab Foundation — Design Specification

**Decision:** Owner delegated implementation approach on 2026-12-01; selected a research/validation foundation for the five catalog entries and one functioning Newton lab. No encyclopedia content redesign.

## Purpose

Make Equation Explorer laboratories reproducible scientific instruments, not visually plausible but unverified animations. Create a repeatable, GitHub-curated lab workflow for each catalog entry and instantiate it with a Newton's Second Law experiment.

## Scope and outcomes

1. Establish `docs/labs/SCIENTIFIC_LAB_WORKFLOW.md`: research, model, solver/analytical benchmark, experiment/scopes, three depths, verification, release gate, reference conventions, and review checklist. It applies only to scientific laboratories.
2. Research the five remaining catalog equations in `docs/labs/RESEARCH_NOTES.md`. Each gets a flagship question, explicit model and assumptions, SI-unit parameters, geometric/domain and initial/boundary conditions, recommended computational method, numerical risks, validation tests, interaction/plot ideas, limitations, and primary sources. Four remain research-stage, not playable.
3. Implement an operational 2D Newton lab at `/equations/newtons-second-law/lab/` using browser-native RK4 integration of a point mass under constant applied force, optional linear drag, and linear spring to the origin. No collisions or constraint reactions. Provide presets for uniform acceleration, damped motion, and harmonic oscillation; compare trajectories, force vectors, and synchronized velocity/energy plots.
4. Add a typed laboratory registry, distinct from article availability. The catalog advertises Newton as a playable lab without pretending its encyclopedia chapter is complete. Keep Heat Equation and existing design untouched.
5. Add SI labels, parameter validity checks, explicit model assumptions and stability/accuracy guidance, keyboard controls, reset semantics, reduced-motion support, three progressive academic levels, and tests for Newton analytical limits and laboratory catalog integrity.

## Newton model

For `m > 0`, `b ≥ 0`, `k ≥ 0`, with position `r` and velocity `v` in 2D:

\[m\dot{\mathbf v}=\mathbf F_0 - b\mathbf v - k\mathbf r,\qquad \dot{\mathbf r}=\mathbf v.\]

All terms are expressed in newtons: constant applied force `F₀` (N), viscous drag `b` (kg/s), and spring stiffness `k` (N/m). Homogeneous inertial Cartesian frame; no gravity unless represented as an explicit constant force; no ground. Numerical solution uses fixed-step classical RK4 in SI units, `Δt` (s) selected small relative to `sqrt(m/k)` and `m/b` when present. Display `E = 1/2 m|v|² + 1/2 k|r|²` (J), clarify it is conserved only for `b=0`, `F₀=0` (or correct for external work).

Validation: unforced inertial trajectory; constant force analytic kinematics; positive drag kinetic-energy loss with no spring/external work; harmonic oscillator near-conservation and convergence under halved `Δt`; zero/invalid mass and invalid coefficients; deterministic reset on scenario/parameter changes. Use 1D analytic simplifications to verify the 2D kernel.

## UX contract

- Scientific workstation consistent with existing Heat Lab: dark compact controls, dominant trajectory viewport, calibrated scope panels, running time/status strip; not a new marketing page.
- Distinct green/cyan mechanics accent while preserving common panel geometry and control conventions.
- Three depth settings: Intuitive presets and motion questions; Applied editable mass/force/drag/spring; Advanced step accuracy, equations, force budget, and energy interpretation.
- Animated path of the computed state, position/velocity/force vectors, a scoped velocity-versus-time plot, and energy-versus-time plot; all derived from one history.
- Main lab has a return-to-library link; catalog card explicitly labels `Lab available` while article status remains separate.
- Desktop fills viewport; narrow screens scroll panels as necessary and never hide essential controls. Reduced motion stops ornamental transitions, not user-requested simulation steps.

## Boundaries

- No backend, account, editor, arbitrary symbolic equation execution, 3D mechanics engine, ground collision, rigid-body rotation, turbulence CFD, Maxwell FDTD, or quantum solver in this PR.
- Four inactive lab entries may expose research status but must not be navigable as playable experiences.
- Scientific sources are linked, not copied; numerical values use SI unless clearly identified as nondimensional.

## Approaches considered

1. **Selected:** cross-catalog research and validation contracts, reusable lab registry, one independently verified Newton workstation; later solvers arrive as separate PRs.
2. Five independent complete simulators immediately: significantly larger scientific review and numerical-testing burden; increased chance of falsely implying full coverage.
3. Five visually animated placeholders: quick but violates scientific accuracy and user preference for fully simulated physical experiments.
