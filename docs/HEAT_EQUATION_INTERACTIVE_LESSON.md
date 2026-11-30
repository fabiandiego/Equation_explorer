# Heat Equation — Interactive Pedagogy

## Intent

Make the nine-chapter scientific textbook teach through manipulation rather than passive reading. Preserve existing content, cited source material, three academic levels, the simulated insulated 2D plate, and scientific assumptions.

## New interactions

1. **Derivation stepper:** Four stages show conservation of energy, Fourier's law, their combination, and the assumptions that reduce the conservative form to constant-diffusivity conduction. Prior/next and direct step controls expose state; complete derivation remains available in a disclosure.
2. **Plane-wall calculator:** Changes to conductivity, area, wall thickness and temperature difference immediately recompute Q̇=kAΔT/L. Units are SI; all inputs remain positive. The 16 W reference example remains in the textbook.
3. **Insulated-bar time explorer:** A time slider shows the exact transient cosine mode's spatial profile, endpoint temperatures and decaying amplitude. This is intentionally separate from the 2D numerical plate, whose initial Gaussian field is different.
4. **Geometry explorer:** Select wall, long cylindrical shell, or spherical shell to compare coordinate-specific heat equations and steady heat rates. Each result uses its own displayed dimensions; the outputs are not a fair geometric performance comparison.

## Physics and numerical boundaries

- The radial heat rates presume constant isotropic conductivity, specified surface temperatures and 1D radial symmetry, no generation or contact resistance. The cylinder additionally presumes negligible axial effects.
- Default radial demonstration values: k=0.04 W/(m·K), rᵢ=0.05 m, rₒ=0.10 m, Tᵢ=313 K, Tₒ=293 K; cylinder length 1 m. The plane-wall example uses k=0.04 W/(m·K), A=2 m², L=0.10 m and ΔT=20 K.
- The insulated bar uses L=0.10 m, α=1e−5 m²/s, T̄=300 K, initial cosine amplitude=20 K, with time from 0–400 s.
- Scientific expressions remain in source-controlled KaTeX. Interactive computations are pure, validated TypeScript functions with tests.

## Accessibility and responsive behavior

- All controls are native buttons/range inputs with visible labels and focus states.
- Mathematical values and plot summary text accompany colors and motion.
- On smaller viewports, calculators stack controls above results; no formula should overflow the page horizontally.

## Further work

The laboratory-first iteration adds a temperature-height surface, computed isotherms, heat-flow direction arrows, synchronized mean/peak/gradient readings, and interactive Fourier-law and five-point-stencil diagrams. These are live browser-native renderings, not pre-rendered Manim sequences. The isotherm and arrows derive from the same source-free 2D plate field; the textbook's separate 1D examples keep their own assumptions.

Add active prediction-and-feedback questions, data export, explicit boundary-condition manipulators and numerical convergence experiments in later scoped releases. These are not currently represented as implemented.
