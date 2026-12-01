# Full-screen Multi-geometry Heat Lab Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Deliver a precise, full-screen transient heat workstation with plate, cylinder, and sphere experiments.

**Architecture:** Keep the existing textbook/plate implementation intact. Add a conservative finite-volume radial kernel and a separate client workstation using the kernel for cylinder and sphere, with a compact plate workspace variant. Reuse shared color/plot conventions and introduce a dedicated static route.

**Tech Stack:** Next.js 16, React 19, TypeScript, SVG/CSS, Vitest; no new dependencies.

**Spec:** `docs/superpowers/specs/2026-12-01-fullscreen-multigeometry-heat-lab-design.md`

## Global Constraints

- SI units; true transient numerical stepping for all geometries.
- Radial symmetry for long solid cylinder and solid sphere; no 3D PDE claim.
- Insulated default; fixed-temperature boundary option for radial experiments.
- Desktop viewport without page-level scrolling; responsive narrow-screen panel tabs.
- Existing textbook and landing page remain available.

## Review Focus

- Nonpositive diffusivity/radius or invalid cell counts: reject clearly in the numerical API.
- Uniform data with insulated or matching fixed boundary: retain equilibrium.
- Time step above stability bound: reject instead of producing unphysical values.
- Fixed boundary: volume-weighted mean changes in physically correct direction.
- Geometry, boundary, and preset changes: clear time and history, never mix model traces.

---

### Task 1: Conservative radial kernel

**Files:** Create `src/lib/radial-heat.ts`, `src/lib/radial-heat.test.ts`.

**Interfaces:** `RadialConfig`, `radialStabilityLimit(config)`, `advanceRadial(field,config)`, `createRadialField(config,peakK,ambientK)`, `radialStats(field,config)`, `radialGradient(field,config)`.

- [ ] Write failing tests for uniform equilibrium, stability validation, weighted mean conservation for d=2 and d=3, boundary exchange, and grid convergence toward the radial quadratic manufactured derivative.
- [ ] Run `npm test -- src/lib/radial-heat.test.ts`, verify red.
- [ ] Implement conservative shell-volume and shared-face conductance flux updates with outer half-cell Dirichlet face.
- [ ] Run tests, verify green; commit kernel and tests.

### Task 2: Workstation UI and synchronized diagnostics

**Files:** Create `src/components/HeatWorkbench.tsx`, modify `src/app/globals.css`.

**Interfaces:** Three geometry modes, preset, boundary, level, time, play/pause/step/reset, radial profile and heat flow and history, SVG cutaway mapped directly from solver samples.

- [ ] Add independent geometry and boundary selections with a resettable initial condition and visible radial-model disclaimer.
- [ ] Implement responsive single-screen workstation panels and mobile scopes/parameter tabs.
- [ ] Implement plotting and probe controls tied to same `field` snapshot; verify interaction manually.
- [ ] Run `npm run typecheck`, resolve errors; commit UI.

### Task 3: Integration and release verification

**Files:** Create `src/app/equations/heat-equation/lab/page.tsx`, modify `src/components/HeatEquationPage.tsx` and project documentation.

- [ ] Add discoverable Lab/Learn links and full-screen route while retaining textbook content.
- [ ] Verify `npm test`, `npm run typecheck`, and `GITHUB_PAGES=true npm run build`.
- [ ] Review scientific labels, keyboard reachability, reduced motion, narrow-screen behavior and document finite-volume assumptions; commit integration.
