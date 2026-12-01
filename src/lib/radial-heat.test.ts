import { describe, expect, it } from "vitest";
import { advanceRadial, createRadialField, radialGradient, radialStabilityLimit, radialStats, type RadialConfig } from "./radial-heat";

const config = (geometry: "cylinder" | "sphere", boundary: "insulated" | "fixed" = "insulated", cells = 60): RadialConfig => ({ geometry, boundary, cells, radius: 0.1, alpha: 1e-5, boundaryK: 293, dt: 0 });

describe("finite-volume radial heat diffusion", () => {
  for (const geometry of ["cylinder", "sphere"] as const) {
    it(`${geometry} preserves a uniform insulated field`, () => {
      const settings = config(geometry);
      settings.dt = radialStabilityLimit(settings) * 0.75;
      expect(Array.from(advanceRadial(new Float64Array(settings.cells).fill(320), settings))).toEqual(Array(settings.cells).fill(320));
    });

    it(`${geometry} conserves the shell-volume-weighted mean and damps peaks`, () => {
      const settings = config(geometry);
      settings.dt = radialStabilityLimit(settings) * 0.7;
      const initial = createRadialField(settings, 373, 293);
      let next = initial;
      for (let i = 0; i < 250; i++) next = advanceRadial(next, settings);
      expect(radialStats(next, settings).mean).toBeCloseTo(radialStats(initial, settings).mean, 9);
      expect(radialStats(next, settings).max).toBeLessThan(radialStats(initial, settings).max);
      expect(Math.min(...next)).toBeGreaterThanOrEqual(293);
      expect(radialGradient(next, settings)[0]).toBe(0);
    });

    it(`${geometry} exchanges heat through a fixed outer boundary`, () => {
      const settings = config(geometry, "fixed");
      settings.dt = radialStabilityLimit(settings) * 0.65;
      let values: Float64Array = new Float64Array(settings.cells).fill(350);
      const before = radialStats(values, settings).mean;
      for (let i = 0; i < 120; i++) values = advanceRadial(values, settings);
      expect(radialStats(values, settings).mean).toBeLessThan(before);
      expect(values[settings.cells - 1]).toBeLessThan(350);
      expect(Math.min(...values)).toBeGreaterThanOrEqual(293);
    });

    it(`${geometry} approaches the manufactured quadratic diffusion derivative under refinement`, () => {
      const errors = [20, 80].map(cells => {
        const settings = config(geometry, "insulated", cells);
        settings.dt = radialStabilityLimit(settings) * 0.3;
        const dr = settings.radius / cells;
        const initial = Float64Array.from({ length: cells }, (_, i) => (i + 0.5) ** 2 * dr ** 2);
        const next = advanceRadial(initial, settings);
        return Math.abs((next[0] - initial[0]) / settings.dt - 2 * (geometry === "cylinder" ? 2 : 3) * settings.alpha);
      });
      expect(errors[1]).toBeLessThan(errors[0] + 1e-12);
      expect(errors[1]).toBeLessThan(2e-6);
    });
  }

  it("rejects invalid configurations and an unstable step", () => {
    expect(() => radialStabilityLimit({ ...config("sphere"), radius: 0 })).toThrow();
    expect(() => radialStabilityLimit({ ...config("sphere"), alpha: -1 })).toThrow();
    expect(() => radialStabilityLimit({ ...config("sphere"), cells: 0 })).toThrow();
    const settings = config("sphere");
    settings.dt = radialStabilityLimit(settings) * 1.01;
    expect(() => advanceRadial(new Float64Array(settings.cells), settings)).toThrow();
  });
});
