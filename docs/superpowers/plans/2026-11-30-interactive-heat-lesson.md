# Interactive Heat Equation textbook implementation

## Approved intent

Respond to the owner's request to review, redesign more interactively, merge, and deploy the Heat Equation lesson. Keep the plate-first world and nine scientific chapters; improve learning-through-action.

## Steps

1. Review live desktop page and component source for passive/dense regions.
2. Expand numerical tests for variable wall inputs, exact bar relaxation, and radial shell heat rates; verify new tests fail before implementing radial functions.
3. Add conservative, validated radial-shell calculation helpers, then run tests.
4. Add derivation, worked-example and geometry interactions with labeled controls and responsive CSS, keeping a full static formula reference in disclosures.
5. Update human README and technical specification, add pedagogical interaction contract.
6. Run TypeScript, all tests, static GitHub Pages build and Impeccable detector; create a PR from current main and merge if checks succeed. Verify the public URL and deployed interactions.

## Exclusions

The existing browser laboratory remains an insulated source-free Cartesian plate. The textbook's radial calculations are analytical demonstrations, not new PDE solvers; no claim of a general cylindrical/spherical transient numerical laboratory is made.
