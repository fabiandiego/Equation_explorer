import { describe, expect, it } from "vitest";
import { advanceNewton, newtonAcceleration, newtonEnergy, newtonForceBudget, newtonRecommendedStep, traceTimeWindow, consumeElapsedStepBudget, formatTraceTimeTicks, type NewtonConfig, type NewtonState } from "./newton";

const config = (patch: Partial<NewtonConfig> = {}): NewtonConfig => ({
  massKg: 2,
  forceN: { x: 0, y: 0 },
  dragKgPerS: 0,
  stiffnessNPerM: 0,
  dtS: 0.01,
  ...patch,
});

const initial = (patch: Partial<NewtonState> = {}): NewtonState => ({ timeS: 0, xM: 0, yM: 0, vxMps: 0, vyMps: 0, ...patch });

describe("Newton point-mass integrator", () => {
  it("preserves uniform inertial motion with zero net force", () => {
    const next = advanceNewton(initial({ xM: 1, yM: 2, vxMps: 3, vyMps: -4 }), config({ dtS: 0.05 }));
    expect(next.timeS).toBeCloseTo(0.05, 12);
    expect(next.xM).toBeCloseTo(1.15, 12);
    expect(next.yM).toBeCloseTo(1.8, 12);
    expect(next.vxMps).toBe(3);
    expect(next.vyMps).toBe(-4);
  });

  it("matches the analytic constant-force solution independently in x and y", () => {
    const next = advanceNewton(initial(), config({ forceN: { x: 4, y: -6 }, dtS: 0.1 }));
    expect(next.xM).toBeCloseTo(0.01, 12);
    expect(next.yM).toBeCloseTo(-0.015, 12);
    expect(next.vxMps).toBeCloseTo(0.2, 12);
    expect(next.vyMps).toBeCloseTo(-0.3, 12);
    expect(newtonAcceleration(next, config({ forceN: { x: 4, y: -6 } }))).toEqual({ x: 2, y: -3 });
  });

  it("matches exponential velocity decay and dissipates kinetic energy under linear drag", () => {
    const model = config({ massKg: 1, dragKgPerS: 2, dtS: 0.01 });
    let state = initial({ vxMps: 10 });
    const initialEnergy = newtonEnergy(state, model).totalJ;
    for (let i = 0; i < 100; i++) state = advanceNewton(state, model);
    expect(state.vxMps).toBeCloseTo(10 * Math.exp(-2), 7);
    expect(newtonEnergy(state, model).totalJ).toBeLessThan(initialEnergy);
  });

  it("preserves spring oscillator energy to RK4 accuracy over a period", () => {
    const model = config({ massKg: 1, stiffnessNPerM: 4, dtS: Math.PI / 400 });
    let state = initial({ xM: 1 });
    for (let i = 0; i < 400; i++) state = advanceNewton(state, model);
    expect(state.xM).toBeCloseTo(1, 7);
    expect(state.vxMps).toBeCloseTo(0, 7);
    expect(newtonEnergy(state, model).totalJ).toBeCloseTo(2, 7);
    expect(newtonRecommendedStep(model)).toBeLessThanOrEqual(0.05);
  });

  it("rejects invalid mass, coefficient, state, and inaccurate time step", () => {
    expect(() => advanceNewton(initial(), config({ massKg: 0 }))).toThrow();
    expect(() => advanceNewton(initial(), config({ dragKgPerS: -1 }))).toThrow();
    expect(() => advanceNewton(initial(), config({ stiffnessNPerM: Number.NaN }))).toThrow();
    expect(() => advanceNewton(initial({ xM: Infinity }), config())).toThrow();
    expect(() => advanceNewton(initial(), config({ dtS: 1 }))).toThrow();
  });

  it("labels a truncated diagnostic history with its true elapsed-time window", () => {
    expect(traceTimeWindow([{timeS:4.2},{timeS:4.4}])).toEqual({startS:4.2,endS:4.4});
    expect(traceTimeWindow([{timeS:0}])).toEqual({startS:0,endS:0});
    expect(() => traceTimeWindow([])).toThrow();
  });

  it("uses wall-clock elapsed time to advance one physical second at either solver step", () => {
    expect(consumeElapsedStepBudget(0, 0.07, 0.02, 1)).toMatchObject({steps:3});
    expect(consumeElapsedStepBudget(0, 0.07, 0.01, 1)).toMatchObject({steps:7});
    expect(consumeElapsedStepBudget(0, 0.07, 0.02, 2)).toMatchObject({steps:7});
    expect(consumeElapsedStepBudget(0.01, 0.03, 0.02, 1)).toEqual({steps:2,remainderS:0});
    expect(() => consumeElapsedStepBudget(0, -0.01, 0.02, 1)).toThrow();
  });

  it("resolves distinct early history timestamps and a single-point plot", () => {
    expect(formatTraceTimeTicks({startS:0,endS:0.02},2)).toEqual(["0.00 s","0.01 s","0.02 s"]);
    expect(formatTraceTimeTicks({startS:0,endS:0},1)).toEqual(["0.000 s"]);
    expect(formatTraceTimeTicks({startS:4.2,endS:5.2},3)).toEqual(["4.2 s","4.7 s","5.2 s"]);
  });

  it("resolves applied, damping and spring forces into the measured net force", () => {
    const model = config({massKg:2, forceN:{x:4,y:-3},dragKgPerS:2,stiffnessNPerM:3});
    const state = initial({xM:1,yM:-2,vxMps:0.5,vyMps:-1});
    expect(newtonForceBudget(state,model)).toEqual({appliedN:{x:4,y:-3},dragN:{x:-1,y:2},springN:{x:-3,y:6},netN:{x:0,y:5}});
    expect(newtonAcceleration(state,model)).toEqual({x:0,y:2.5});
  });

  it("converges at fourth order under time-step refinement in the oscillator", () => {
    const errorAt = (dtS: number) => {
      const model = config({massKg:1,stiffnessNPerM:4,dtS});
      let state=initial({xM:1});
      for (let i=0;i<Math.round(1/dtS);i++) state=advanceNewton(state,model);
      return Math.hypot(state.xM-Math.cos(2),state.vxMps+2*Math.sin(2));
    };
    const ratio=errorAt(0.05)/errorAt(0.025);
    expect(ratio).toBeGreaterThan(12);
    expect(ratio).toBeLessThan(20);
  });
});
