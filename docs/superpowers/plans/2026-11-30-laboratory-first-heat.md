# Laboratory-first Heat Equation Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the article-first Heat Equation presentation with an immersive, scientifically synchronized laboratory and richer animated teaching sections.

**Architecture:** Keep the tested `src/lib/heat.ts` solver as the single source of plate state. The laboratory owns time, parameter, field and probe state; reusable SVG/Canvas visualizers read the same field without duplicating integration. Chapter demonstrations are explicitly separate analytical illustrations, each labeled by its assumptions.

**Tech Stack:** Next.js 16, React 19, TypeScript, Canvas 2D, SVG, KaTeX, Vitest, GitHub Pages.

**Spec:** `docs/superpowers/specs/2026-11-30-laboratory-first-heat-design.md`

## Global Constraints

- SI units, model assumptions and boundary conditions explicit on screen.
- Retain three learning levels and complete existing textbook content and references.
- Keep the insulated source-free 2D model; use temperature as height only for an illustrative surface.
- Browser-native simulation and interaction; Manim only for optional cinematics.
- Preserve unrelated worktree changes; use a dedicated clean branch/worktree after authorization.
- Read installed Next.js docs under `node_modules/next/dist/docs/` before editing framework components.

## Review Focus

1. Uniform temperature field: zero gradient/flux and flat height, without divide-by-zero or NaN.
2. Paused or reset simulation: all displayed measurements correspond to one physical time and field.
3. Boundary cells: one-sided/insulated gradient treatment should not invent normal boundary heat flux.
4. Reduced-motion/keyboard users: explicit numerical data and step controls remain usable.
5. Narrow viewport: essential controls, axis labels and legend remain visible without horizontal clipping.

---

### Task 1: Tested diagnostics for one field

**Files:** Create `src/lib/heat-diagnostics.ts`, `src/lib/heat-diagnostics.test.ts`.

**Interfaces:** Consume `HeatConfig`, `Float64Array` from `src/lib/heat.ts`. Produce `sampleTemperature(field,width,height,x,y): number`, `temperatureGradient(field,config,x,y): {x:number;y:number}`, `crossSection(field,width,height,row): number[]`, `fieldEnergyProxy(field): number` (mean of K, documented as a mean-temperature diagnostic rather than physical energy).

- [ ] Write tests: constant field yields exact zero gradient; x-linear field has positive interior ∂T/∂x and zero ∂T/∂y; a boundary yields zero outward normal flux; sections sample the intended row; invalid indices throw.
- [ ] Run `npm test -- src/lib/heat-diagnostics.test.ts`, confirm missing implementation fails.
- [ ] Implement diagnostics with SI units and cell-center/insulated-boundary conventions.
- [ ] Run focused tests and entire `npm test` suite, confirm all pass.
- [ ] Commit tested diagnostics.

### Task 2: Laboratory-first stage and synchronized views

**Files:** Modify `src/components/HeatEquationPage.tsx`, `src/components/HeatLab.tsx`, `src/app/globals.css`; create `src/components/HeatFieldViews.tsx`; test diagnostic selection logic in `src/lib/heat-diagnostics.test.ts`.

**Interfaces:** Stage consumes one current `field`, geometry, `time`, `row`, `peak`, `viewMode` (`temperature | contours | flux | surface`), and `camera` (`top | perspective`). Flux arrows use Task 1 gradients; profile and readouts use the same snapshot.

- [ ] Write failing view-data tests verifying sampled values, mode-label mapping, zero-gradient behavior and normalized 3D height bounds.
- [ ] Run focused tests; confirm expected failures.
- [ ] Implement a dominant dark scientific stage with map, contour, flux and perspective temperature-height modes; numeric probes and accessible description.
- [ ] Recompose page to open at lab, preserve depth switching, playback and sidebar, and retain textbook below as a linked learning layer.
- [ ] Run focused tests, complete suite and `npm run typecheck`.
- [ ] Commit the laboratory surface.

### Task 3: Physics-specific animated chapter diagrams

**Files:** Create `src/components/HeatConceptAnimations.tsx`, `src/lib/heat-concepts.ts`, `src/lib/heat-concepts.test.ts`; modify `src/components/HeatLesson.tsx`, `src/app/globals.css`.

**Interfaces:** Pure conceptual data functions produce Fourier-gradient arrows, conservative cell-balance labels, transient-profile samples and stencil weights. Interactive components receive existing `LearningLevel`; prose is preserved unchanged.

- [ ] Write failing tests for Fourier flux sign, finite-volume cell balance, cosine analytical decay and stable stencil coefficients.
- [ ] Run focused tests, verify expected failure.
- [ ] Implement paused/step-controlled educational animations for gradient → flux, control-volume budget, profile decay, geometry comparison and numerical cell update. Explain that separate wall/cylinder/sphere examples are not coupled to the plate field.
- [ ] Embed diagrams beside relevant chapters, with text equivalents and reduced-motion behavior.
- [ ] Run tests, typecheck, and build; commit.

### Task 4: Verification, handoff and documentation

**Files:** Modify `README.md`, `docs/PROJECT_SPEC.md`, `docs/HEAT_EQUATION_INTERACTIVE_LESSON.md`; optional surface brief.

**Interfaces:** Keep the existing user-facing route `/equations/heat-equation/` and GitHub Pages compatibility.

- [ ] Run fresh `npm test`, `npm run typecheck`, `GITHUB_PAGES=true npm run build` and any available Impeccable detector; record exact output.
- [ ] Inspect a desktop and mobile screenshot in one bounded review; fix observed defects in one batch and confirm once.
- [ ] Update public README and AI handoff documents together; record model limits and animation semantics.
- [ ] Review branch diff for unintended user changes, then open PR for review; merge/deploy only under the existing user authorization and after required checks.

## Self-review

The four tasks cover the lab-first composition, shared field/plots, chapter animation depth, and documentation. Potential mismatch between 2D solver state and perspective rendering is handled by an explicit label and testable height mapping. Both standalone analytical lesson widgets and the plate simulation keep their distinct physical assumptions.
