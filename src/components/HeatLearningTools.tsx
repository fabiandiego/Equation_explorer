"use client";

import { useState } from "react";
import { ArrowLeft, ArrowRight, RotateCcw } from "lucide-react";
import MathFormula from "./MathFormula";
import { cylindricalShellHeatRate, insulatedBarMode, sphericalShellHeatRate, steadyWallHeatRate } from "@/lib/heat-examples";

const derivation = [
  { title: "Begin with conservation", caption: "The rate of thermal energy stored in a stationary volume equals net inflow plus energy generated within it.", latex: String.raw`\rho c_p\frac{\partial T}{\partial t}=-\nabla\cdot\mathbf q''+\dot q'''`, takeaway: "Energy is conserved. The flux has not yet been specified." },
  { title: "Describe the conductive flux", caption: "For an isotropic material in the Fourier regime, heat flux points down the temperature gradient.", latex: String.raw`\mathbf q''=-k\nabla T`, takeaway: "The minus sign determines the direction of conduction." },
  { title: "Combine the two laws", caption: "Substituting the constitutive law into the energy balance gives the heat-conduction PDE with possible internal generation.", latex: String.raw`\rho c_p\frac{\partial T}{\partial t}=\nabla\cdot(k\nabla T)+\dot q'''`, takeaway: "This conservative form is essential when conductivity varies in space or temperature." },
  { title: "Apply the model assumptions", caption: "Take k and volumetric heat capacity as constants, assume isotropy, and set internal heat generation to zero.", latex: String.raw`\frac{\partial T}{\partial t}=\underbrace{\frac{k}{\rho c_p}}_{\alpha}\nabla^2T`, takeaway: "Only now do we reach the simplified equation used by the live plate." },
];

export function HeatDerivationStepper() {
  const [step, setStep] = useState(0);
  const current = derivation[step];
  return <div className="learning-interactive derivation-stepper">
    <div className="interactive-heading"><span>DERIVE IT YOURSELF</span><strong>Step {step + 1} of {derivation.length}</strong></div>
    <div className="derivation-step-tabs" role="group" aria-label="Derivation steps">{derivation.map((item, index) => <button key={item.title} type="button" aria-pressed={step === index} aria-label={`Step ${index + 1}: ${item.title}`} onClick={() => setStep(index)} className={step === index ? "active" : ""}>{index + 1}</button>)}</div>
    <div className="derivation-stage" aria-live="polite"><h4>{current.title}</h4><p>{current.caption}</p><div className="interactive-formula"><MathFormula latex={current.latex}/></div><p className="interactive-takeaway">{current.takeaway}</p></div>
    <div className="interactive-actions"><button type="button" disabled={step === 0} onClick={() => setStep((value) => Math.max(0, value - 1))}><ArrowLeft size={16}/> Previous</button><button type="button" onClick={() => setStep((value) => value === derivation.length - 1 ? 0 : value + 1)}>{step === derivation.length - 1 ? "Start again" : "Next step"}{step === derivation.length - 1 ? <RotateCcw size={16}/> : <ArrowRight size={16}/>}</button></div>
  </div>;
}

function RangeControl({ id, label, value, min, max, step, unit, onChange }: { id: string; label: string; value: number; min: number; max: number; step: number; unit: string; onChange: (value: number) => void }) {
  return <div className="interactive-range"><div><label htmlFor={id}>{label}</label><output htmlFor={id}>{value.toFixed(step < 0.01 ? 3 : step < 1 ? 2 : step < 10 ? 1 : 0)} {unit}</output></div><input id={id} type="range" min={min} max={max} step={step} value={value} onChange={(event) => onChange(Number(event.target.value))}/></div>;
}

export function HeatWallCalculator() {
  const [conductivity, setConductivity] = useState(0.04);
  const [area, setArea] = useState(2);
  const [thickness, setThickness] = useState(0.1);
  const [deltaT, setDeltaT] = useState(20);
  const result = steadyWallHeatRate({ conductivity, area, thickness, hotK: 293 + deltaT, coldK: 293 });
  return <div className="learning-interactive worked-lab">
    <div className="interactive-heading"><span>CHANGE THE NUMBERS</span><strong>Steady plane wall · 1D</strong></div>
    <div className="worked-lab-layout"><div className="worked-lab-controls"><RangeControl id="wall-k" label="Conductivity k" value={conductivity} min={0.02} max={0.2} step={0.01} unit="W/(m·K)" onChange={setConductivity}/><RangeControl id="wall-area" label="Area A" value={area} min={0.5} max={5} step={0.5} unit="m²" onChange={setArea}/><RangeControl id="wall-thickness" label="Thickness L" value={thickness} min={0.02} max={0.3} step={0.01} unit="m" onChange={setThickness}/><RangeControl id="wall-delta" label="Temperature difference ΔT" value={deltaT} min={5} max={60} step={5} unit="K" onChange={setDeltaT}/></div><div className="worked-lab-result" aria-live="polite"><span>CONDUCTED HEAT RATE</span><strong>{result.toFixed(2)} <small>W</small></strong><div className="interactive-formula"><MathFormula latex={String.raw`\dot Q=\frac{kA\Delta T}{L}`}/></div><p>Double the area: the heat rate doubles. Double the thickness: it halves. This result applies only to steady, 1D conduction with constant k.</p><button type="button" onClick={() => {setConductivity(.04);setArea(2);setThickness(.1);setDeltaT(20);}}><RotateCcw size={15}/> Reset values</button></div></div>
  </div>;
}

export function HeatBarTimeExplorer() {
  const [time, setTime] = useState(100);
  const solve = (t: number, x: number) => insulatedBarMode({ length: 0.1, diffusivity: 1e-5, initialMeanK: 300, amplitudeK: 20, x, time: t });
  const left = solve(time, 0);
  const right = solve(time, .1);
  const samples = Array.from({ length: 45 }, (_, i) => {
    const x = i / 44 * .1;
    const temperature = solve(time, x).temperatureK;
    return `${30 + i / 44 * 470},${135 - (temperature - 280) / 40 * 112}`;
  }).join(" ");
  return <div className="learning-interactive transient-lab"><div className="interactive-heading"><span>MOVE THROUGH TIME</span><strong>Transient insulated bar · exact cosine mode</strong></div><div className="transient-lab-chart"><svg viewBox="0 0 530 160" role="img" aria-label={`Bar temperature after ${time} seconds: left ${left.temperatureK.toFixed(2)} kelvin, right ${right.temperatureK.toFixed(2)} kelvin`}><path d="M30 21V135H500" fill="none" stroke="#9daec6" strokeWidth="1"/><path d="M30 79H500" stroke="#9daec6" strokeDasharray="5 5" opacity=".5"/><polyline points={samples} fill="none" stroke="#ffc999" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/><text x="34" y="14" fill="#bac9db" fontSize="11">T / K</text><text x="468" y="154" fill="#bac9db" fontSize="11">x / m</text><text x="36" y="74" fill="#bac9db" fontSize="11">300 K mean</text></svg></div><RangeControl id="bar-time" label="Elapsed time" value={time} min={0} max={400} step={10} unit="s" onChange={setTime}/><div className="transient-lab-readouts"><div><span>Left end · x = 0</span><strong>{left.temperatureK.toFixed(2)} K</strong></div><div><span>Right end · x = L</span><strong>{right.temperatureK.toFixed(2)} K</strong></div><div><span>Mode amplitude retained</span><strong>{(100 * left.decayFactor).toFixed(1)}%</strong></div></div><p>As the time slider increases, the cosine amplitude decays exponentially while the mean remains at 300 K. This is an exact one-dimensional model, not the 2D Gaussian simulation above.</p></div>;
}

type Geometry = "wall" | "cylinder" | "sphere";
const geometries: Record<Geometry, { title: string; subtitle: string; equation: string; rate: string; explanation: string; assumptions: string }> = {
  wall: { title: "Plane wall or bar", subtitle: "Cartesian · x", equation: String.raw`\frac{\partial T}{\partial t}=\alpha\frac{\partial^2T}{\partial x^2}`, rate: String.raw`\dot Q=\frac{kA(T_h-T_c)}{L}`, explanation: "Through-plane conduction: heat-transfer area remains constant through the thickness, and a steady source-free temperature profile is linear.", assumptions: "Example: A = 2 m²; L = 0.1 m; k = 0.04 W/(m·K); ΔT = 20 K." },
  cylinder: { title: "Long pipe wall", subtitle: "Radial cylindrical · r", equation: String.raw`\frac{\partial T}{\partial t}=\alpha\frac{1}{r}\frac{\partial}{\partial r}\left(r\frac{\partial T}{\partial r}\right)`, rate: String.raw`\dot Q=\frac{2\pi k\ell(T_i-T_o)}{\ln(r_o/r_i)}`, explanation: "Radial conduction through a long hollow cylinder: the flow area increases with radius, yielding a logarithmic steady temperature profile.", assumptions: "Example: rᵢ = 0.05 m; rₒ = 0.10 m; ℓ = 1 m; k = 0.04 W/(m·K); ΔT = 20 K." },
  sphere: { title: "Spherical shell", subtitle: "Radial spherical · r", equation: String.raw`\frac{\partial T}{\partial t}=\alpha\frac{1}{r^2}\frac{\partial}{\partial r}\left(r^2\frac{\partial T}{\partial r}\right)`, rate: String.raw`\dot Q=\frac{4\pi k(T_i-T_o)}{1/r_i-1/r_o}`, explanation: "Radial conduction through a spherical shell: the area grows with r², producing a reciprocal-radius steady profile.", assumptions: "Example: rᵢ = 0.05 m; rₒ = 0.10 m; k = 0.04 W/(m·K); ΔT = 20 K." },
};

export function GeometryExplorer() {
  const [geometry, setGeometry] = useState<Geometry>("wall");
  const selected = geometries[geometry];
  const common = { conductivity: .04, innerRadius: .05, outerRadius: .1, innerK: 313, outerK: 293 };
  const rate = geometry === "wall" ? steadyWallHeatRate({ conductivity: .04, area: 2, thickness: .1, hotK: 313, coldK: 293 }) : geometry === "cylinder" ? cylindricalShellHeatRate({ ...common, length: 1 }) : sphericalShellHeatRate(common);
  return <div className="learning-interactive geometry-explorer"><div className="interactive-heading"><span>SELECT A GEOMETRY</span><strong>Symmetry changes the heat-flow area</strong></div><div className="geometry-tabs" role="group" aria-label="Conduction geometry">{(Object.keys(geometries) as Geometry[]).map((key) => <button type="button" key={key} className={geometry === key ? "selected" : ""} aria-pressed={geometry === key} onClick={() => setGeometry(key)}>{geometries[key].title}</button>)}</div><div className="geometry-active" aria-live="polite"><span>{selected.subtitle}</span><h4>{selected.title}</h4><p>{selected.explanation}</p><div className="interactive-formula"><MathFormula latex={selected.equation}/></div><p className="geometry-equation-caption">Steady, source-free heat rate</p><div className="interactive-formula"><MathFormula latex={selected.rate}/></div><div className="geometry-result"><span>{selected.assumptions}</span><strong>{rate.toFixed(2)} W</strong></div></div><p className="interactive-caveat">These are three different physical configurations, not directly comparable experiments. All assume radial or 1D symmetry, constant isotropic conductivity, and specified surface temperatures.</p></div>;
}
