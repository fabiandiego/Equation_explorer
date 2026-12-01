/** Two-dimensional, fixed-mass Newtonian point dynamics in SI units. */
export interface Vector2 { x: number; y: number }

export interface NewtonConfig {
  massKg: number;
  forceN: Vector2;
  dragKgPerS: number;
  stiffnessNPerM: number;
  dtS: number;
}

export interface NewtonState {
  timeS: number;
  xM: number;
  yM: number;
  vxMps: number;
  vyMps: number;
}

/** Actual visible time interval (s) for bounded diagnostic histories. */
export function traceTimeWindow(points: readonly Pick<NewtonState,"timeS">[]) {
  if (!points.length || points.some(point => !Number.isFinite(point.timeS))) throw new RangeError("Nonempty finite time history required");
  return { startS: points[0].timeS, endS: points[points.length-1].timeS };
}

/** Fixed-step budget from elapsed wall-clock seconds, independent of the model's Δt. */
export function consumeElapsedStepBudget(pendingS: number, elapsedWallS: number, dtS: number, speed: number, maxSteps = 80) {
  if (![pendingS, elapsedWallS, dtS, speed].every(Number.isFinite) || pendingS < 0 || elapsedWallS < 0 || dtS <= 0 || speed <= 0 || !Number.isInteger(maxSteps) || maxSteps < 1) throw new RangeError("Invalid playback timing budget");
  const budgetS = pendingS + elapsedWallS * speed;
  const steps = Math.min(maxSteps, Math.floor((budgetS + dtS * 1e-12) / dtS));
  const remainderS = Math.max(0, budgetS - steps * dtS);
  return { steps, remainderS: remainderS < 1e-12 ? 0 : remainderS };
}

/** Readable SI time ticks, retaining precision for short histories. */
export function formatTraceTimeTicks(window: {startS:number;endS:number}, pointsCount: number): string[] {
  if (![window.startS,window.endS].every(Number.isFinite) || window.endS < window.startS || !Number.isInteger(pointsCount) || pointsCount < 1) throw new RangeError("Invalid plotted time range");
  if (pointsCount === 1) return [`${window.startS.toFixed(3)} s`];
  const span = window.endS - window.startS;
  const decimals = span < 0.02 ? 3 : span < 0.2 ? 2 : span < 2 ? 1 : 0;
  return [window.startS,(window.startS+window.endS)/2,window.endS].map(value=>`${value.toFixed(decimals)} s`);
}

function validate(model: NewtonConfig, state?: NewtonState): void {
  if (!Number.isFinite(model.massKg) || model.massKg <= 0) throw new RangeError("Mass must be positive in kg");
  if (![model.forceN.x, model.forceN.y].every(Number.isFinite)) throw new RangeError("Force components must be finite in N");
  if (!Number.isFinite(model.dragKgPerS) || model.dragKgPerS < 0) throw new RangeError("Linear drag must be nonnegative in kg/s");
  if (!Number.isFinite(model.stiffnessNPerM) || model.stiffnessNPerM < 0) throw new RangeError("Spring stiffness must be nonnegative in N/m");
  if (!Number.isFinite(model.dtS) || model.dtS <= 0) throw new RangeError("Time step must be positive in seconds");
  if (state && ![state.timeS, state.xM, state.yM, state.vxMps, state.vyMps].every(Number.isFinite)) throw new RangeError("Nonfinite point-mass state");
  if (state && state.timeS < 0) throw new RangeError("Simulation time must be nonnegative");
}

/** Conservative accuracy-guidance bound for classical RK4 in seconds, not an absolute stability theorem. */
export function newtonRecommendedStep(model: NewtonConfig): number {
  validate(model);
  const omega = Math.sqrt(model.stiffnessNPerM / model.massKg);
  const decayRate = model.dragKgPerS / model.massKg;
  return Math.min(0.1, omega > 0 ? 0.1 / omega : Infinity, decayRate > 0 ? 0.1 / decayRate : Infinity);
}

/** Force decomposition in newtons for applied, viscous and elastic terms. */
export function newtonForceBudget(state: NewtonState, model: NewtonConfig) {
  validate(model, state);
  const appliedN = {...model.forceN};
  const dragN = {x:-model.dragKgPerS*state.vxMps, y:-model.dragKgPerS*state.vyMps};
  const springN = {x:-model.stiffnessNPerM*state.xM, y:-model.stiffnessNPerM*state.yM};
  const netN = {x:appliedN.x+dragN.x+springN.x, y:appliedN.y+dragN.y+springN.y};
  return {appliedN,dragN,springN,netN};
}

/** Net acceleration (m/s²) from applied, spring and linear viscous forces. */
export function newtonAcceleration(state: NewtonState, model: NewtonConfig): Vector2 {
  const {netN}=newtonForceBudget(state,model);
  return {
    x: netN.x / model.massKg,
    y: netN.y / model.massKg,
  };
}

/** Kinetic and spring potential energy (J); total conserved only if drag and applied force are zero. */
export function newtonEnergy(state: NewtonState, model: NewtonConfig) {
  validate(model, state);
  const kineticJ = 0.5 * model.massKg * (state.vxMps ** 2 + state.vyMps ** 2);
  const springJ = 0.5 * model.stiffnessNPerM * (state.xM ** 2 + state.yM ** 2);
  return { kineticJ, springJ, totalJ: kineticJ + springJ };
}

type Derivative = readonly [number, number, number, number];

function derivative(s: NewtonState, model: NewtonConfig): Derivative {
  const a = newtonAcceleration(s, model);
  return [s.vxMps, s.vyMps, a.x, a.y];
}

function offset(state: NewtonState, k: Derivative, step: number): NewtonState {
  return { timeS: state.timeS + step, xM: state.xM + step * k[0], yM: state.yM + step * k[1], vxMps: state.vxMps + step * k[2], vyMps: state.vyMps + step * k[3] };
}

/** One classical RK4 update; rejects coarse steps outside accuracy guidance. */
export function advanceNewton(state: NewtonState, model: NewtonConfig): NewtonState {
  validate(model, state);
  const dt = model.dtS;
  if (dt > newtonRecommendedStep(model) * (1 + 1e-12)) throw new RangeError("Time step too large for documented RK4 accuracy guidance");
  const k1 = derivative(state, model);
  const k2 = derivative(offset(state, k1, dt / 2), model);
  const k3 = derivative(offset(state, k2, dt / 2), model);
  const k4 = derivative(offset(state, k3, dt), model);
  const sum = (index: number) => dt * (k1[index] + 2 * k2[index] + 2 * k3[index] + k4[index]) / 6;
  return { timeS: state.timeS + dt, xM: state.xM + sum(0), yM: state.yM + sum(1), vxMps: state.vxMps + sum(2), vyMps: state.vyMps + sum(3) };
}
