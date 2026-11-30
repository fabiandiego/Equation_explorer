/** SI inputs: W/(m·K), m², m and kelvin. */
export interface WallExample {
  conductivity: number;
  area: number;
  thickness: number;
  hotK: number;
  coldK: number;
}

export function steadyWallHeatRate(input: WallExample): number {
  const { conductivity, area, thickness, hotK, coldK } = input;
  if (!Number.isFinite(conductivity) || conductivity <= 0) throw new RangeError("Conductivity must be positive and finite");
  if (![area, thickness].every((value) => Number.isFinite(value) && value > 0)) throw new RangeError("Area and thickness must be positive and finite");
  if (![hotK, coldK].every(Number.isFinite)) throw new RangeError("Temperatures must be finite");
  return conductivity * area * (hotK - coldK) / thickness;
}

/** SI inputs: length and x in m, diffusivity in m²/s, time in s, temperatures in K. */
export interface BarModeExample {
  length: number;
  diffusivity: number;
  initialMeanK: number;
  amplitudeK: number;
  x: number;
  time: number;
}

export function insulatedBarMode(input: BarModeExample): { decayFactor: number; temperatureK: number } {
  const { length, diffusivity, initialMeanK, amplitudeK, x, time } = input;
  if (!(length > 0) || !(diffusivity > 0) || !Number.isFinite(length) || !Number.isFinite(diffusivity)) throw new RangeError("Length and diffusivity must be finite and positive");
  if (![initialMeanK, amplitudeK, x, time].every(Number.isFinite)) throw new RangeError("All parameters must be finite");
  if (x < 0 || x > length) throw new RangeError("Position must be on the bar");
  if (time < 0) throw new RangeError("Time must be nonnegative");
  const decayFactor = Math.exp(-diffusivity * (Math.PI / length) ** 2 * time);
  return { decayFactor, temperatureK: initialMeanK + amplitudeK * decayFactor * Math.cos(Math.PI * x / length) };
}

/** SI radial-shell inputs: k [W/(m·K)], radii [m], surface temperatures [K]. */
export interface RadialShellExample {
  conductivity: number;
  innerRadius: number;
  outerRadius: number;
  innerK: number;
  outerK: number;
}

function validateShell(input: RadialShellExample): void {
  const { conductivity, innerRadius, outerRadius, innerK, outerK } = input;
  if (!Number.isFinite(conductivity) || conductivity <= 0) throw new RangeError("Conductivity must be positive and finite");
  if (![innerRadius, outerRadius].every((value) => Number.isFinite(value) && value > 0) || outerRadius <= innerRadius) {
    throw new RangeError("Outer radius must exceed positive inner radius");
  }
  if (![innerK, outerK].every(Number.isFinite)) throw new RangeError("Surface temperatures must be finite");
}

/** Steady radial conduction in a long hollow cylinder; length in meters, result in watts. */
export function cylindricalShellHeatRate(input: RadialShellExample & { length: number }): number {
  validateShell(input);
  if (!Number.isFinite(input.length) || input.length <= 0) throw new RangeError("Cylinder length must be positive and finite");
  return 2 * Math.PI * input.conductivity * input.length * (input.innerK - input.outerK) / Math.log(input.outerRadius / input.innerRadius);
}

/** Steady radial conduction in a spherical shell; result in watts. */
export function sphericalShellHeatRate(input: RadialShellExample): number {
  validateShell(input);
  return 4 * Math.PI * input.conductivity * (input.innerK - input.outerK) / (1 / input.innerRadius - 1 / input.outerRadius);
}
