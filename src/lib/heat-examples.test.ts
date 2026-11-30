import { describe, expect, it } from "vitest";
import { insulatedBarMode, steadyWallHeatRate } from "./heat-examples";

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
});
