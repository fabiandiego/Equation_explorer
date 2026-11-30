# Heat Equation Vertical Slice Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Ship a Next.js scientific-library landing page and a working, educational 2D Heat Equation laboratory as the first usable experience.

**Architecture:** Static Next.js App Router pages with TypeScript content metadata; a client-side 2D finite-difference solver and Canvas visualization, independent of React render frequency. Cinematic Manim media has a documented integration slot but is not fabricated or required for the live numerical lab.

**Tech Stack:** Next.js, React, TypeScript, CSS, KaTeX, Vitest; Canvas 2D for the thermal field.

**Spec:** `docs/HEAT_EQUATION_PAGE_BRIEF.md`, `PRODUCT.md`, and `docs/PROJECT_SPEC.md`. This is the first implementation slice, not a claim to complete the entire product vision.

## Global Constraints

- Preserve A+C: equation-specific scientific visualization with a consistent editorial UI.
- Heat Equation page uses a 2D plate and progressive Intuitive / Applied / Advanced controls.
- State the source-free, constant-diffusivity, zero-flux-boundary model used in this first prototype.
- Scientific math and units must be consistent. No fake citations, model outputs, or Manim video.
- Prioritize keyboard controls, responsive layout, reduced motion, and robust numerical settings.

## Review Focus

- A non-square grid must conserve total heat under insulated boundaries.
- The numerical update must preserve uniform fields and respect the diffusion stability limit.
- Invalid thermal diffusivity, time step, or grid dimensions must fail explicitly.
- Restart and academic-level changes must not silently change the physical scenario.
- Live canvas animation must stop when paused and must not overwhelm the main thread.

---

### Task 1: Numerical core

**Files:** `src/lib/heat.ts`, `src/lib/heat.test.ts`, `package.json`, `vitest.config.ts`, `tsconfig.json`.

**Interfaces:** `createInitialField(config)`, `advanceHeat(field, config)`, `stabilityLimit(config)`, and `fieldStats(field)`; field data is row-major Float64Array with explicit width/height.

- [ ] Write tests for a uniform field, conservation, stable non-square grid, and invalid input.
- [ ] Run tests and confirm expected failures.
- [ ] Implement finite-volume-equivalent zero-flux Laplacian and validated explicit step.
- [ ] Run tests to green and commit.

### Task 2: Educational shell and collection

**Files:** `src/app/layout.tsx`, `src/app/page.tsx`, `src/app/globals.css`, `src/lib/equations.ts`, `src/app/equations/[slug]/page.tsx`.

**Interfaces:** Shared header and accessible collection navigation; metadata-driven cards; heat equation is the one active page, others are labeled future explorations.

- [ ] Add routing/content tests for active and planned equation states.
- [ ] Run failing test.
- [ ] Build responsive shell with authored scientific typography and mathematical visualization previews.
- [ ] Verify test and Next.js build; commit.

### Task 3: Heat laboratory and explanation

**Files:** `src/components/HeatLab.tsx`, `src/components/HeatCanvas.tsx`, `src/app/equations/heat-equation/page.tsx`, styles.

**Interfaces:** Controls for start/pause/reset, time, diffusivity, academic level; animated 2D temperature field and profile; conservative default with insulated boundaries.

- [ ] Test state-transition helpers and parameter validation first.
- [ ] Run failures, implement model and interactive UI.
- [ ] Add accessible explanatory content and visible scientific assumptions.
- [ ] Run tests and production build; commit.

### Task 4: Documentation and final QA

**Files:** `README.md`, `PRODUCT.md`, `docs/PROJECT_SPEC.md`, `docs/HEAT_EQUATION_PAGE_BRIEF.md`, `DESIGN.md` as appropriate.

- [ ] Document running commands, implementation status, numerical assumptions, and future Manim pipeline.
- [ ] Run full tests, TypeScript check, build, and Impeccable detector.
- [ ] Inspect desktop and mobile if preview support is available.
- [ ] Commit and open a GitHub pull request for review.
