# Equation Explorer — Project Vision and AI Handoff

> Status: **Heat Equation laboratory deployed; Newton scientific-lab foundation under development.**
> Last updated: 2026-12-01
> Repository: https://github.com/fabiandiego/Equation_explorer
> Purpose: A durable, implementation-oriented summary of decisions made with the project owner. Future AI agents should read this file before proposing architecture, features, or changes.

> **Implementation status:** The first Next.js/TypeScript experience is live through GitHub Pages. A plate-first redesign is proposed in PR #2 with synchronized cross-section selection and progressive controls. The source-free 2D insulated plate uses a Gaussian initial condition and explicit numerical integration. A Manim source scene exists, but no rendered video is shipped yet.

## Documentation map and maintenance contract

- **[README.md](../README.md)** is the human-facing repository cover: vision, goals, current maturity, high-level stack, contributor orientation, and links.
- **[Heat Equation page brief](HEAT_EQUATION_PAGE_BRIEF.md)** specifies the proposed first flagship's scientific experiment, content hierarchy, progressive controls, and open design choices; it is pending owner approval.
- **[Heat Equation redesign contract](HEAT_EQUATION_REDESIGN.md)** records the plate-first interaction sequence, available controls at each level, accessibility affordances, and current numerical boundaries.
- **[Heat Equation scientific lesson](HEAT_EQUATION_LESSON.md)** describes the approved interactive-textbook pedagogy, checked SI worked examples, scientific scope, and authoritative sources. It is the content review entry point for the lesson implementation.
- **[Interactive Heat Equation pedagogy](HEAT_EQUATION_INTERACTIVE_LESSON.md)** records the interactive derivation sequence, variable worked examples, geometry comparisons, and the scientific distinction between analytical teaching tools and the 2D plate solver.
- **[Scientific laboratory workflow](labs/SCIENTIFIC_LAB_WORKFLOW.md)** defines research, model, verification, UI, review and release stage gates for labs only; it does not replace the scientific encyclopedia editorial workflow.
- **[Five-equation lab research contracts](labs/RESEARCH_NOTES.md)** documents candidate physics, initial/boundary conditions, numerics, risks, scope and primary references for all currently inactive catalog equations.
- **[Newton scientific lab design](superpowers/specs/2026-12-01-scientific-lab-foundation-design.md)** fixes the first post-Heat reference lab's scientific and interactive scope.
- **[PRODUCT.md](../PRODUCT.md)** is the durable Impeccable product context: audience, purpose, operating setting, capabilities, constraints, and product principles. It does not decide detailed visual styling.
- **This document** is the detailed handoff for maintainers and AI agents: confirmed decisions, proposals, constraints, open questions, engineering standards, and decision history.
- Every AI agent should start at README.md, follow the link here, and then inspect the actual repository and any newer documentation linked from here.
- **Keep both files synchronized.** When a project change affects both public messaging and detailed requirements, edit README.md and this specification **in the same pull request**. Update only the affected file when the change is genuinely specific to its audience.
- As new durable documents appear (architecture decision records, implementation plans, design system, content schemas, testing/deployment guides), link them from this section and expose major entry points from README.md.
- Never claim a feature is implemented simply because it is described as envisioned, proposed, or approved.

## 1. Product vision — confirmed

**Equation Explorer** is a visually beautiful, multidisciplinary scientific encyclopedia integrated with an interactive computational laboratory. Its purpose is to support science education and let readers understand famous equations through rigorous explanations, graphical intuition, manipulation of parameters, and primary scientific literature.

The two modes belong together on each equation page:

1. **Explore the theory:** physical interpretation, mathematical form, symbols and units, assumptions, derivations, historical and scientific context, applications, limitations, and citations.
2. **Experiment in the lab:** interactive 2D/3D scenes, plots, charts, animations, and—when appropriate—numerical simulations and comparison with analytical solutions.

Users should be able to transition between conceptual understanding and experimentation without leaving the equation's context.

**Approved pedagogical direction (2026-11-30):** The Heat Equation flagship uses an interactive scientific textbook directly after the laboratory. Its chapters cover intuition, symbol and dimensional interpretation, first-law/Fourier derivation, analytical worked problems, geometry-specific forms, boundary conditions, physical variants, validity limits, and scientific literature. Preserve the same scientific principles at all learning levels while adjusting explanation and mathematical depth. This is an editorial architecture decision; proposed additional physical geometries are not automatically implemented in the 2D plate solver.

**Interactive teaching refinement:** The user requested more active learning after the first textbook deployment. The reviewed design adds a staged derivation, parameter-controlled plane-wall calculation, exact transient bar scrubber, and geometry-specific analytical heat-rate explorer. Interactive diagrams and computed results must disclose assumptions and SI units, remain keyboard operable, and must not imply that the existing 2D numerical plate runs those other geometries.

### Academic adaptation — confirmed

Each equation must support **three selectable explanation levels**:

| Level | Target background | Content emphasis |
| --- | --- | --- |
| 1 — Intuitive | Beginner / high school or limited domain background | Intuition, physical meaning, analogies, accessible animations, minimal prerequisites |
| 2 — Applied | Undergraduate science / engineering | Mathematical derivations, assumptions, worked examples, dimensional interpretation, interactive parameter studies |
| 3 — Advanced | Graduate students / researchers | Rigorous treatment, governing assumptions and boundary conditions, numerical methods, validity regimes, errors/limitations, research references |

These are adjustable **presentation levels, not different physical laws**. Scientific accuracy must remain consistent across all three. The interface should make switching levels easy while maintaining context.

## 2. Scope and initial content — confirmed direction, proposed examples

**Confirmed:** The first version will sample famous equations from multiple scientific disciplines rather than focusing on a single subject.

**Confirmed:** The **heat equation** is the first flagship experience, using a **2D heated plate** and **progressive laboratory controls** (guided at beginner level; increasingly configurable at higher levels). See [its design brief](HEAT_EQUATION_PAGE_BRIEF.md). Initial/boundary conditions, visual treatment, and numerical scheme remain open.

**Other proposed starter candidates, not yet approved as a fixed release commitment:**

| Discipline | Candidate equation | Example interactive module |
| --- | --- | --- |
| Classical mechanics | Newton's second law, F = ma | Forces, motion, trajectories, 3D vectors |
| Electromagnetism | Maxwell's equations | Electric/magnetic fields |
| Fluid mechanics | Navier–Stokes equations | Flow fields, vorticity, Reynolds-number studies |
| Heat transfer | Heat equation | Transient diffusion, boundary conditions |
| Relativity | Mass–energy equivalence, E = mc² | Mass/energy relationship |
| Quantum mechanics | Schrödinger equation | Wave packets, probability density |

A good initial milestone is a small set of excellent, scientifically verified equation experiences—not hundreds of shallow pages. The exact equations and their order remain open.

## 3. Content ownership and collaboration — confirmed

Initially, the owner and collaborators **curate content through GitHub**.

- Scientific text, metadata, citations, visualization specifications, and code are version-controlled.
- GitHub pull requests are the intended review mechanism.
- Do not assume an in-browser authoring CMS, crowdsourced submission portal, reader accounts, or a user database is required for V1.
- Any workflow for peer review, scientific fact checking, accessibility, or editorial standards should be designed explicitly before implementation.

## 4. Framework decision — confirmed

**Frontend/application framework: Next.js + React + TypeScript.**

This choice was made after comparing Next.js with React + Vite. Key reasons: a content-rich scientific library, built-in routes, static pre-rendering, MDX-friendly content composition, and room for future backend features.

**Architectural direction for V1 (recommended, not fully specified):**

- Statically generated public equation pages wherever feasible.
- React client components for interactive labs and other browser-only features.
- Lazy-load expensive scientific visualization modules.
- Begin with browser-side computations; add backend computation only when justified by workload.
- Avoid making pages entirely client-rendered just because their lab section is interactive.
- Keep simulation numerical state separate from high-frequency React UI re-rendering.

### Proposed technologies — recommendations, not yet locked

| Concern | Candidate | Notes |
| --- | --- | --- |
| Scientific articles | MDX | Git-reviewed text with embedded React components |
| Mathematics | KaTeX | Accessible, high-quality LaTeX-style rendering |
| Styling | Tailwind CSS | Responsive visual design |
| 3D scenes | Three.js + React Three Fiber | WebGL-based scientific visualization |
| 2D plots | Plotly.js (or D3 for specialized visuals) | Data plots and interactive charts |
| Browser computation | TypeScript, Web Workers, possibly WebAssembly | Avoid blocking the interface |
| Future computational API | Python + FastAPI | For heavy numerical solvers, if needed |
| Literature | BibTeX and DOI metadata | Link primary papers; define citation policy |
| Future persistence | PostgreSQL, if required | **Not** an initial requirement |

Do not add Python, FastAPI, PostgreSQL, authentication, or a CMS solely because they appear in this list. Their inclusion is a possible future extension, not a decision to build them.

## 5. Visual identity — direction confirmed, details open

**Confirmed requirement:** Equation Explorer's aesthetics change depending on the equation. The owner selected a **hybrid of A (equation-native themes) and C (consistent editorial shell)**.

- **Equation-native visual world:** each equation can have its own scientific palette, spatial motif, motion behavior, hero illustration, and interactive graphical environment. A heat equation should feel distinct from a quantum or fluid equation.
- **Consistent interaction and editorial system:** navigation, information hierarchy, scientific typography, academic-level selector, article structure, accessibility, and fundamental lab controls remain familiar so learners can move across disciplines without relearning the UI.
- **Design constraint:** thematic variation must not reduce mathematical readability, interaction predictability, contrast, keyboard accessibility, or reduced-motion support.

A third option—visual families grouped by discipline—was considered but not selected as the primary direction. The precise brand, typography, page layouts, palettes, animation rules, and equation-specific visual concepts remain open and require design review.

Temporary visual brainstorming mockups illustrated the options; they are not production implementations or final visual specifications.

### Animation system — confirmed

The owner selected a **hybrid Manim + browser-native approach**:

- **Python Manim:** create authored cinematic mathematical explanations, transformations of equations, evolving graphs, and guided concept sequences, generally rendered as media assets.
- **React/browser-native rendering:** implement live, parameter-driven laboratory interactions using SVG/Canvas/WebGL and appropriate numerical computation. Do not attempt to re-render Manim video for every parameter adjustment.
- Maintain coherent visual grammar between both experiences: typography, notation, color semantics, easing, time progression, and transitions. Preserve scientific consistency between explanatory clips and numerical lab states.
- This is a technology-role decision, not a commitment to any particular asset pipeline or renderer implementation. Those remain to be designed.

## 6. Equation-page information architecture — design proposal

A reusable equation-page template could contain:

1. Title, discipline, equation, and short statement of significance.
2. Three-level selector, always easy to find.
3. Symbol legend with units and explicit definitions.
4. Conceptual explanation at selected academic level.
5. Assumptions, domain of validity, and boundary/initial conditions when relevant.
6. Step-by-step derivation or mathematical discussion appropriate to the selected level.
7. Embedded interactive laboratory with controls and rendered results.
8. Scientific interpretation of simulation outcomes, plus limits and numerical error where applicable.
9. Worked examples and related equations.
10. Original and modern scientific references, including DOI links where available.

This is a proposed content model. Exact navigation, layout, content schema, and UX are still to be designed.

### Suggested repo organization — illustrative, not final

```text
src/
  app/                  # Next.js routes, layouts, public pages
  components/           # Shared UI and scientific widgets
  labs/                 # Equation-specific simulations and visualizations
  lib/                  # Content loading, citations, calculations
content/
  equations/
    navier-stokes/
      metadata.json
      intuitive.mdx
      applied.mdx
      advanced.mdx
      references.bib
public/
  assets/
docs/
  PROJECT_SPEC.md
```

The actual structure must be validated with the chosen Next.js version, MDX pipeline, static generation, and expected collaboration workflow. The structure above is a conceptual example.

## 7. Scientific and engineering standards

Future agents must:

- Prioritize established physics, mathematically sound derivations, dimensional consistency, and SI units by default.
- Clearly state assumptions, coordinate systems, initial/boundary conditions, and applicability limits.
- Distinguish exact analytical results, numerical approximations, empirical correlations, and hypotheses.
- For numerical labs, document numerical schemes, stability and convergence conditions, discretization error, and performance constraints as applicable.
- Avoid visually compelling but scientifically misleading plots or animations.
- Keep client-side computation responsive, e.g. via Workers, throttling, or GPU approaches when justified.
- Include citations that actually support the scientific statements; link to primary literature when possible.
- Support keyboard interaction, reduced motion, responsive layouts, readable formula typography, and text alternatives for visualizations.
- Make complex 3D graphics optional or gracefully degradable on limited devices.

These are engineering guardrails for proposals and implementation, not proof that any specific scientific module has been validated.

## 8. Explicit non-goals for the initial version

Unless the owner changes scope, do **not** assume V1 includes:

- Public user-contributed equations or community moderation
- Web-based educator authoring dashboard
- User accounts, profiles, grades, or saved progress
- A dedicated Python simulation server
- A large production database
- Every famous equation or full coverage of every discipline
- Automatic generation of scientific explanations without review

## 9. Important decisions still open

1. **Visual execution:** A + C hybrid is confirmed; detailed brand, design tokens, homepage/equation-page layouts, and equation-specific visual systems remain to be designed.
2. **First release content:** heat equation is the flagship; choose its physical experiment, numerical scope, and the order of subsequent equations.
3. **Navigation and search:** categories, tags, prerequisites, relationships between equations, discovery mechanics.
4. **Simulation scope:** which labs are purely visual vs numerical; expected fidelity, accuracy, and browser/mobile performance budgets.
5. **Content schema:** MDX organization, equation metadata, references/BibTeX tooling, review rules, source validation.
6. **Deployment:** hosting provider, domain, CI/CD, preview environments, static vs dynamic runtime needs.
7. **Brand system:** palette rules, typography, responsive layouts, animation behavior, accessibility and reduced motion.

Ask the owner before fixing consequential choices. Make small implementation decisions explicitly and document them.

## 10. Instructions to future AI agents

1. **Read [README.md](../README.md), then this document.** Treat sections labeled *confirmed* as decisions made by the owner; treat *proposed*, *recommended*, and *open* items as unapproved.
2. Inspect the actual repository and its current code before editing; this document may lag behind implementation.
3. Never invent user approval. Before changing architecture, scope, or major design direction, present trade-offs and request a decision.
4. Keep scientific correctness and educational quality as core product requirements, not post-launch polish.
5. Favor reusable equation templates and visualization interfaces over hard-coded bespoke pages.
6. Keep articles and simulation components independently testable, with unit tests for deterministic numerical routines and meaningful integration/visual tests.
7. Do not expose secrets, overwrite unrelated work, or commit large binaries without justification.
8. When implementing, document exact commands for installation, development, tests, builds, and deployment.
9. Update this specification as owner-approved decisions change, preserving a clear decision history.
10. **Current status:** An interactive static Next.js prototype is deployed. The new plate-first UX remains in PR #2 pending merge and visual review. Future work includes further equations, editable boundary conditions, sources, mesh studies, cinematic Manim media, and research citations.

## 11. Decision log

**Laboratory-first redesign, 2026-11-30:** The owner approved an immersive Heat Equation experience inspired by a scientific visualization dashboard. The current implementation adds temperature, isotherm, heat-gradient-direction and temperature-height display modes using a single computed 2D field, plus synchronized mean/peak/gradient diagnostics and chapter animations for Fourier's law and the numerical stencil. The underlying PDE remains a source-free constant-α 2D insulated plate, not a 3D conduction model. The surface view encodes temperature as height. Further per-chapter animation work, full 3D camera interaction, arbitrary boundary conditions and Manim video production remain future work. See [design spec](superpowers/specs/2026-11-30-laboratory-first-heat-design.md) and [plan](superpowers/plans/2026-11-30-laboratory-first-heat.md).

**Plot detail and density refinement:** The laboratory presents a calibrated horizontal temperature profile with an adjustable x probe and signed local gradient, a time-history plot of peak and mean temperature, compact numeric diagnostics, and an explicit playback-speed parameter. Historical data are bounded samples of the computed solution; resets clear that history. The heatmap uses displayed domain coordinates and the height surface labels thermal height as a visualization. The 2D numerical model and insulated boundaries are unchanged.

| Date | Decision | Status |
| --- | --- | --- |
| 2026-11-30 | Equation Explorer integrates scientific encyclopedia and interactive laboratory | Confirmed |
| 2026-11-30 | Three academic explanation levels | Confirmed |
| 2026-11-30 | Initially GitHub-curated by owner and collaborators | Confirmed |
| 2026-11-30 | Multidisciplinary first release | Confirmed |
| 2026-11-30 | Next.js + TypeScript | Confirmed |
| 2026-11-30 | Aesthetics vary by equation | Confirmed |
| 2026-11-30 | Visual approach: A + C hybrid (equation-native atmosphere + consistent interface) | Confirmed |
| 2026-11-30 | Heat equation selected as first flagship equation | Confirmed |
| 2026-12-01 | Lab workflow separate from article review; Newton 2D RK4 as the next reference laboratory, research contracts for remaining catalog | Owner delegated choice; implementation in PR |
| 2026-11-30 | Exact design style, first equations, deployment, and detailed backend | Open |
