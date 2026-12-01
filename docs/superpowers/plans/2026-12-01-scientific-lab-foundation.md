# Scientific Lab Foundation Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Publish a rigorous lab workflow for all remaining catalog equations and one validated Newton scientific workstation.

**Architecture:** Keep encyclopedia availability separate from playable-lab availability. Store each numerical model in a pure TypeScript module and expose it via a dedicated client-only route; retain server-rendered catalog cards.

**Tech Stack:** Next.js 16, React 19, TypeScript, SVG, Vitest; no new dependencies.

**Spec:** `docs/superpowers/specs/2026-12-01-scientific-lab-foundation-design.md`

## Global Constraints

- Research notes cover all five inactive catalog equations, with primary sources, limits, and benchmark strategy.
- SI units and explicit assumptions on every numerical lab.
- Scientifically correct RK4 point-mass simulation for Newton; no misleading collision or 3D claims.
- New Newton lab route and catalog CTA; existing Heat Equation experience stays unchanged.
- Test first; static GitHub Pages export must work.

## Review Focus

- Zero/negative/nonfinite `m`, `dt`, `b`, `k`: fail with usable messages.
- Constant-force analytical trajectory: both axes independently agree at t, not just approximate visual shape.
- Oscillator with large `dt`: warn or reject inaccurate integration instead of presenting it as precision.
- Changing a preset/parameter while running: pause, reset time and plots, consistent fields.
- Mobile narrow width: panels remain reachable; keyboard controls and reduced-motion behavior work.

---

### Task 1: Laboratory workflow and scientific research

**Files:** Create `docs/labs/SCIENTIFIC_LAB_WORKFLOW.md`, `docs/labs/RESEARCH_NOTES.md`; modify `README.md` and `docs/PROJECT_SPEC.md` to point to them.

- [ ] Document laboratory lifecycle, gate checklist, citation standards, reproducible benchmark table.
- [ ] Document five candidate models with parameters, domains/boundaries, numerical schemes and validation tests, sources, and honest status.
- [ ] Verify all five catalog slugs are covered and references resolve; commit docs.

### Task 2: Newton numerical kernel and lab registry

**Files:** Create `src/lib/newton.ts`, `src/lib/newton.test.ts`, `src/lib/scientific-labs.ts`, `src/lib/scientific-labs.test.ts`.

**Interfaces:** `NewtonConfig`, `NewtonState`, `newtonAcceleration(state,config)`, `advanceNewton(state,config)`, `newtonEnergy(state,config)`, `newtonRecommendedStep(config)`; `getScientificLab(slug)` returning `{slug,status,route}`.

- [ ] Write failing analytic, validation, damping, oscillator and registry tests; verify red with Vitest.
- [ ] Implement force budget and RK4 advance with finite-input and step accuracy guards.
- [ ] Implement lab registry with Newton and Heat available and four research-stage entries; verify green and commit.

### Task 3: Newton workstation, catalog integration and release

**Files:** Create `src/components/NewtonLab.tsx`, `src/app/equations/newtons-second-law/lab/page.tsx`; modify `src/app/page.tsx`, `src/app/globals.css`.

**Interfaces:** Newton interactive route; three presets; dynamic 2D vectors and plotted synchronized history; academic depth and compact desktop/mobile layout.

- [ ] Implement responsive workstation with simulation controls and status, one state/history source of truth.
- [ ] Add distinct lab-versus-article status to catalog card, link to Newton route.
- [ ] Validate `npm test`, `npm run typecheck`, `GITHUB_PAGES=true npm run build`; run Impeccable detector once; commit.
