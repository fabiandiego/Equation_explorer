# Mathematical animation sources

This folder is for **Manim Community** scenes that explain equations through authored mathematical transformations. These scenes are complementary to, and independent from, the interactive React laboratories.

The first scene, `heat_intro.py`, visualizes an **exact one-dimensional Gaussian diffusion solution on an unbounded domain**. It is a conceptual introduction, not a numerical rendering of the separate finite 2D insulated plate experiment.

After installing [Manim Community](https://docs.manim.community/en/stable/installation.html) in a suitable Python environment with its required system dependencies:

```bash
manim -pqh animations/heat_intro.py GaussianHeatStory
```

Generated videos are not committed by default. Before embedding one in the site, verify its mathematical behavior, legibility, subtitles/transcript, visual continuity with the lab, and reduced-motion alternative. The first frontend implementation includes a reserved explanation section but no unverified video asset.
