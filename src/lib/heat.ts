/** Explicit 2D diffusion model for a source-free plate with insulated edges. */
export interface HeatConfig {
  width: number;
  height: number;
  /** Cell width, m. */
  dx: number;
  /** Cell height, m. */
  dy: number;
  /** Thermal diffusivity, m²/s. */
  alpha: number;
  /** Numerical time step, s. */
  dt: number;
}

export function stabilityLimit(config: Pick<HeatConfig, "alpha" | "dx" | "dy">): number {
  if (!(config.alpha > 0) || !Number.isFinite(config.alpha)) throw new RangeError("Thermal diffusivity must be finite and positive");
  if (!(config.dx > 0) || !(config.dy > 0) || !Number.isFinite(config.dx) || !Number.isFinite(config.dy)) {
    throw new RangeError("Grid spacing must be finite and positive");
  }
  return 1 / (2 * config.alpha * (1 / config.dx ** 2 + 1 / config.dy ** 2));
}

/** Gaussian initial temperature in kelvin; no ongoing heat source. */
export function createInitialField(width: number, height: number, ambientK = 293, peakK = 373): Float64Array {
  return createGaussianField(width, height, { ambientK, peakK });
}

export interface GaussianFieldOptions {
  /** Background temperature, K. */
  ambientK?: number;
  /** Central maximum temperature, K. */
  peakK?: number;
  /** Hotspot coordinates as fractions of plate width and height, each in [0, 1]. */
  centerX?: number;
  centerY?: number;
  /** Gaussian standard deviation as a fraction of plate width, > 0. */
  sigma?: number;
}

/** Initial Gaussian hotspot in a homogeneous, insulated plate. */
export function createGaussianField(width: number, height: number, options: GaussianFieldOptions = {}): Float64Array {
  const { ambientK = 293, peakK = 373, centerX = 0.5, centerY = 0.5, sigma = 0.13 } = options;
  if (!Number.isInteger(width) || !Number.isInteger(height) || width < 3 || height < 3) {
    throw new RangeError("Grid dimensions must be integers of at least 3");
  }
  if (!Number.isFinite(ambientK) || !Number.isFinite(peakK) || peakK < ambientK) {
    throw new RangeError("Temperatures must be finite with peak at least ambient");
  }
  if (![centerX, centerY].every((value) => Number.isFinite(value) && value >= 0 && value <= 1)) {
    throw new RangeError("Hotspot center coordinates must lie within the plate");
  }
  if (!(sigma > 0) || !Number.isFinite(sigma)) throw new RangeError("Hotspot width must be positive and finite");
  const field = new Float64Array(width * height);
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const nx = (x + 0.5) / width - centerX;
      const ny = (y + 0.5) / height - centerY;
      field[y * width + x] = ambientK + (peakK - ambientK) * Math.exp(-(nx * nx + ny * ny) / (2 * sigma * sigma));
    }
  }
  return field;
}

/** One conservative finite-volume-equivalent explicit Euler step, with zero normal flux at all edges. */
export function advanceHeat(field: Float64Array, config: HeatConfig): Float64Array {
  const { width, height, dx, dy, alpha, dt } = config;
  if (!Number.isInteger(width) || !Number.isInteger(height) || width < 3 || height < 3) {
    throw new RangeError("Grid dimensions must be integers of at least 3");
  }
  if (field.length !== width * height) throw new RangeError("Field size does not match grid dimensions");
  const limit = stabilityLimit({ alpha, dx, dy });
  if (!(dt > 0) || !Number.isFinite(dt) || dt > limit * (1 + 1e-12)) {
    throw new RangeError(`Time step violates explicit diffusion stability limit (${limit.toPrecision(4)} s)`);
  }

  const rx = alpha * dt / (dx * dx);
  const ry = alpha * dt / (dy * dy);
  const next = new Float64Array(field.length);
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const i = y * width + x;
      const value = field[i];
      if (!Number.isFinite(value)) throw new RangeError("Field contains a non-finite temperature");
      const left = x > 0 ? field[i - 1] : value;
      const right = x < width - 1 ? field[i + 1] : value;
      const up = y > 0 ? field[i - width] : value;
      const down = y < height - 1 ? field[i + width] : value;
      next[i] = value + rx * (left - 2 * value + right) + ry * (up - 2 * value + down);
    }
  }
  return next;
}

export function fieldStats(field: Float64Array): { min: number; max: number; mean: number } {
  if (field.length === 0) throw new RangeError("Field must not be empty");
  let min = Infinity;
  let max = -Infinity;
  let sum = 0;
  for (const value of field) {
    if (!Number.isFinite(value)) throw new RangeError("Field contains a non-finite temperature");
    min = Math.min(min, value);
    max = Math.max(max, value);
    sum += value;
  }
  return { min, max, mean: sum / field.length };
}
