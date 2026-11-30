# Heat Equation — Scientific Lesson and Source Notes

## Teaching contract

Equation Explorer's Heat Equation flagship follows the owner's approved **interactive scientific textbook** structure: experiment first, then nine linked chapters covering intuition, symbols, derivation, hand solving, geometry, conditions, variants, validity and references. Each academic level retains the core physical story; applied and advanced modes add engineering and mathematical context. Content is versioned in GitHub and should be peer-reviewed before being treated as a validated reference.

## Reproducible worked examples

1. **Steady plane wall**: k = 0.04 W/(m·K), A = 2 m², L = 0.10 m, surface Tₕ = 313 K and T꜀ = 293 K. Under 1D constant-k steady source-free conduction, Q̇ = kA(Tₕ−T꜀)/L = 16 W. The wall's transient response cannot be inferred from this steady calculation.
2. **Transient insulated bar**: L = 0.1 m, α = 1e−5 m²/s, initial T(x,0) = 300 K + 20 K cos(πx/L). Under 1D constant-α source-free conduction with ∂T/∂x = 0 at both ends, the exact single-mode solution is T(x,t) = 300 K + 20 K exp[−α(π/L)²t] cos(πx/L). At x = 0 and t = 100 s, T ≈ 307.45 K; the mean is 300 K. This is **not** the Gaussian 2D laboratory's analytical solution.

Both computations have automated tests in `src/lib/heat-examples.test.ts` and reusable pure functions in `src/lib/heat-examples.ts`.

## Scientific limitations

- Fourier's constitutive law presumes an applicable continuum diffusive regime; strong nanoscale quasi-ballistic effects can require non-Fourier descriptions.
- The simple PDE ∂T/∂t = α∇²T presumes stationary homogeneous isotropic constant-property conduction without internal sources. Energy conservation in general form is ρcₚ Tₜ = ∇·(k∇T) + q̇‴ for the stated approximations.
- Cylinder/sphere formulas are **radially symmetric**; they are not the 2D plate simulator's geometry.
- Insulation means zero normal conductive flux. Convection and radiation at real boundaries require corresponding flux balances.
- A stable explicit numerical time step is necessary, but not sufficient, for accuracy; convergence and benchmarks remain needed.

## Authoritative sources

- Lienhard IV & Lienhard V, *A Heat Transfer Textbook* (MIT-hosted): https://bpb-us-e1.wpmucdn.com/sites.mit.edu/dist/6/1810/files/2020/08/AHTTv510.pdf
- MIT OCW, *Transport Processes*: https://ocw.mit.edu/courses/10-302-transport-processes-fall-2004/pages/readings/
- MIT OCW, energy balance / Fourier law lecture: https://ocw.mit.edu/courses/3-044-materials-processing-spring-2013/
- University of Toronto, separation of variables: https://www.math.utoronto.ca/ivrii/PDE-textbook/Chapter6/S6.1.html
- NASA, *Passive Thermal Control Engineering Guidebook*: https://ntrs.nasa.gov/api/citations/20230013900/downloads/NASA%20Thermal%20Control%20Engineering%20Guidebook%20v4.pdf?attachment=true
- Idaho National Laboratory, MOOSE heat-conduction verification example: https://mooseframework.inl.gov/releases/moose/2022-06-13/getting_started/examples_and_tutorials/tutorial03_verification/presentation/index.html
- *Quasi-ballistic thermal transport from nanoscale interfaces observed using ultrafast coherent soft X-ray beams*, *Nature Materials*: https://www.nature.com/articles/nmat2568

## Next scientific review

Have a qualified contributor verify formula conventions, SI examples, and boundary-condition sign orientation. Future additions should address multilayer walls, contact resistance, transient convective slabs, radial generation, phase change, numerical convergence exercises, and source-specific literature discussions.
