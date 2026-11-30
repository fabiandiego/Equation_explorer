import { describe, expect, it } from "vitest";
import { fourierFlux, explicitCellUpdate } from "./heat-concepts";

describe("animated teaching models", () => {
  it("shows conductive flux opposite the imposed gradient in W/m²", () => {
    expect(fourierFlux(0.5, 20)).toBe(-10);
    expect(fourierFlux(0.5, -20)).toBe(10);
    expect(fourierFlux(0.5, 0)).toBe(0);
  });
  it("reproduces the stable five-point stencil and uniform equilibrium", () => {
    expect(explicitCellUpdate(320, [300, 300, 300, 300], 0.1, 0.1)).toBe(312);
    expect(explicitCellUpdate(300, [300, 300, 300, 300], 0.1, 0.1)).toBe(300);
    expect(() => explicitCellUpdate(320, [300, 300, 300, 300], 0.3, 0.3)).toThrow(RangeError);
  });
});
