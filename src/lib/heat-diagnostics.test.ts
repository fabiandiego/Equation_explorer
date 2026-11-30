import { describe, expect, it } from "vitest";
import { fieldGradient, fieldCrossSection, fieldFluxArrows, surfaceMesh, profileSlope, sampleProfile, appendHistory } from "./heat-diagnostics";

describe("synchronized plate diagnostics", () => {
  const width = 5;
  const height = 5;
  const uniform = new Float64Array(width * height).fill(300);

  it("reports zero gradients and zero flux on an isothermal insulated plate", () => {
    expect(fieldGradient(uniform, width, height, 2, 2, 0.2, 0.2)).toEqual({ x: 0, y: 0 });
    expect(fieldFluxArrows(uniform, width, height, 0.2, 0.2, 2).every((arrow) => arrow.magnitude === 0)).toBe(true);
  });

  it("computes the sign and physical units of an interior temperature gradient", () => {
    const linear = Float64Array.from({ length: width * height }, (_, i) => 300 + 10 * (i % width) * 0.2);
    expect(fieldGradient(linear, width, height, 2, 2, 0.2, 0.2)).toEqual({ x: 10, y: 0 });
    expect(fieldGradient(linear, width, height, 0, 2, 0.2, 0.2).x).toBe(0);
    expect(fieldFluxArrows(linear, width, height, 0.2, 0.2, 2).some((arrow) => arrow.x < 0)).toBe(true);
  });

  it("uses exactly the requested row for a cross section", () => {
    const field = Float64Array.from({ length: width * height }, (_, i) => i);
    expect(fieldCrossSection(field, width, height, 2)).toEqual([10, 11, 12, 13, 14]);
    expect(() => fieldCrossSection(field, width, height, 5)).toThrow(RangeError);
  });

  it("maps a constant field to a flat finite 3D height surface", () => {
    const mesh = surfaceMesh(uniform, width, height, 293, 373, 3);
    expect(mesh.length).toBeGreaterThan(0);
    expect(mesh.every((point) => Number.isFinite(point.z) && point.z === mesh[0].z)).toBe(true);
  });

  it("samples a plotted profile and calculates its signed gradient in K/m", () => {
    const profile = [300, 302, 304, 306, 308];
    expect(sampleProfile(profile, 0.5)).toBe(304);
    expect(profileSlope(profile, 0.25)).toEqual([0, 8, 8, 8, 0]);
    expect(() => sampleProfile(profile, 1.1)).toThrow(RangeError);
  });

  it("retains bounded chronological plot history and replaces repeated times", () => {
    const old = [{time:0,mean:300,max:320}];
    expect(appendHistory(old,{time:0,mean:300,max:319},2)).toEqual([{time:0,mean:300,max:319}]);
    expect(appendHistory([...old,{time:1,mean:300,max:310}],{time:2,mean:300,max:305},2).map(point=>point.time)).toEqual([1,2]);
  });
});
