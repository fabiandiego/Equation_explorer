"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Pause, Play, RotateCcw, SlidersHorizontal, ThermometerSun } from "lucide-react";
import { advanceHeat, createInitialField, fieldStats, stabilityLimit, type HeatConfig } from "@/lib/heat";

export type LearningLevel = "intuitive" | "applied" | "advanced";

const WIDTH = 61;
const HEIGHT = 41;
const AMBIENT = 293;
const PEAK = 373;
const COLOR_STOPS = [[27, 43, 80], [48, 93, 137], [112, 87, 139], [217, 91, 87], [248, 170, 92], [255, 230, 170]] as const;

function temperatureColor(temperature: number): [number, number, number] {
  const normalized = Math.max(0, Math.min(1, (temperature - AMBIENT) / (PEAK - AMBIENT)));
  const scaled = normalized * (COLOR_STOPS.length - 1);
  const index = Math.min(COLOR_STOPS.length - 2, Math.floor(scaled));
  const f = scaled - index;
  return [0, 1, 2].map((channel) => Math.round(COLOR_STOPS[index][channel] * (1 - f) + COLOR_STOPS[index + 1][channel] * f)) as [number, number, number];
}

function TemperatureCanvas({ field }: { field: Float64Array }) {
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
      const rgb = temperatureColor(field[i]);
      image.data[i * 4] = rgb[0];
      image.data[i * 4 + 1] = rgb[1];
      image.data[i * 4 + 2] = rgb[2];
      image.data[i * 4 + 3] = 255;
    }
    sourceContext.putImageData(image, 0, 0);
    context.clearRect(0, 0, canvas.width, canvas.height);
    context.imageSmoothingEnabled = true;
    context.drawImage(source, 0, 0, canvas.width, canvas.height);
  }, [field]);

  return <canvas ref={canvasRef} className="temperature-canvas" width={732} height={492} role="img" aria-label="A color-coded 2D plate temperature field. The hot center gradually cools as heat spreads toward the edges." />;
}

function ProfileGraph({ field }: { field: Float64Array }) {
  const mid = Math.floor(HEIGHT / 2);
  const values = Array.from({ length: WIDTH }, (_, x) => field[mid * WIDTH + x]);
  const points = values.map((value, x) => `${32 + x / (WIDTH - 1) * 456},${142 - (value - AMBIENT) / (PEAK - AMBIENT) * 111}`).join(" ");
  return <svg className="profile-graph" viewBox="0 0 520 174" role="img" aria-label="Temperature profile along the horizontal centerline">
    <g stroke="currentColor" strokeOpacity=".12" strokeWidth="1"><path d="M32 30H488M32 86H488M32 142H488M32 30V142M146 30V142M260 30V142M374 30V142M488 30V142"/></g>
    <path d="M32 24V142H494" stroke="currentColor" strokeOpacity=".55" fill="none" />
    <polyline points={points} stroke="#f4a76d" strokeWidth="3" fill="none" strokeLinejoin="round" strokeLinecap="round" />
    <g fontSize="12" fill="currentColor" opacity=".75"><text x="5" y="35">373</text><text x="5" y="146">293</text><text x="466" y="165">x / m</text><text x="40" y="165">0</text><text x="480" y="165">1</text></g>
  </svg>;
}

export default function HeatLab({ level }: { level: LearningLevel }) {
  const [alpha, setAlpha] = useState(0.0008);
  const [field, setField] = useState(() => createInitialField(WIDTH, HEIGHT, AMBIENT, PEAK));
  const [running, setRunning] = useState(false);
  const [time, setTime] = useState(0);
  const latestRef = useRef(field);
  const timeRef = useRef(0);
  const alphaRef = useRef(alpha);
  alphaRef.current = alpha;

  const reset = useCallback(() => {
    setRunning(false);
    const fresh = createInitialField(WIDTH, HEIGHT, AMBIENT, PEAK);
    latestRef.current = fresh;
    timeRef.current = 0;
    setField(fresh);
    setTime(0);
  }, []);

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      const config: HeatConfig = { width: WIDTH, height: HEIGHT, dx: 1 / WIDTH, dy: 1 / HEIGHT, alpha: alphaRef.current, dt: 0 };
      const dt = stabilityLimit(config) * 0.68;
      config.dt = dt;
      let next = latestRef.current;
      for (let step = 0; step < 7; step += 1) next = advanceHeat(next, config);
      latestRef.current = next;
      timeRef.current += 7 * dt;
      setField(next);
      setTime(timeRef.current);
    }, 70);
    return () => window.clearInterval(id);
  }, [running]);

  const stats = fieldStats(field);
  const levels: { key: LearningLevel; title: string }[] = [
    { key: "intuitive", title: "Intuitive" },
    { key: "applied", title: "Applied" },
    { key: "advanced", title: "Advanced" },
  ];

  return <div className="lab-shell" id="laboratory">
    <div className="lab-topline"><div><span className="live-label"><span className={running ? "live-dot active" : "live-dot"}/> Live computation</span><h2>Explore the plate</h2><p>Begin with a localized hot region. Watch heat diffuse across a source-free, insulated plate.</p></div><div className="lab-unit">2D · Transient diffusion</div></div>
    <div className="lab-grid">
      <div className="lab-main">
        <div className="plate-frame"><div className="plate-toolbar"><span>Temperature field T(x, y, t)</span><span>{time.toFixed(1)} s</span></div><TemperatureCanvas field={field}/><div className="scale-row"><span>293 K · Cool</span><div className="temperature-scale"/><span>373 K · Hot</span></div></div>
        <div className="profile-panel"><div className="profile-heading"><strong>Inside the plate</strong><span>Centerline temperature · K</span></div><ProfileGraph field={field}/></div>
      </div>
      <aside className="lab-controls" aria-label="Simulation controls">
        <div className="control-group"><h3>Time evolution</h3><div className="play-controls"><button className="run-button" type="button" onClick={() => setRunning(!running)}>{running ? <Pause size={18}/> : <Play size={18}/>} {running ? "Pause" : "Start diffusion"}</button><button className="icon-button" type="button" title="Reset experiment" aria-label="Reset experiment" onClick={reset}><RotateCcw size={18}/></button></div><p className="control-hint">The field evolves from its initial temperature distribution.</p></div>
        <div className="control-group"><div className="control-label"><label htmlFor="diffusivity">Thermal diffusivity</label><strong>{alpha.toExponential(1)} m²/s</strong></div><input id="diffusivity" type="range" min="0.0002" max="0.002" step="0.0002" value={alpha} onChange={(event) => setAlpha(Number(event.target.value))}/><div className="range-labels"><span>Slower</span><span>Faster</span></div><p className="control-hint">Higher diffusivity smooths temperature differences more quickly.</p></div>
        <div className="control-group"><h3><SlidersHorizontal size={17}/> {level === "intuitive" ? "What to notice" : "Model settings"}</h3>
          {level === "intuitive" ? <p className="control-explanation">The bright central region spreads and fades as nearby colder regions warm. No heat leaves the insulated plate.</p> : <dl className="model-facts"><div><dt>Domain</dt><dd>1 × 1 m</dd></div><div><dt>Edges</dt><dd>Zero heat flux</dd></div><div><dt>Initial condition</dt><dd>Gaussian hot region</dd></div><div><dt>Heat source</dt><dd>None</dd></div></dl>}
          {level === "advanced" && <div className="advanced-stats"><div><span>Grid</span><strong>{WIDTH} × {HEIGHT}</strong></div><div><span>Stable time step</span><strong>{(stabilityLimit({alpha,dx:1/WIDTH,dy:1/HEIGHT})*.68).toFixed(3)} s</strong></div><div><span>Mean temperature</span><strong>{stats.mean.toFixed(2)} K</strong></div><div><span>Temperature range</span><strong>{stats.min.toFixed(1)}–{stats.max.toFixed(1)} K</strong></div></div>}
        </div>
        <div className="control-foot"><ThermometerSun size={17}/><span>Computed using an explicit finite-difference scheme. The visualization is not a prerecorded animation.</span></div>
      </aside>
    </div>
  </div>;
}
