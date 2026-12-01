/** Conservative, explicit, cell-centred radial heat conduction in SI units. */
export interface RadialConfig {
  geometry: "cylinder" | "sphere";
  boundary: "insulated" | "fixed";
  cells: number;
  radius: number; // m
  alpha: number; // m²/s
  boundaryK: number; // K
  dt: number; // s
}

function dimension(config: RadialConfig): number {
  if (config.geometry !== "cylinder" && config.geometry !== "sphere") throw new Error("Unsupported radial geometry");
  if (config.boundary !== "insulated" && config.boundary !== "fixed") throw new Error("Unsupported thermal boundary");
  if (!Number.isInteger(config.cells) || config.cells < 2 || config.cells > 2048) throw new Error("Radial cell count must be an integer between 2 and 2048");
  if (!Number.isFinite(config.radius) || config.radius <= 0) throw new Error("Radius must be positive in metres");
  if (!Number.isFinite(config.alpha) || config.alpha <= 0) throw new Error("Thermal diffusivity must be positive in m²/s");
  if (!Number.isFinite(config.boundaryK)) throw new Error("Boundary temperature must be finite in K");
  return config.geometry === "cylinder" ? 2 : 3;
}

/** Time step at which all explicit update coefficients remain nonnegative (s). */
export function radialStabilityLimit(config: RadialConfig): number {
  const d = dimension(config);
  const dr = config.radius / config.cells;
  let maxRate = 0;
  for (let i = 0; i < config.cells; i++) {
    const inner = i * dr, outer = (i + 1) * dr;
    const shell = outer ** d - inner ** d;
    const innerConductance = i === 0 ? 0 : d * inner ** (d - 1) / dr;
    const outerConductance = i === config.cells - 1
      ? config.boundary === "fixed" ? 2 * d * outer ** (d - 1) / dr : 0
      : d * outer ** (d - 1) / dr;
    maxRate = Math.max(maxRate, config.alpha * (innerConductance + outerConductance) / shell);
  }
  return 1 / maxRate;
}

/** Initial Gaussian hot core, with a baseline background (all temperatures K). */
export function createRadialField(config: RadialConfig, peakK = 373, ambientK = 293, width = 0.26): Float64Array {
  dimension(config);
  if (!Number.isFinite(peakK) || !Number.isFinite(ambientK) || width <= 0) throw new Error("Invalid initial temperature field");
  const dr = config.radius / config.cells;
  return Float64Array.from({ length: config.cells }, (_, i) => {
    const r = (i + 0.5) * dr / config.radius;
    // Exactly ambient at the surface for a compatible fixed-temperature initial preset.
    const taper = Math.max(0, (Math.exp(-((r / width) ** 2)) - Math.exp(-((1 / width) ** 2))) / (1 - Math.exp(-((1 / width) ** 2))));
    return ambientK + (peakK - ambientK) * taper;
  });
}

/** Advance a radial temperature field by one conservative finite-volume Euler step. */
export function advanceRadial(field: Float64Array, config: RadialConfig): Float64Array {
  const d = dimension(config);
  if (field.length !== config.cells || field.some(v => !Number.isFinite(v))) throw new Error("Radial field has invalid dimensions or data");
  const limit = radialStabilityLimit(config);
  if (!Number.isFinite(config.dt) || config.dt <= 0 || config.dt > limit * (1 + 1e-12)) throw new Error("Radial time step violates positivity stability limit");
  const dr = config.radius / config.cells;
  const next = new Float64Array(config.cells);
  for (let i = 0; i < config.cells; i++) {
    const inner = i * dr, outer = (i + 1) * dr;
    const shell = outer ** d - inner ** d;
    const left = i === 0 ? 0 : d * inner ** (d - 1) * (field[i - 1] - field[i]) / dr;
    const right = i === config.cells - 1
      ? config.boundary === "fixed" ? 2 * d * outer ** (d - 1) * (config.boundaryK - field[i]) / dr : 0
      : d * outer ** (d - 1) * (field[i + 1] - field[i]) / dr;
    next[i] = field[i] + config.dt * config.alpha * (left + right) / shell;
  }
  return next;
}

/** Shell-volume-weighted summary; mean equals energy-weighted temperature for constant ρcₚ. */
export function radialStats(field: Float64Array, config: RadialConfig) {
  const d = dimension(config);
  if (field.length !== config.cells || !field.length) throw new Error("Invalid radial field length");
  let weighted = 0, total = 0, min = Infinity, max = -Infinity;
  for (let i = 0; i < field.length; i++) {
    const weight = ((i + 1) ** d - i ** d);
    weighted += field[i] * weight;
    total += weight;
    min = Math.min(min, field[i]); max = Math.max(max, field[i]);
  }
  return { mean: weighted / total, min, max, center: field[0], surface: config.boundary === "fixed" ? config.boundaryK : field[field.length - 1] };
}

/** ∂T/∂r at cell centres (K/m); symmetry gives zero at r=0. */
export function radialGradient(field: Float64Array, config: RadialConfig): Float64Array {
  dimension(config);
  if (field.length !== config.cells) throw new Error("Invalid radial field length");
  const dr = config.radius / config.cells;
  return Float64Array.from(field, (_, i) => {
    if (i === 0) return 0;
    if (i === field.length - 1) return config.boundary === "fixed" ? (config.boundaryK - field[i]) / (dr / 2) : 0;
    return (field[i + 1] - field[i - 1]) / (2 * dr);
  });
}
