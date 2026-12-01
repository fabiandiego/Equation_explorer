# Equation Explorer

**Understand the equation. Explore the science. Experiment with the world it describes.**

Equation Explorer is an open, evolving project to build a beautiful **scientific encyclopedia and interactive laboratory** around the equations that shape mathematics, physics, engineering, and the natural sciences.

An equation is more than a formula to memorize. We want each one to become an explorable experience: understand its meaning, see it in motion, change its parameters, examine its assumptions, and follow the science back to the literature.

> **Project status:** The Heat Equation scientific workstation and detailed textbook are implemented. The next development PR adds a tested Newton's Second Law laboratory and a repeatable scientific-lab workflow for the remaining catalog equations. Other solvers and cinematic Manim media remain planned.

**[Explore the live website](https://fabiandiego.github.io/Equation_explorer/)** · **[Open the Heat Equation laboratory](https://fabiandiego.github.io/Equation_explorer/equations/heat-equation/)**

### Heat Equation workstation

The full-screen workstation lives at [`/equations/heat-equation/lab/`](https://fabiandiego.github.io/Equation_explorer/equations/heat-equation/lab/). It provides a no-page-scroll desktop layout, a 2D plate, a long solid cylinder, and a solid sphere. The cylinder and sphere run independent **conservative, explicit finite-volume radial heat solvers**, with insulated or fixed-temperature outer boundaries, linked diagnostic scopes, numerical probes, and progressively disclosed controls. Color-mapped spatial cutaways represent a **1D radial solution**, not general 3D finite-element analysis.

See the [approved laboratory design specification](docs/superpowers/specs/2026-12-01-fullscreen-multigeometry-heat-lab-design.md) and [implementation plan](docs/superpowers/plans/2026-12-01-fullscreen-multigeometry-heat-lab.md).

### Expanding the scientific laboratories (development PR)

**Newton's Second Law** is the next functioning laboratory, at `/equations/newtons-second-law/lab/` after this PR merges. It simulates a two-dimensional point mass under applied force, linear drag and an origin-anchored spring using tested RK4 integration. The catalog links to the lab independently of the still-unwritten Newton encyclopedia article.

The other four catalog equations remain **research stage**, not playable simulations: Maxwell's equations, Navier–Stokes, mass–energy equivalence and Schrödinger's equation. Every future lab uses the [scientific-laboratory workflow](docs/labs/SCIENTIFIC_LAB_WORKFLOW.md) and the [research and validation contracts](docs/labs/RESEARCH_NOTES.md); these documents distinguish governing models, numerical approximations and proposed experiments.

## Run the prototype

Requires a recent supported Node.js version and npm.

```bash
npm install
npm run dev
```

Open `http://localhost:3000`. The library is at `/`; the first interactive experiment is at `/equations/heat-equation`.

```bash
npm test          # numerical and catalog tests
npm run typecheck # TypeScript
npm run build     # static production export to out/
```

## GitHub Pages deployment

The repository includes a GitHub Actions workflow in [`.github/workflows/pages.yml`](.github/workflows/pages.yml) that tests, builds, and publishes the static export when changes reach `main` (or when the workflow is dispatched manually).

The live Pages URL is **https://fabiandiego.github.io/Equation_explorer/**. The build adds `/Equation_explorer` as the application base path only when `GITHUB_PAGES=true`.

GitHub Pages is configured to publish from **GitHub Actions**. Subsequent pushes to `main` trigger the deployment workflow. View build and deployment status under the repository's [Actions tab](https://github.com/fabiandiego/Equation_explorer/actions/workflows/pages.yml).

To reproduce the Pages export locally:

```bash
GITHUB_PAGES=true npm run build
```

The prototype uses a **source-free homogeneous 2D plate, insulated edges, and an initial Gaussian hot region**. It computes temperature evolution with a conservative zero-flux stencil and explicit Euler integration; time steps are chosen within the method's stability limit. This numerical model is intentionally narrower than the eventual configurable laboratory.

The [Manim explanation scene source](animations/README.md) is separate from the live browser simulation. No Manim video is included in the prototype yet.

### Learn the Heat Equation, step by step

The Heat Equation experience is growing into an **interactive scientific textbook** alongside the computed plate laboratory. Its new chapter sequence covers physical intuition, mathematical notation and SI units, a first-principles derivation, hand calculations, plane/cylindrical/spherical geometry, initial and boundary conditions, important model variations, limitations, and scientific references. It includes two numerically tested worked examples and explanations that adapt to the selected academic level.

The research and review assumptions for this content live in [the scientific lesson notes](docs/HEAT_EQUATION_LESSON.md). The chapter sequence is deployed; new learning interactions are developed and reviewed through GitHub before publication.

**Interactive learning tools:** the evolving textbook adds a four-stage derivation walkthrough, an editable steady plane-wall heat-rate calculator, a time-controlled analytical insulated-bar profile, and a selectable wall/cylinder/sphere geometry comparison. These teaching instruments calculate from validated equations; they do not add new geometries to the live 2D PDE laboratory. See [the interactive lesson contract](docs/HEAT_EQUATION_INTERACTIVE_LESSON.md).

## Experience design priorities

The Heat Equation page is a **functional scientific prototype**, not the final teaching experience. A plate-first redesign with linked cross-sections and progressive controls is implemented in [the redesign pull request](https://github.com/fabiandiego/Equation_explorer/pull/2); the following list tracks work delivered there and what remains:

1. **An immediate visual experiment (in PR #2):** put the computed plate before the long-form explanation and make playback the obvious first action.
2. **Progressive laboratory depth (partial, in PR #2):** guided initial-condition presets at intuitive level; thermal diffusivity and peak temperature at applied level; stability-factor tuning and diagnostics at advanced level. Configurable boundary conditions, sources, and convergence remain future work.
3. **Coordinated scientific views (in PR #2):** connect a selectable horizontal sampling line on the plate to the temperature profile and a contextual observation.
4. **Purposeful mathematical motion:** add Manim-rendered cinematic derivations while retaining responsive browser-native interaction for experiments.
5. **Teaching-ready accessibility (partial, in PR #2):** labeled keyboard-accessible sampling slider, measured temperatures, responsive layouts, and SI units. Full assistive-technology testing and alternative field representations remain future work.

The unmerged changes above are not yet present on the live GitHub Pages site. The [redesign brief](docs/HEAT_EQUATION_REDESIGN.md) records the interaction contract and scientific boundaries. The hybrid identity remains a distinctive visual world for each equation within a predictable shared interface.

## What we're building

Each equation page is envisioned to combine two complementary experiences:

- **Explore the theory** — interpretations, symbols and SI units, physical intuition, derivations, assumptions, limitations, historical context, applications, and scientific papers.
- **Experiment in the lab** — interactive 2D/3D graphics, animated figures, parameter controls, plots, and numerical experiments where appropriate.

The explanations adapt to the learner's background:

| Level | Audience | What to expect |
| --- | --- | --- |
| **Intuitive** | Beginners and high-school learners | Visual intuition, accessible language, analogies, and animations |
| **Applied** | Undergraduate science and engineering | Derivations, worked examples, physical assumptions, and parameter exploration |
| **Advanced** | Graduate students and researchers | Rigorous formulations, numerical methods, boundary conditions, validity limits, and primary research |

The same scientific principles remain accurate at all three levels; only the depth and presentation change.

## A visual identity for every equation

The aesthetics should reflect the science. A fluid mechanics equation might reveal flowing streamlines; a quantum equation, wavefunctions; and a heat equation, evolving thermal fields.

**Confirmed visual direction: a hybrid of equation-native aesthetics and a consistent editorial interface (A + C).** Each equation may have its own color palette, scientific motifs, animation language, and immersive visualization, while site navigation, content hierarchy, typography conventions, academic-level switching, and laboratory controls remain recognizable. Specific layouts and visual assets are still to be designed.

### Animation approach

**Confirmed:** Equation Explorer will combine **Manim-rendered cinematic mathematical explanations** with **browser-native interactive laboratories**. Manim sequences explain concepts through animated transformations of equations, graphs, and geometric objects; interactive React/Canvas/WebGL views remain responsive to live learner input. The heat equation will be the first use of this hybrid approach.

## First explorations

The initial collection is **multidisciplinary**. **The Heat Equation** is the first implemented interactive experience; **Newton's Second Law** is the second laboratory in this proposed PR. Cinematic Manim explanations remain under development. Additional candidates under consideration include:

| Field | Equation | Possible interactive experiment |
| --- | --- | --- |
| Mechanics | Newton's second law | Forces, acceleration, and trajectories |
| Electromagnetism | Maxwell's equations | Electric and magnetic fields |
| Fluid dynamics | Navier–Stokes equations | Velocity fields, vorticity, and Reynolds number |
| Heat transfer | Heat equation | Transient diffusion and boundary conditions |
| Relativity | Mass–energy equivalence | The relationship between mass and energy |
| Quantum mechanics | Schrödinger equation | Wave packets and probability density |

These are **proposed candidates**, not a finalized release roadmap.

## Technology direction

The selected foundation is **Next.js + React + TypeScript**.

The working proposal is to version scientific articles in GitHub, use MDX for text with embedded interactive components, render mathematics with KaTeX, and use Three.js/React Three Fiber and scientific plotting libraries for visualizations.

For the first version, we prefer browser-side simulations where practical. More demanding computation may eventually justify Web Workers, WebAssembly, or a separate Python service. A database, authentication system, and content management dashboard are **not currently required**.

The detailed technical design remains open.

## Documentation — start here

| Document | Who it's for | What it contains |
| --- | --- | --- |
| **[Project specification and AI handoff](docs/PROJECT_SPEC.md)** | Contributors, maintainers, and AI coding assistants | Confirmed decisions, proposed architecture, scientific standards, possible folder structure, unresolved questions, and a decision log |
| **[Heat Equation page brief](docs/HEAT_EQUATION_PAGE_BRIEF.md)** | Designers, researchers, and implementation agents | Proposed 2D plate experiment, progressive controls, page hierarchy, and open design choices |
| **[Heat Equation scientific lesson](docs/HEAT_EQUATION_LESSON.md)** | Educators, reviewers, and AI contributors | Nine-chapter pedagogy, reproducible hand calculations, physical assumptions, and primary references |
| **[Interactive Heat Equation pedagogy](docs/HEAT_EQUATION_INTERACTIVE_LESSON.md)** | Designers, educators, and implementation agents | Derivation stepper, interactive hand examples, geometry explorer, assumptions, and scope limits |
| **[Product context](PRODUCT.md)** | Designers, contributors, and AI design assistants | Durable product purpose, audiences, capabilities, constraints, and guiding principles |
| **[Implementation plan](docs/superpowers/plans/2026-11-30-heat-equation-vertical-slice.md)** | Developers and AI agents | Scope, numerical validation, initial page architecture, and remaining engineering work |
| **[Full-screen lab design](docs/superpowers/specs/2026-12-01-fullscreen-multigeometry-heat-lab-design.md)** | Designers, numerical researchers, and AI agents | Multi-geometry experimental UX, radial PDE assumptions, boundary conditions, validation constraints |
| **[Full-screen lab implementation plan](docs/superpowers/plans/2026-12-01-fullscreen-multigeometry-heat-lab.md)** | Developers and AI agents | Solver, plotting, integration, and verification work packages |
| **[Scientific lab workflow](docs/labs/SCIENTIFIC_LAB_WORKFLOW.md)** | Scientists, developers, and AI agents | Stage gates for experimental models, validation, visualization, progressive controls and releases |
| **[Research contracts for the five catalog equations](docs/labs/RESEARCH_NOTES.md)** | Scientific contributors and AI agents | Proposed models, SI variables, boundaries, numerical methods, tests, limitations and primary sources |
| **[Newton lab design](docs/superpowers/specs/2026-12-01-scientific-lab-foundation-design.md)** | Scientists, designers, implementation agents | First reference lab's governing ODE, 2D workspace and scope decisions |
| **[README.md](README.md)** | Everyone visiting the repository | Project purpose, goals, current state, and entry point to deeper documentation |

### For AI coding assistants

**Read [docs/PROJECT_SPEC.md](docs/PROJECT_SPEC.md) before planning or changing the project.** Then inspect the current repository, its instructions and relevant source files. The specification explicitly distinguishes confirmed owner decisions from recommendations and open questions. Do not treat example code structures, library candidates, or visual mockups as approved implementation instructions.

As the repository grows, follow links in the specification to any architecture decisions, design documents, implementation plans, scientific content conventions, testing guides, and contributing instructions that are added.

### Documentation synchronization policy

**Keep this README and the project specification aligned.**

- Update **README.md** whenever the public vision, scope, headline features, technology choice, project maturity, or contributor entry points change.
- Update **docs/PROJECT_SPEC.md** whenever decisions, constraints, architecture, scientific standards, or unresolved questions change.
- When a change affects both, update **both files in the same pull request**.
- Add links to new durable documentation from the specification; add prominent contributor-facing documents here when useful.
- Preserve the distinction between **implemented**, **confirmed/planned**, and **proposed** features. Do not advertise unbuilt features as available.

## Contributing

Equation Explorer is intended to be developed collaboratively through GitHub. Early contributions may include design ideas, scientifically rigorous equation explanations, citations, simulations, accessible visualization approaches, and engineering proposals.

Before proposing substantial changes, please read the [project specification](docs/PROJECT_SPEC.md) and open an issue or discussion to align on scope. Scientific accuracy, dimensional consistency, clear assumptions, computational reproducibility, and usable explanations across the three academic levels are foundational goals.

A formal contribution guide and project license remain to be decided.

---

**Equation Explorer** · From symbols to understanding.
## Laboratory-first Heat Equation update

The Heat Equation experience now starts with a scientific laboratory. Switch live temperature, isotherm, gradient-direction and perspective temperature-height views of the same insulated, source-free 2D numerical field; inspect synchronized temperature profiles, mean, peak, and gradient diagnostics. The textbook adds interactive Fourier-law and finite-difference-stencil explanations alongside its derivation, wall calculator, analytical transient bar and geometry explorer.

The perspective surface is **temperature plotted as height**, not an elastic plate deformation or a three-dimensional heat solver. See [the design specification](docs/superpowers/specs/2026-11-30-laboratory-first-heat-design.md) and [implementation plan](docs/superpowers/plans/2026-11-30-laboratory-first-heat.md).

The compact laboratory now includes calibrated spatial axes, a draggable cross-section probe with local temperature and gradient, a live peak-versus-mean temperature history chart, simulation playback-speed control, and surface-height temperature annotations. Every displayed temperature or trend derives from the same simulation state. Playback speed affects display pacing, not the material properties.
