# Scientific Lab Research: Five Catalog Equations

**Status:** Research-stage contracts for Maxwell, Navier–Stokes, mass–energy and Schrödinger; reference implementation in progress for Newton. This document proposes bounded educational experiments, not exhaustive versions of the governing physics. Sources checked 2026-12-01.

## 1. Newton's Second Law — implemented first

**Question:** How do net force, inertia, damping and an elastic restoring force change the same trajectory?

**Model:** In an inertial Cartesian 2D frame, `dr/dt = v`, `m dv/dt = F₀ − b v − k r`. `m` kg, `r` m, `v` m/s, `F₀` N, `b` kg/s = N·s/m, `k` N/m. A linear point-mass model; the spring anchors at the origin. No ground or impacts; gravity can be represented by a constant applied force in the vertical direction.

**Domain and initial conditions:** Unbounded 2D plane, initial position/velocity in m and m/s. Not a PDE, hence no spatial boundary conditions. Presets: uniform acceleration (`F₀ ≠ 0, b=k=0`); damped free body (`b>0, F₀=k=0`); undamped harmonic oscillator (`k>0, F₀=b=0`).

**Computation:** Classical fourth-order Runge–Kutta, conservative fixed `Δt` relative to the fastest spring/drag timescale. Main viewport is actual `r(t)` with force/velocity vectors, synchronized velocity and mechanical energy histories. Labels distinguish applied force, drag force, spring force and net force, all in N.

**Verification:** Free inertial `r(t)=r₀+v₀t`; uniform force `r(t)=r₀+v₀t+F₀t²/(2m)`; pure drag `v(t)=v₀exp(-bt/m)`; undamped oscillator `ω=√(k/m)` and near-constant `K+U`; RK4 refinement ratio near 16 in smooth regime. Track total energy only as a conserved quantity when external force and drag both vanish. Method is non-symplectic, so long-run oscillator energy will drift.

**Levels:** Intuitive—force versus motion/presets; Applied—change mass, force, drag and stiffness; Advanced—inspect RK4 timestep, analytic limits and force/energy diagnostics.

**Exclusions:** Rigid-body rotations, variable mass, contact, friction with Coulomb threshold, relativistic speeds, non-inertial reference frames and autonomous collision detection.

**Primary references:** MIT [8.01SC Classical Mechanics, Newton's Laws and Applications](https://ocw.mit.edu/courses/8-01sc-classical-mechanics-fall-2016/pages/online-textbook/); MIT [differential equations of motion](https://ocw.mit.edu/courses/res-18-005-highlights-of-calculus-spring-2010/resources/differential-equations-of-motion/); MIT [classical fourth-order Runge–Kutta notes](https://ocw.mit.edu/courses/2-993j-introduction-to-numerical-analysis-for-engineering-13-002j-spring-2005/35f6d3f7c5fec6c8b26871ae86800702_lect_10.pdf).

## 2. Maxwell's Equations — research stage

**Question:** How do electromagnetic pulses propagate and reflect from a perfect conductor?

**Full law:** `∇·D=ρ_f`, `∇·B=0`, `∇×E=−∂B/∂t`, `∇×H=J_f+∂D/∂t`; homogeneous isotropic linear nondispersive media `D=εE`, `B=μH`. Inputs `ε` F/m, `μ` H/m, conductivity `σ` S/m, electric field V/m, magnetic field A/m.

**First bounded experiment:** One-dimensional transverse plane-wave propagation with staggered Yee-grid electric and magnetic fields on `x∈[0,L]` m. Gaussian launched pulse; PEC wall at one or both ends (`E_t=0`), with reflection tracked. A reflection-free outer boundary needs an explicitly implemented and verified PML; a visually damped edge is not a credible substitute.

**Computation:** Leapfrog Yee FDTD for 1D Maxwell fields. `Δt≤SΔx/c_medium` with safety factor `S<1`; for 2D/3D the corresponding Courant limit changes. Scopes show E, H, EM energy density `u=(ε|E|²+μ|H|²)/2` J/m³, boundary reflection, and flux `S⃗=E×H` W/m². Preserve correct staggered positions when combining fields. Relativistic/quantum effects omitted.

**Verification:** Pulse speed `1/√(με)`; PEC reflection phase reversal of tangential E; discrete energy-flux consistency; refinement convergence and Courant violation rejection. Do not claim general Maxwell simulation from 1D polarization.

**Primary source:** [Meep FDTD introduction](https://meep.readthedocs.io/en/latest/Introduction/) (Yee-grid staggering, Courant limits and field interpolation); use SI constants from [NIST CODATA](https://physics.nist.gov/cuu/Constants/).

## 3. Navier–Stokes — research stage

**Question:** How does Reynolds number change recirculation in a driven cavity?

**Model:** 2D incompressible Newtonian isothermal flow, constant `ρ` kg/m³ and `μ` Pa·s: `ρ(∂u/∂t+u·∇u)=−∇p+μ∇²u`, `∇·u=0`. Pressure Pa, velocity m/s, density kg/m³, viscosity Pa·s, `Re=ρUL/μ` dimensionless.

**Domain/boundaries:** Square cavity `x,y∈[0,L]` m. Impermeable walls; no slip on stationary sides/bottom; top wall `u=(U,0)` except at lid corners, where abrupt incompatible velocities create known singularity/convergence challenges. Start quiescent or use a smooth lid profile, explicitly identifying the choice. Avoid open/outflow conditions in first benchmark.

**Computation:** Pressure-projection or staggered-grid finite volume with discrete divergence-free enforcement and Poisson residual target. Convection and viscous time-step restrictions, pressure tolerance, boundary handling, and mass-residual reporting are essential. Streamlines, vorticity s⁻¹, speed magnitude and centerline profiles share one computed field.

**Verification:** `∥∇·u∥`, wall no-slip residual, grid refinement and centerline velocity comparisons to published lid-driven cavity benchmarks. Reynolds number is a controlled model parameter; a coarse laminar 2D solver must not claim validated turbulent predictions.

**Primary sources:** [FEniCSx Navier–Stokes demo](https://docs.fenicsproject.org/dolfinx/main/python/demos/demo_navier-stokes.html) for divergence-conforming numerical formulations; [FEniCSx Stokes driven-cavity demo](https://docs.fenicsproject.org/dolfinx/main/python/demos/demo_stokes.html); Ghia, Ghia & Shin, *J. Comput. Phys.* **48**, 387–411 (1982), DOI [10.1016/0021-9991(82)90058-4](https://doi.org/10.1016/0021-9991(82)90058-4).

## 4. Mass–Energy Equivalence — research stage

**Question:** Why is rest energy distinct from kinetic energy, and how much energy corresponds to a measurable mass defect?

**Model:** `E₀=mc²` at rest, `E²=(pc)²+(mc²)²`, `K=(γ−1)mc²` for a free particle at speed `v<c`, `γ=1/√(1−v²/c²)`. `m` kg is invariant/rest mass, `p` kg·m/s, `E` J. `c=299792458 m/s` exactly. For reactions, `ΔE=Δm c²` relates system rest-mass change to energy release/absorption in the chosen rest frame, with energy-momentum conservation, not spontaneous conversion of arbitrary mass into energy.

**Experiment:** Accurate analytical calculator, not a fictitious transient PDE: toggle rest energy, total relativistic energy/momentum versus `β=v/c`, and mass-defect budget. Use stable `K=mc² β²γ²/(γ+1)` for small β to avoid cancellation. Plot `K`, `E₀`, total E, momentum, gamma; signed energy-change and contextual scale. Input SI and optional eV conversion with NIST CODATA values.

**Verification:** `v=0⇒K=0`; nonrelativistic `K≈mv²/2` as `β→0`; invariant `E²−p²c²=m²c⁴`; no superluminal `β≥1`; J↔eV conversion roundtrip. State that the relation holds for systems as well as single particles, with a precise invariant-mass definition.

**Primary sources:** [NIST CODATA constants](https://physics.nist.gov/cuu/Constants/); [NIST's mass–energy explanation](https://www.nist.gov/si-redefinition/kilogram/kilogram-mass-and-plancks-constant).

## 5. Schrödinger Equation — research stage

**Question:** How does a quantum wave packet spread, interfere and scatter from a potential barrier?

**Model:** One nonrelativistic spinless particle in 1D: `iℏ∂ψ/∂t = [−ℏ²/(2m)∂²/∂x²+V(x)]ψ`, `∫|ψ|²dx=1`, probability current `j=(ℏ/m)Im(ψ*∂ψ/∂x)` in s⁻¹ for normalized 1D probability density and current. `x` m, `t` s, `m` kg, `V` J, ψ units m⁻¹/². Use electron mass from NIST when choosing electron examples; never mix dimensionless axes and SI labels.

**Domain/boundaries:** Finite computational interval `x∈[−L,L]`; periodic FFT evolution would wrap outgoing waves, so either provide honest periodic boundaries with a time-horizon warning or implement and validate an absorbing layer. Presets free Gaussian packet, step barrier, double slit/interference in a *separate* 2D model only (not inferred from a 1D barrier).

**Computation:** Complex split-operator Fourier or Crank–Nicolson evolution with phase-resolved Re ψ, Im ψ, |ψ|², potential V and current. Split-step is unitary for Hermitian parts but time-dependent or discontinuous potentials require accuracy checks. Advanced depth exposes normalization error, grid/Δt, dispersion and reflections.

**Verification:** Free Gaussian spreading analytic solution; norm conservation in unitary domain; plane-wave dispersion under refinement; barrier reflection/transmission with flux balance; sampling convergence/Nyquist safeguards. A wavefunction plot in model coordinate space is **not** a particle trajectory.

**Primary sources:** [MIT Quantum Physics I lecture notes](https://www.ocw.mit.edu/courses/8-04-quantum-physics-i-spring-2016/pages/lecture-notes/) (wave packets, normalization, scattering); [MIT discrete eigenfunction propagation tutorial](https://ocw.mit.edu/courses/6-728-applied-quantum-and-statistical-physics-fall-2006/pages/study-materials/eigenfunction_exp/); [NIST CODATA constants](https://physics.nist.gov/cuu/Constants/).

## Readiness and work partition

| Slug | Model research | Working numerical/analytical laboratory | Next independent PR |
| --- | --- | --- | --- |
| `newtons-second-law` | This document | Reference lab in this branch | Force/constraint extensions with validation |
| `maxwells-equations` | This document | Not yet | 1D Yee FDTD PEC pulse lab |
| `navier-stokes` | This document | Not yet | Validated 2D driven-cavity solver |
| `mass-energy` | This document | Not yet | Relativistic energy-momentum calculator |
| `schrodinger-equation` | This document | Not yet | 1D Gaussian wave-packet lab |

Each future PR must revisit boundary conditions, validation targets, scientific scope and source dates before implementing them.
