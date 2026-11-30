import { describe, expect, it } from "vitest";
import { cylindricalShellHeatRate, insulatedBarMode, sphericalShellHeatRate, steadyWallHeatRate } from "./heat-examples";

describe("hand-solvable heat transfer examples", () => {
  it("calculates plane-wall conduction with SI units", () => {
    expect(steadyWallHeatRate({ conductivity: 0.04, area: 2, thickness: 0.1, hotK: 313, coldK: 293 })).toBeCloseTo(16, 12);
  });

  it("calculates the first insulated cosine mode with dimensional decay", () => {
    const answer = insulatedBarMode({ length: 0.1, diffusivity: 1e-5, initialMeanK: 300, amplitudeK: 20, x: 0, time: 100 });
    expect(answer.decayFactor).toBeCloseTo(Math.exp(-Math.PI * Math.PI / 10), 12);
    expect(answer.temperatureK).toBeCloseTo(307.454155, 4);
  });

  it("rejects nonphysical wall and bar inputs", () => {
    expect(() => steadyWallHeatRate({ conductivity: 0, area: 1, thickness: 1, hotK: 310, coldK: 300 })).toThrow(/conductivity/i);
    expect(() => insulatedBarMode({ length: 1, diffusivity: 1e-5, initialMeanK: 300, amplitudeK: 10, x: 2, time: 0 })).toThrow(/position/i);
  });

  it("updates heat rate monotonically with area and inversely with thickness", () => {
    const base = { conductivity: 0.04, area: 2, thickness: 0.1, hotK: 313, coldK: 293 };
    const baseline = steadyWallHeatRate(base);
    expect(steadyWallHeatRate({ ...base, area: 4 })).toBeCloseTo(2 * baseline);
    expect(steadyWallHeatRate({ ...base, thickness: 0.2 })).toBeCloseTo(baseline / 2);
  });

  it("relaxes the insulated bar's initial endpoint temperature toward its mean", () => {
    const base = { length: 0.1, diffusivity: 1e-5, initialMeanK: 300, amplitudeK: 20, x: 0 };
    expect(insulatedBarMode({ ...base, time: 0 }).temperatureK).toBeCloseTo(320);
    const early = insulatedBarMode({ ...base, time: 50 }).temperatureK;
    const late = insulatedBarMode({ ...base, time: 200 }).temperatureK;
    expect(early).toBeGreaterThan(late);
    expect(late).toBeGreaterThan(300);
  });

  it("computes radial heat rate through cylinder and sphere shells", () => {
    const common = { conductivity: 1, innerRadius: 0.05, outerRadius: 0.1, innerK: 330, outerK: 300 };
    expect(cylindricalShellHeatRate({ ...common, length: 1 })).toBeCloseTo(2 * Math.PI * 30 / Math.log(2), 10);
    expect(sphericalShellHeatRate(common)).toBeCloseTo(4 * Math.PI * 30 / (1 / 0.05 - 1 / 0.1), 10);
  });

  it("rejects radial shells with reversed radii", () => {
    expect(() => sphericalShellHeatRate({ conductivity: 1, innerRadius: 0.1, outerRadius: 0.05, innerK: 330, outerK: 300 })).toThrow(/radius/i);
  });
});
