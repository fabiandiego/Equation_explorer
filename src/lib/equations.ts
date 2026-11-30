export interface EquationEntry {
  slug: string;
  name: string;
  discipline: string;
  expression: string;
  description: string;
  available: boolean;
  theme: string;
}

export const equations: readonly EquationEntry[] = [
  {
    slug: "heat-equation",
    name: "The Heat Equation",
    discipline: "Thermodynamics",
    expression: "∂T/∂t = α∇²T",
    description: "How temperature differences dissolve into equilibrium.",
    available: true,
    theme: "thermal",
  },
  {
    slug: "newtons-second-law",
    name: "Newton's Second Law",
    discipline: "Classical mechanics",
    expression: "F = ma",
    description: "The relationship between force, mass and motion.",
    available: false,
    theme: "mechanics",
  },
  {
    slug: "maxwells-equations",
    name: "Maxwell's Equations",
    discipline: "Electromagnetism",
    expression: "∇ · E = ρ/ε₀",
    description: "Fields, charges and electromagnetic waves.",
    available: false,
    theme: "maxwell",
  },
  {
    slug: "navier-stokes",
    name: "Navier–Stokes",
    discipline: "Fluid mechanics",
    expression: "ρDv/Dt = −∇p + μ∇²v",
    description: "The mechanics of moving fluids.",
    available: false,
    theme: "fluid",
  },
  {
    slug: "mass-energy",
    name: "Mass–Energy Equivalence",
    discipline: "Relativity",
    expression: "E = mc²",
    description: "The extraordinary equivalence of mass and energy.",
    available: false,
    theme: "relativity",
  },
  {
    slug: "schrodinger-equation",
    name: "Schrödinger Equation",
    discipline: "Quantum mechanics",
    expression: "iℏ∂ψ/∂t = Ĥψ",
    description: "How quantum states evolve in time.",
    available: false,
    theme: "quantum",
  },
];

export const getEquation = (slug: string): EquationEntry | undefined => equations.find((entry) => entry.slug === slug);
