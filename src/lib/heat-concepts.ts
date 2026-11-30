/** One-dimensional Fourier law, signed conductive heat flux in W/m². */
export function fourierFlux(conductivity: number, temperatureGradient: number): number {
  if (!(conductivity > 0) || !Number.isFinite(conductivity) || !Number.isFinite(temperatureGradient)) throw new RangeError("Conductivity must be positive and gradient finite");
  return temperatureGradient === 0 ? 0 : -conductivity * temperatureGradient;
}

/** Five-point explicit diffusion update with nondimensional weights rₓ and rᵧ. */
export function explicitCellUpdate(centerK: number, neighborsK: [number, number, number, number], rx: number, ry: number): number {
  if (![centerK, ...neighborsK, rx, ry].every(Number.isFinite) || rx < 0 || ry < 0 || 2 * (rx + ry) > 1) throw new RangeError("Invalid or unstable diffusion stencil");
  const [left, right, up, down] = neighborsK;
  return (1 - 2 * (rx + ry)) * centerK + rx * (left + right) + ry * (up + down);
}
