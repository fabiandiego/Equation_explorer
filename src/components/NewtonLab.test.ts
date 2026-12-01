import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import NewtonLab from "./NewtonLab";

describe("Newton laboratory controls", () => {
  it("exposes the three experiments, a plotted trajectory and SI-labeled measurement panels", () => {
    const markup = renderToStaticMarkup(createElement(NewtonLab));
    expect(markup).toContain("Uniform acceleration");
    expect(markup).toContain("Damped motion");
    expect(markup).toContain("Harmonic oscillator");
    expect(markup).toContain("Trajectory in metres");
    expect(markup).toContain("Velocity / m/s");
    expect(markup).toContain("vₓ");
    expect(markup).toContain("vᵧ");
    expect(markup).toContain("Energy / J");
    expect(markup).toContain("Advance one integration step");
    expect(markup).toContain("m/s²");
  });
});
