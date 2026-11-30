"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Pause, Play, RotateCcw, SkipForward, SlidersHorizontal, Target } from "lucide-react";
import { advanceHeat, createGaussianField, fieldStats, stabilityLimit, type HeatConfig } from "@/lib/heat";
import { appendHistory, fieldFluxArrows, profileSlope, sampleProfile, type HeatHistoryPoint } from "@/lib/heat-diagnostics";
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

function ProfileGraph({ field, peak, row, probe, onProbe }: { field: Float64Array; peak: number; row: number; probe: number; onProbe: (x: number) => void }) {
  const values = Array.from({ length: WIDTH }, (_, x) => field[row * WIDTH + x]);
  const gradients = profileSlope(values, 1 / WIDTH);
  const xAxis = (x: number) => 51 + x / (WIDTH - 1) * 433;
  const yAxis = (t: number) => 164 - (t - AMBIENT) / (peak - AMBIENT) * 125;
  const points = values.map((value, x) => `${xAxis(x).toFixed(2)},${yAxis(value).toFixed(2)}`).join(" ");
  const probeIndex = Math.round(probe * (WIDTH - 1));
  const sampled = sampleProfile(values, probe);
  return <div className="chart-with-probe"><svg className="profile-graph" viewBox="0 0 520 205" role="img" aria-label={`Temperature profile along y = ${((row + .5) / HEIGHT).toFixed(2)} metres; probe at x = ${probe.toFixed(2)} metres is ${sampled.toFixed(2)} kelvin`}>
    {[0,.25,.5,.75,1].map(p=><g key={`x${p}`} stroke="#7E94AB" strokeOpacity=".17"><path d={`M${xAxis(p*(WIDTH-1))} 30V164`}/><text x={xAxis(p*(WIDTH-1))} y="186" fill="#B3C7D9" stroke="none" textAnchor="middle" fontSize="11">{p.toFixed(2)}</text></g>)}
    {[0,.25,.5,.75,1].map(p=><g key={`y${p}`}><path d={`M51 ${yAxis(AMBIENT+p*(peak-AMBIENT))}H484`} stroke="#7E94AB" strokeOpacity=".17"/><text x="43" y={yAxis(AMBIENT+p*(peak-AMBIENT))+4} textAnchor="end" fill="#B3C7D9" fontSize="11">{(AMBIENT+p*(peak-AMBIENT)).toFixed(0)}</text></g>)}
    <path d="M51 30V164H484" stroke="#B5C3D5" strokeOpacity=".65" fill="none"/>
    <polyline points={points} stroke="#F7B976" strokeWidth="2.7" fill="none" strokeLinejoin="round" strokeLinecap="round"/>
    <path d={`M${xAxis(probeIndex)} 30V164`} stroke="#77D4D1" strokeDasharray="4 4" strokeWidth="1.5"/><circle cx={xAxis(probeIndex)} cy={yAxis(sampled)} r="5" fill="#77D4D1" stroke="#132337" strokeWidth="2"/>
    <text x="51" y="17" fill="#D6E2F1" fontSize="12">T / K</text><text x="445" y="201" fill="#D6E2F1" fontSize="12">x / m</text>
  </svg><div className="probe-readout"><label htmlFor="probe-position">Probe x = {probe.toFixed(2)} m</label><input id="probe-position" type="range" min="0" max="1" step="0.01" value={probe} onChange={e=>onProbe(Number(e.target.value))}/><strong>{sampled.toFixed(2)} K</strong><span>∂T/∂x = {gradients[probeIndex].toFixed(1)} K/m</span></div></div>;
}

function TrendGraph({ history, time, peak }: { history: HeatHistoryPoint[]; time: number; peak: number }) {
  const series = history.length > 1 ? history : [{time:0,mean:history[0].mean,max:history[0].max},{time:1,mean:history[0].mean,max:history[0].max}];
  const start = series[0].time, span = Math.max(1e-6, series[series.length-1].time-start);
  const x = (t:number) => 51 + 433 * (t-start)/span;
  const y = (k:number) => 164 - 125 * (k-AMBIENT)/(peak-AMBIENT);
  const path = (key:"mean"|"max") => series.map((point,i)=>`${i===0?"M":"L"}${x(point.time).toFixed(2)} ${y(point[key]).toFixed(2)}`).join(" ");
  return <svg className="profile-graph" viewBox="0 0 520 205" role="img" aria-label={`Thermal evolution from ${start.toFixed(1)} to ${time.toFixed(1)} seconds. Current mean ${series[series.length-1].mean.toFixed(2)} kelvin; peak ${series[series.length-1].max.toFixed(2)} kelvin`}>
    {[0,.25,.5,.75,1].map(p=><g key={p}><path d={`M51 ${164-125*p}H484`} stroke="#8193A9" strokeOpacity=".18"/><text x="43" y={168-125*p} fill="#B3C7D9" fontSize="11" textAnchor="end">{(AMBIENT+p*(peak-AMBIENT)).toFixed(0)}</text></g>)}
    <path d="M51 30V164H484" stroke="#B5C3D5" strokeOpacity=".65" fill="none"/>
    <path d={path("max")} fill="none" stroke="#F7B976" strokeWidth="2.7" strokeLinejoin="round"/><path d={path("mean")} fill="none" stroke="#77D4D1" strokeWidth="2.1" strokeDasharray="5 4"/>
    <circle cx={x(series[series.length-1].time)} cy={y(series[series.length-1].max)} r="4" fill="#F7B976"/>
    <text x="51" y="17" fill="#D6E2F1" fontSize="12">T / K</text><text x="51" y="184" fill="#B3C7D9" fontSize="11">{start.toFixed(1)} s</text><text x="484" y="184" textAnchor="end" fill="#B3C7D9" fontSize="11">{time.toFixed(1)} s</text><text x="457" y="201" fill="#D6E2F1" fontSize="12">time</text>
  </svg>;
}

export default function HeatLab({ level }: { level: LearningLevel }) {
  const [alpha, setAlpha] = useState(0.0008);
  const [scenario, setScenario] = useState<Scenario>("center");
  const [peak, setPeak] = useState(PEAK);
  const [safety, setSafety] = useState(0.68);
  const [row, setRow] = useState(Math.floor(HEIGHT / 2));
  const [probe, setProbe] = useState(.5);
  const [speed, setSpeed] = useState(1);
  const [viewMode, setViewMode] = useState<FieldView>("temperature");
  const [field, setField] = useState(() => createGaussianField(WIDTH, HEIGHT));
  const [running, setRunning] = useState(false);
  const [time, setTime] = useState(0);
  const [history, setHistory] = useState<HeatHistoryPoint[]>(() => [{time:0,...fieldStats(createGaussianField(WIDTH,HEIGHT))}]);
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
    setHistory([{time:0,mean:fieldStats(fresh).mean,max:fieldStats(fresh).max}]);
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
    const snapshot = fieldStats(next);
    setHistory(previous => appendHistory(previous,{time:timeRef.current,mean:snapshot.mean,max:snapshot.max}));
  }, []);

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      advance(7 * speed);
    }, 70);
    return () => window.clearInterval(id);
  }, [running, advance, speed]);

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
          <div className="field-viewport">{viewMode === "surface" ? <TemperatureSurface field={field} width={WIDTH} height={HEIGHT} peak={peak}/> : <div className="field-stack"><TemperatureCanvas field={field} peak={peak} row={row} setRow={setRow}/>{(viewMode === "contours" || viewMode === "flux") && <HeatFieldOverlay field={field} width={WIDTH} height={HEIGHT} peak={peak} mode={viewMode}/>}<div className="field-coordinates" aria-hidden="true"><span>y ≈ 0.00 m</span><span>y ≈ 1.00 m</span><span>x: 0.00 → 1.00 m</span></div></div>}</div>
          <p className="field-caption">{viewMode === "surface" ? "Temperature is mapped to visual height; the physical plate remains flat and the PDE is two-dimensional." : viewMode === "flux" ? "Arrows show the direction of −∇T. Arrow length represents temperature-gradient magnitude in K/m, not absolute heat flux." : viewMode === "contours" ? "Contours connect equal temperatures in the current numerical solution." : "Tap the plate to select a cross-section. Every frame is computed by the 2D diffusion solver."}</p>
          <div className="scale-row"><span>293 K · Cool</span><div className="temperature-scale"/><span>{peak} K · Hot</span></div><div className="plate-hint"><Target size={14}/><label htmlFor="sample-height">Sample at y = {((row + .5) / HEIGHT).toFixed(2)} m</label><input aria-label="Sampling height on plate" id="sample-height" type="range" min="0" max={HEIGHT - 1} value={row} onChange={(event) => setRow(Number(event.target.value))}/></div></div>
        <div className="lab-chart-grid"><div className="profile-panel"><div className="profile-heading"><strong>Temperature cross-section</strong><span>y = {((row + .5) / HEIGHT).toFixed(2)} m</span></div><ProfileGraph field={field} peak={peak} row={row} probe={probe} onProbe={setProbe}/></div><div className="profile-panel"><div className="profile-heading"><strong>Temperature vs. time</strong><span><i className="plot-key hot"/> Peak <i className="plot-key average"/> Mean</span></div><TrendGraph history={history} time={time} peak={peak}/><p className="plot-note">In an insulated plate the spatial mean remains constant; the peak decreases toward it.</p></div></div>
        <div className="lab-diagnostics" aria-label="Synchronized numerical diagnostics"><div><span>Mean temperature · K</span><strong>{stats.mean.toFixed(2)}</strong><small>Conserved by insulated boundaries</small></div><div><span>Hottest cell · K</span><strong>{stats.max.toFixed(2)}</strong><small>Decreases as the hotspot diffuses</small></div><div><span>Maximum |∇T| · K/m</span><strong>{strongestGradient.toFixed(1)}</strong><small>Sets the conductive flow tendency</small></div></div>
      </div>
      <aside className="lab-controls" aria-label="Simulation controls">
        <div className="experiment-steps"><span>YOUR EXPERIMENT</span><strong>{level === "intuitive" ? "01 · Watch the change" : level === "applied" ? "02 · Change the physics" : "03 · Inspect the solver"}</strong></div>
        <div className="control-group"><h3>Time evolution</h3><div className="play-controls"><button className="run-button" type="button" onClick={() => setRunning(!running)}>{running ? <Pause size={18}/> : <Play size={18}/>} {running ? "Pause" : time > 0 ? "Continue diffusion" : "Start diffusion"}</button><button className="icon-button" type="button" title="Advance one numerical step" aria-label="Advance one numerical step" onClick={() => {setRunning(false); advance(1);}}><SkipForward size={18}/></button><button className="icon-button" type="button" title="Reset experiment" aria-label="Reset experiment" onClick={() => reset()}><RotateCcw size={18}/></button></div><div className="control-label playback-speed"><label htmlFor="playback-speed">Playback speed</label><strong>{speed}×</strong></div><input id="playback-speed" type="range" min="1" max="4" step="1" value={speed} onChange={e=>setSpeed(Number(e.target.value))}/><p className="control-hint">Speed changes how fast simulated time advances, not material diffusivity.</p></div>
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
