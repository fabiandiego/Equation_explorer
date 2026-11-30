# Heat Equation interactive textbook — implementation plan

## Context

Approved direction A: scientific textbook integrated below the live thermal laboratory. Preserve the existing visual system and current solver. The purpose is to give learners a credible path from physical intuition through formulation, derivation, hand solution, geometry, validity and research sources.

## Tasks

1. **Reproducible worked examples:** add a small pure module for steady-wall heat rate and insulated-bar single-mode decay, with tests written and observed failing first. Verify units and input constraints.
2. **Pedagogical experience:** implement a `HeatLesson` component with nine anchored learning sections, KaTeX derivation steps, hand calculations, Cartesian/cylindrical/spherical geometry, boundary-condition choices, variants, failure regimes, and learning questions. Adapt detail to intuitive/applied/advanced level without hiding required concepts.
3. **Reading layout:** keep plate above the text, introduce a sticky section navigator on wide screens and sequential cards on mobile, add explicit source links and meaningful equation styling.
4. **Integrate and document:** replace the original short explanation with `HeatLesson`, update README and project specification in parallel, add a content source/assumptions document.
5. **Verification and delivery:** run TypeScript, tests, GitHub Pages static build, Impeccable detector and visual pass when available; submit a reviewable GitHub PR. Preserve existing unrelated edits.

## Scope boundary

This is a content and pedagogical interface release, not a new general-purpose PDE solver. Examples in cylindrical/spherical geometry are analytic formulations, not selectable geometries in the existing 2D plate lab. No generated research claims; source primary materials from MIT, NASA and university PDE notes.
