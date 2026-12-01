/** Lab readiness is independent of the equation's encyclopedia/article readiness. */
export type LabStatus = "available" | "researched";

export interface ScientificLab {
  slug: string;
  status: LabStatus;
  route: string | null;
  model: string;
}

export const scientificLabs: readonly ScientificLab[] = [
  { slug: "heat-equation", status: "available", route: "/equations/heat-equation/lab", model: "2D Cartesian / 1D radial transient diffusion" },
  { slug: "newtons-second-law", status: "available", route: "/equations/newtons-second-law/lab", model: "2D point mass, applied force, linear drag and spring" },
  { slug: "maxwells-equations", status: "researched", route: null, model: "Proposed 1D Yee FDTD pulse" },
  { slug: "navier-stokes", status: "researched", route: null, model: "Proposed 2D incompressible driven cavity" },
  { slug: "mass-energy", status: "researched", route: null, model: "Proposed relativistic energy-momentum analysis" },
  { slug: "schrodinger-equation", status: "researched", route: null, model: "Proposed 1D complex wave-packet evolution" },
];

export function getScientificLab(slug: string): ScientificLab | undefined {
  return scientificLabs.find(lab => lab.slug === slug);
}
