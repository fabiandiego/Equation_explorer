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
