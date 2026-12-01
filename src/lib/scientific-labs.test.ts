import { describe, expect, it } from "vitest";
import { equations } from "./equations";
import { getScientificLab, scientificLabs } from "./scientific-labs";

describe("separate article and laboratory readiness", () => {
  it("covers every catalog entry and exposes routes only for implemented labs", () => {
    expect(scientificLabs.map(lab => lab.slug).sort()).toEqual(equations.map(eq => eq.slug).sort());
    expect(scientificLabs.filter(lab => lab.status === "available").map(lab => lab.slug).sort()).toEqual(["heat-equation", "newtons-second-law"]);
    expect(getScientificLab("newtons-second-law")?.route).toBe("/equations/newtons-second-law/lab");
    expect(getScientificLab("maxwells-equations")?.route).toBeNull();
    expect(getScientificLab("does-not-exist")).toBeUndefined();
    expect(equations.find(eq => eq.slug === "newtons-second-law")?.available).toBe(false);
  });
});
