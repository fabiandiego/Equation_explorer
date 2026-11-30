"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Pause, Play, RotateCcw, SkipForward, SlidersHorizontal, Target } from "lucide-react";
import { advanceHeat, createGaussianField, fieldStats, stabilityLimit, type HeatConfig } from "@/lib/heat";
import { fieldFluxArrows } from "@/lib/heat-diagnostics";
import { HeatFieldOverlay, TemperatureSurface, type FieldView } from "./HeatFieldViews";

export type LearningLevel = "intuitive" | "applied" | "advanced";

const WIDTH = 61;
const HEIGHT = 41;
const AMBIENT = 293;
const PEAK = 373;
type Scenario = "center" | "offset" | "broad";
const scenarios: Record<Scenario, { label: string; centerX: number; centerY: number; sigma: number }> = {
  center: { label: "Central hotspot", centerX: 0.5, centerY: 0.5, sigma: 0.13 },
  offset: { label: "Off-center", centerX: 0.28, centerY: 0.37, sigma: 0.11 },
  broad: { label: "Wide hotspot", centerX: 0.5, centerY: 0.5, sigma: 0.21 },
};
const COLOR_STOPS = [[27, 43, 80], [48, 93, 137], [112, 87, 139], [217, 91, 87], [248, 170, 92], [255, 230, 170]] as const;

function temperatureColor(temperature: number, peak: number): [number, number, number] {
  const normalized = Math.max(0, Math.min(1, (temperature - AMBIENT) / (peak - AMBIENT)));
  const scaled = normalized * (COLOR_STOPS.length - 1);
  const index = Math.min(COLOR_STOPS.length - 2, Math.floor(scaled));
  const f = scaled - index;
  return [0, 1, 2].map((channel) => Math.round(COLOR_STOPS[index][channel] * (1 - f) + COLOR_STOPS[index + 1][channel] * f)) as [number, number, number];
}

function TemperatureCanvas({ field, peak, row, setRow }: { field: Float64Array; peak: number; row: number; setRow: (value: number) => void }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const context = canvas.getContext("2d");
    if (!context) return;
    const source = document.createElement("canvas");
    source.width = WIDTH;
    source.height = HEIGHT;
    const sourceContext = source.getContext("2d");
    if (!sourceContext) return;
    const image = sourceContext.createImageData(WIDTH, HEIGHT);
    for (let i = 0; i < field.length; i += 1) {
      const rgb = temperatureColor(field[i], peak);
      image.data[i * 4] = rgb[0];
      image.data[i * 4 + 1] = rgb[1];
      image.data[i * 4 + 2] = rgb[2];
      image.data[i * 4 + 3] = 255;
    }
    sourceContext.putImageData(image, 0, 0);
    context.clearRect(0, 0, canvas.width, canvas.height);
    context.imageSmoothingEnabled = true;
    context.drawImage(source, 0, 0, canvas.width, canvas.height);
  }, [field, peak]);

  return <div className="plate-interactive" onPointerDown={(event) => {
    const bounds = event.currentTarget.getBoundingClientRect();
    setRow(Math.min(HEIGHT - 1, Math.max(0, Math.floor((event.clientY - bounds.top) / bounds.height * HEIGHT))));
  }}><canvas ref={canvasRef} className="temperature-canvas" width={732} height={492} role="img" aria-label="Computed temperature field on the 2D plate. Select a height to change the cross-section plot."/><div className="plate-crosshair" style={{ top: `${((row + .5) / HEIGHT) * 100}%` }} aria-hidden="true"><span>y = {((row + .5) / HEIGHT).toFixed(2)} m</span></div></div>;
}

function ProfileGraph({ field, peak, row }: { field: Float64Array; peak: number; row: number }) {
  const values = Array.from({ length: WIDTH }, (_, x) => field[row * WIDTH + x]);
  const points = values.map((value, x) => `${32 + x / (WIDTH - 1) * 456},${142 - (value - AMBIENT) / (peak - AMBIENT) * 111}`).join(" ");
  return <svg className="profile-graph" viewBox="0 0 520 174" role="img" aria-label={`Temperature profile along the horizontal section y = ${((row + .5) / HEIGHT).toFixed(2)} m; range ${Math.min(...values).toFixed(1)} to ${Math.max(...values).toFixed(1)} K`}>
    <g stroke="currentColor" strokeOpacity=".12" strokeWidth="1"><path d="M32 30H488M32 86H488M32 142H488M32 30V142M146 30V142M260 30V142M374 30V142M488 30V142"/></g>
    <path d="M32 24V142H494" stroke="currentColor" strokeOpacity=".55" fill="none" />
    <polyline points={points} stroke="#f4a76d" strokeWidth="3" fill="none" strokeLinejoin="round" strokeLinecap="round" />
    <g fontSize="12" fill="currentColor" opacity=".75"><text x="5" y="35">{peak}</text><text x="5" y="146">293</text><text x="466" y="165">x / m</text><text x="40" y="165">0</text><text x="480" y="165">1</text></g>
  </svg>;
}

export default function HeatLab({ level }: { level: LearningLevel }) {
  const [alpha, setAlpha] = useState(0.0008);
  const [scenario, setScenario] = useState<Scenario>("center");
  const [peak, setPeak] = useState(PEAK);
  const [safety, setSafety] = useState(0.68);
  const [row, setRow] = useState(Math.floor(HEIGHT / 2));
  const [viewMode, setViewMode] = useState<FieldView>("temperature");
  const [field, setField] = useState(() => createGaussianField(WIDTH, HEIGHT));
  const [running, setRunning] = useState(false);
  const [time, setTime] = useState(0);
  const latestRef = useRef(field);
  const timeRef = useRef(0);
  const alphaRef = useRef(alpha);
  const safetyRef = useRef(safety);
  alphaRef.current = alpha;
  safetyRef.current = safety;

  const reset = useCallback((nextScenario = scenario, nextPeak = peak) => {
    setRunning(false);
    const fresh = createGaussianField(WIDTH, HEIGHT, { ambientK: AMBIENT, peakK: nextPeak, ...scenarios[nextScenario] });
    latestRef.current = fresh;
    timeRef.current = 0;
    setField(fresh);
    setTime(0);
  }, [scenario, peak]);

  const chooseScenario = (value: Scenario) => { setScenario(value); reset(value, peak); };
  const choosePeak = (value: number) => { setPeak(value); reset(scenario, value); };

  const advance = useCallback((steps: number) => {
    const config: HeatConfig = { width: WIDTH, height: HEIGHT, dx: 1 / WIDTH, dy: 1 / HEIGHT, alpha: alphaRef.current, dt: 0 };
    config.dt = stabilityLimit(config) * safetyRef.current;
    let next = latestRef.current;
    for (let step = 0; step < steps; step += 1) next = advanceHeat(next, config);
    latestRef.current = next;
    timeRef.current += steps * config.dt;
    setField(next);
    setTime(timeRef.current);
  }, []);

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      advance(7);
    }, 70);
    return () => window.clearInterval(id);
  }, [running, advance]);

  const stats = fieldStats(field);
  const gradients = fieldFluxArrows(field, WIDTH, HEIGHT, 1 / WIDTH, 1 / HEIGHT, 5);
  const strongestGradient = Math.max(0, ...gradients.map((arrow) => arrow.magnitude));
  const observation = time === 0
    ? "A warmer region is surrounded by cooler material. Start the experiment and watch the gradient change."
    : stats.max > AMBIENT + (peak - AMBIENT) * .55
      ? "The warm region is cooling while neighboring cells warm. Temperature differences are shrinking."
      : "The field is evening out. With insulated boundaries, its mean temperature stays constant.";

  return <div className="lab-shell" id="laboratory">
    <div className="lab-topline"><div><h2>The living plate<span className="lab-title-dot">.</span></h2><p>One square meter. Insulated edges. A temperature difference that sets everything in motion.</p></div><div className="lab-status"><span className={running ? "live-dot active" : "live-dot"}/>{running ? "Simulating" : time === 0 ? "Ready to explore" : "Paused"} · {time.toFixed(2)} s</div></div>
    <div className="lab-grid">
      <div className="lab-main">
        <div className="plate-frame"><div className="plate-toolbar"><span>Temperature field · T(x, y, t)</span><span>INSULATED · 1 × 1 m</span></div>
          <div className="field-view-switch" role="group" aria-label="Scientific visualization mode">{(["temperature","contours","flux","surface"] as const).map((mode) => <button type="button" key={mode} aria-pressed={viewMode===mode} className={viewMode===mode?"selected":""} onClick={()=>setViewMode(mode)}>{mode === "temperature" ? "Temperature" : mode === "contours" ? "Isotherms" : mode === "flux" ? "Heat flow" : "3D surface"}</button>)}</div>
          <div className="field-viewport">{viewMode === "surface" ? <TemperatureSurface field={field} width={WIDTH} height={HEIGHT} peak={peak}/> : <div className="field-stack"><TemperatureCanvas field={field} peak={peak} row={row} setRow={setRow}/>{(viewMode === "contours" || viewMode === "flux") && <HeatFieldOverlay field={field} width={WIDTH} height={HEIGHT} peak={peak} mode={viewMode}/>}</div>}</div>
          <p className="field-caption">{viewMode === "surface" ? "Temperature is mapped to visual height; the physical plate remains flat and the PDE is two-dimensional." : viewMode === "flux" ? "Arrows show the direction of −∇T. Arrow length represents temperature-gradient magnitude in K/m, not absolute heat flux." : viewMode === "contours" ? "Contours connect equal temperatures in the current numerical solution." : "Tap the plate to select a cross-section. Every frame is computed by the 2D diffusion solver."}</p>
          <div className="scale-row"><span>293 K · Cool</span><div className="temperature-scale"/><span>{peak} K · Hot</span></div><div className="plate-hint"><Target size={14}/><label htmlFor="sample-height">Sample at y = {((row + .5) / HEIGHT).toFixed(2)} m</label><input aria-label="Sampling height on plate" id="sample-height" type="range" min="0" max={HEIGHT - 1} value={row} onChange={(event) => setRow(Number(event.target.value))}/></div></div>
        <div className="profile-panel"><div className="profile-heading"><strong>Inside the field</strong><span>Temperature at y = {((row + .5) / HEIGHT).toFixed(2)} m · K</span></div><ProfileGraph field={field} peak={peak} row={row}/></div>
        <div className="lab-diagnostics" aria-label="Synchronized numerical diagnostics"><div><span>Mean temperature · K</span><strong>{stats.mean.toFixed(2)}</strong><small>Conserved by insulated boundaries</small></div><div><span>Hottest cell · K</span><strong>{stats.max.toFixed(2)}</strong><small>Decreases as the hotspot diffuses</small></div><div><span>Maximum |∇T| · K/m</span><strong>{strongestGradient.toFixed(1)}</strong><small>Sets the conductive flow tendency</small></div></div>
      </div>
      <aside className="lab-controls" aria-label="Simulation controls">
        <div className="experiment-steps"><span>YOUR EXPERIMENT</span><strong>{level === "intuitive" ? "01 · Watch the change" : level === "applied" ? "02 · Change the physics" : "03 · Inspect the solver"}</strong></div>
        <div className="control-group"><h3>Time evolution</h3><div className="play-controls"><button className="run-button" type="button" onClick={() => setRunning(!running)}>{running ? <Pause size={18}/> : <Play size={18}/>} {running ? "Pause" : time > 0 ? "Continue diffusion" : "Start diffusion"}</button><button className="icon-button" type="button" title="Advance one numerical step" aria-label="Advance one numerical step" onClick={() => {setRunning(false); advance(1);}}><SkipForward size={18}/></button><button className="icon-button" type="button" title="Reset experiment" aria-label="Reset experiment" onClick={() => reset()}><RotateCcw size={18}/></button></div><p className="control-hint">Play continuously, advance one step, or reset.</p></div>
        <div className="control-group"><h3>{level === "intuitive" ? "Try a different beginning" : "Initial temperature field"}</h3><div className="scenario-options" role="group" aria-label="Initial hotspot scenario">{(Object.keys(scenarios) as Scenario[]).map((key) => <button key={key} type="button" className={scenario === key ? "active" : ""} aria-pressed={scenario === key} onClick={() => chooseScenario(key)}>{scenarios[key].label}</button>)}</div></div>
        {level !== "intuitive" && <div className="control-group"><div className="control-label"><label htmlFor="diffusivity">Thermal diffusivity</label><strong>{alpha.toExponential(1)} m²/s</strong></div><input id="diffusivity" type="range" min="0.0002" max="0.002" step="0.0002" value={alpha} onChange={(event) => setAlpha(Number(event.target.value))}/><div className="range-labels"><span>Slower</span><span>Faster</span></div><p className="control-hint">Higher diffusivity accelerates physical diffusion.</p></div>}
        {level === "applied" && <div className="control-group"><div className="control-label"><label htmlFor="peak-heat">Initial peak temperature</label><strong>{peak} K</strong></div><input id="peak-heat" type="range" min="333" max="413" step="10" value={peak} onChange={(event) => choosePeak(Number(event.target.value))}/><div className="range-labels"><span>333 K</span><span>413 K</span></div></div>}
        <div className="control-group"><h3><SlidersHorizontal size={17}/> {level === "intuitive" ? "What to notice" : "Model settings"}</h3>
          {level === "intuitive" ? <p className="control-explanation">The bright central region spreads and fades as nearby colder regions warm. No heat leaves the insulated plate.</p> : <dl className="model-facts"><div><dt>Domain</dt><dd>1 × 1 m</dd></div><div><dt>Edges</dt><dd>Zero heat flux</dd></div><div><dt>Initial condition</dt><dd>Gaussian hot region</dd></div><div><dt>Heat source</dt><dd>None</dd></div></dl>}
          {level === "advanced" && <><div className="control-label"><label htmlFor="stability-factor">Numerical stability factor</label><strong>{safety.toFixed(2)} × Δtₘₐₓ</strong></div><input id="stability-factor" type="range" min="0.2" max="0.9" step="0.1" value={safety} onChange={(event) => setSafety(Number(event.target.value))}/><div className="advanced-stats"><div><span>Grid</span><strong>{WIDTH} × {HEIGHT}</strong></div><div><span>Time step</span><strong>{(stabilityLimit({alpha,dx:1/WIDTH,dy:1/HEIGHT})*safety).toFixed(4)} s</strong></div><div><span>Mean temperature</span><strong>{stats.mean.toFixed(2)} K</strong></div><div><span>Temperature range</span><strong>{stats.min.toFixed(1)}–{stats.max.toFixed(1)} K</strong></div></div></>}
        </div>
        <div className="observation-panel" role="status" aria-live="polite"><strong>{time === 0 ? "Look for the gradient" : "What changed?"}</strong><p>{observation}</p></div>
      </aside>
    </div>
  </div>;
}
