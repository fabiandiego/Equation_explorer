# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Confirmed by the project owner: **Next.js, React, and TypeScript**. The first release is intended to use GitHub-curated scientific content. MDX, KaTeX, React Three Fiber, Plotly, browser-side computation, and possible Python/FastAPI services are candidates, not all committed dependencies.

## Users

- Science learners with different academic backgrounds: beginners or high-school students, undergraduates, and graduate students or researchers.
- Educators using the library as supporting material for teaching science.
- The owner and collaborators who author and review scientific content through GitHub.

Which audience is the primary first-release user, and whether teachers need presentation-specific tools, remain open.

## Product Purpose

**Equation Explorer** helps people understand famous scientific equations through an integrated **scientific encyclopedia and interactive computational laboratory**. An equation page joins rigorous explanations and references with graphical intuition, adjustable parameters, plots, animations, and physical or numerical experiments where appropriate.

The first release is multidisciplinary. The **heat equation** is the confirmed flagship experience used to establish a reusable equation-page pattern. Its laboratory uses a **2D heated plate**, with **guided beginner controls and increasing configurability at higher levels**. See [the proposed page brief](docs/HEAT_EQUATION_PAGE_BRIEF.md).

## Positioning

The distinguishing mechanism is a single equation experience that connects **three adjustable academic explanation levels**, theory, scientific literature, and an interactive laboratory. Educational depth changes without changing the underlying physical validity of the equation.

## Operating Context

- Readers discover an equation in a library, select a depth appropriate to their background, study the mathematical and physical interpretation, and experiment with a linked visualization or simulation.
- Collaborators curate educational articles, references, and interactive modules through version-controlled GitHub changes and reviews.
- Scientific papers and DOI-linked references provide a route from teaching material to primary literature.

## Capabilities and Constraints

- Three levels: **Intuitive** (conceptual), **Applied** (undergraduate derivations and experiments), and **Advanced** (rigor, numerical methods, validity limits, literature).
- A visually coherent collection covering several disciplines, with distinctive equation-specific visual atmospheres.
- Reusable article structure, laboratory interaction patterns, and citation conventions.
- Interactive 2D and 3D scientific graphics, plots, charts, and animations.
- Scientific accuracy, SI units by default, explicit modeling assumptions and boundary conditions, and transparent distinctions between analytical results and approximations.
- The first-release content is curated by the owner and collaborators through GitHub. A CMS, community moderation, accounts, and a dedicated simulation server are not initial requirements.
- The plate geometry and progressive control model are confirmed. Specific initial/boundary conditions, numerical scheme, remaining release equations, hosting, and content schema are still open.

- **Animation architecture (confirmed):** use Python Manim for selected cinematic mathematical explanations and browser-native animation/rendering for interactive laboratory behavior. Video sequences are not substitutes for live parameter-driven simulations.

## Brand Commitments

- Name: **Equation Explorer**.
- Confirmed visual principle: **A + C hybrid** — each equation has a unique scientific visual world while the editorial interface and core controls remain consistent.
- The specific brand colors, fonts, page layouts, and animation language are not decided yet. These belong in a future design-system record, not this product context.

## Evidence on Hand

- [Human-facing README](README.md)
- [Detailed specification and AI handoff](docs/PROJECT_SPEC.md)
- Earlier conversational mockups were conceptual; there is no approved production UI, runnable site, scientific data set, or verified flagship simulation in the repository yet.

## Product Principles

1. **Scientific truth before spectacle.** Graphics should clarify real mathematics and physics, including their assumptions and limits.
2. **One equation, several depths.** Academic adaptation must preserve context and scientific consistency.
3. **Explore and explain together.** Theory and experiments should reinforce one another on the same page.
4. **Distinct science, familiar controls.** Visual identity changes by equation without sacrificing learnability.
5. **Curated and reproducible.** GitHub-reviewed content and testable numerical behavior provide a trustworthy basis for growth.

## Accessibility & Inclusion

Academic levels should accommodate different backgrounds without implying inferior learners. The proposed graphical experience must support readable mathematical text, keyboard-accessible controls, reduced motion, and meaningful alternatives when 3D graphics or intensive simulations are unavailable.
