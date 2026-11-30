/** Model-space diagnostics for a cell-centred 2D insulated plate. */
function validate(field: Float64Array, width: number, height: number): void {
  if (!Number.isInteger(width) || !Number.isInteger(height) || width < 2 || height < 2 || field.length !== width * height) {
    throw new RangeError("Invalid plate dimensions or field length");
  }
}

/** Temperature gradient in K/m. Zero normal derivative at insulated edges. */
export function fieldGradient(field: Float64Array, width: number, height: number, x: number, y: number, dx: number, dy: number): { x: number; y: number } {
  validate(field, width, height);
  if (![x, y].every(Number.isInteger) || x < 0 || x >= width || y < 0 || y >= height || !(dx > 0) || !(dy > 0)) throw new RangeError("Invalid sample or grid spacing");
  const at = (px: number, py: number) => field[py * width + px];
  return {
    x: x === 0 || x === width - 1 ? 0 : (at(x + 1, y) - at(x - 1, y)) / (2 * dx),
    y: y === 0 || y === height - 1 ? 0 : (at(x, y + 1) - at(x, y - 1)) / (2 * dy),
  };
}

/** Sample the current field at one constant-y line, in kelvin. */
export function fieldCrossSection(field: Float64Array, width: number, height: number, row: number): number[] {
  validate(field, width, height);
  if (!Number.isInteger(row) || row < 0 || row >= height) throw new RangeError("Invalid cross-section row");
  return Array.from(field.slice(row * width, (row + 1) * width));
}

/** Arrows point opposite ∇T; magnitude is |∇T| in K/m (not absolute heat flux). */
export function fieldFluxArrows(field: Float64Array, width: number, height: number, dx: number, dy: number, stride: number): { px: number; py: number; x: number; y: number; magnitude: number }[] {
  validate(field, width, height);
  if (!Number.isInteger(stride) || stride < 1) throw new RangeError("Invalid arrow stride");
  const arrows = [];
  for (let py = 1; py < height - 1; py += stride) for (let px = 1; px < width - 1; px += stride) {
    const gradient = fieldGradient(field, width, height, px, py, dx, dy);
    arrows.push({ px, py, x: -gradient.x, y: -gradient.y, magnitude: Math.hypot(gradient.x, gradient.y) });
  }
  return arrows;
}

/** Height z ∈ [0,1] encodes temperature; this is NOT a 3D conduction field. */
export function surfaceMesh(field: Float64Array, width: number, height: number, lowK: number, highK: number, stride: number): { x: number; y: number; z: number; temperatureK: number }[] {
  validate(field, width, height);
  if (!Number.isInteger(stride) || stride < 1 || !(highK > lowK)) throw new RangeError("Invalid display scale");
  const points = [];
  for (let y = 0; y < height; y += stride) for (let x = 0; x < width; x += stride) {
    const temperatureK = field[y * width + x];
    points.push({ x: x / (width - 1), y: y / (height - 1), z: Math.max(0, Math.min(1, (temperatureK - lowK) / (highK - lowK))), temperatureK });
  }
  return points;
}

/** Linear interpolation at a fractional position along a cell-centred cross section. */
export function sampleProfile(values: readonly number[], fraction: number): number {
  if (values.length < 2 || !values.every(Number.isFinite) || !Number.isFinite(fraction) || fraction < 0 || fraction > 1) throw new RangeError("Invalid profile sample");
  const position = fraction * (values.length - 1);
  const left = Math.floor(position), right = Math.min(values.length - 1, left + 1);
  return values[left] + (values[right] - values[left]) * (position - left);
}

/** Central temperature gradient (K/m); zero normal gradient at insulated endpoints. */
export function profileSlope(values: readonly number[], spacingM: number): number[] {
  if (values.length < 3 || !values.every(Number.isFinite) || !(spacingM > 0) || !Number.isFinite(spacingM)) throw new RangeError("Invalid profile grid");
  return values.map((_, index) => index === 0 || index === values.length - 1 ? 0 : (values[index + 1] - values[index - 1]) / (2 * spacingM));
}

export interface HeatHistoryPoint { time: number; mean: number; max: number }

/** Append a diagnostic snapshot while keeping history bounded and monotonic. */
export function appendHistory(history: readonly HeatHistoryPoint[], next: HeatHistoryPoint, limit = 240): HeatHistoryPoint[] {
  if (![next.time,next.mean,next.max].every(Number.isFinite) || next.time < 0 || !Number.isInteger(limit) || limit < 1) throw new RangeError("Invalid diagnostic history");
  const last = history[history.length - 1];
  if (last && next.time < last.time) throw new RangeError("Diagnostic time cannot move backward");
  const base = last && last.time === next.time ? history.slice(0,-1) : [...history];
  return [...base,next].slice(-limit);
}
