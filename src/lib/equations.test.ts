import { describe, expect, it } from "vitest";
import { equations, getEquation } from "./equations";

describe("equation catalog", () => {
  it("has one available flagship and five labeled future explorations", () => {
    expect(equations).toHaveLength(6);
    expect(equations.filter((entry) => entry.available).map((entry) => entry.slug)).toEqual(["heat-equation"]);
  });

  it("looks up entries by stable slug", () => {
    expect(getEquation("heat-equation")?.name).toBe("The Heat Equation");
    expect(getEquation("unknown")).toBeUndefined();
  });
});
