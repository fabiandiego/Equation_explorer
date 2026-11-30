import { describe, expect, it } from "vitest";
import { advanceHeat, createInitialField, fieldStats, stabilityLimit } from "./heat";

describe("insulated 2D heat equation", () => {
  const config = { width: 13, height: 9, dx: 0.01, dy: 0.02, alpha: 1e-5, dt: 0.1 };

  it("preserves a uniform temperature", () => {
    const field = new Float64Array(config.width * config.height).fill(300);
    const result = advanceHeat(field, config);
    expect(Array.from(result).every((temperature) => temperature === 300)).toBe(true);
  });

  it("conserves the field sum under insulated boundaries on a non-square grid", () => {
    const field = createInitialField(config.width, config.height, 293, 353);
    const before = fieldStats(field).mean;
    let next = field;
    for (let step = 0; step < 200; step += 1) next = advanceHeat(next, config);
    expect(fieldStats(next).mean).toBeCloseTo(before, 9);
    expect(fieldStats(next).max).toBeLessThan(fieldStats(field).max);
  });

  it("computes the explicit stability limit using both grid spacings", () => {
    expect(stabilityLimit(config)).toBeCloseTo(1 / (2 * config.alpha * (1 / config.dx ** 2 + 1 / config.dy ** 2)));
  });

  it("rejects invalid time steps and physical parameters", () => {
    expect(() => advanceHeat(new Float64Array(117), { ...config, dt: 100 })).toThrow(/stability/i);
    expect(() => advanceHeat(new Float64Array(117), { ...config, alpha: -1 })).toThrow(/diffusivity/i);
    expect(() => advanceHeat(new Float64Array(2), config)).toThrow(/size/i);
  });
});
