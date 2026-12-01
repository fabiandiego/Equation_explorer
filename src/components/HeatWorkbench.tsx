"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowLeft, Pause, Play, RotateCcw, SkipForward } from "lucide-react";
import { advanceHeat, createGaussianField, fieldStats, stabilityLimit } from "@/lib/heat";
import { advanceRadial, createRadialField, radialGradient, radialStabilityLimit, radialStats, type RadialConfig } from "@/lib/radial-heat";
import type { LearningLevel } from "./HeatLab";

type Geometry = "plate" | "cylinder" | "sphere";
type Boundary = "insulated" | "fixed";
type Preset = "core" | "uniform" | "shell";
type Snapshot = { time: number; center: number; surface: number; mean: number };
const N = 64;
const PLATE_N = 41;
const AMBIENT = 293;
const PEAK = 373;
const COLORS = ["#173d61", "#237b9d", "#46b8ae", "#e4be75", "#f18b56", "#f05d42"];

function color(value: number, peak: number) {
  const fraction = Math.max(0, Math.min(0.99999, (value - AMBIENT) / Math.max(1, peak - AMBIENT)));
  return COLORS[Math.floor(fraction * COLORS.length)];
}

function radialSettings(geometry: Exclude<Geometry, "plate">, boundary: Boundary, alpha: number, radius: number): RadialConfig {
  return { geometry, boundary, alpha, radius, cells: N, boundaryK: AMBIENT, dt: 0 };
}

function initial(geometry: Geometry, boundary: Boundary, preset: Preset, peak: number, alpha: number, radius: number): Float64Array {
  if (geometry === "plate") {
    return createGaussianField(PLATE_N, PLATE_N, { peakK: peak, ambientK: AMBIENT, sigma: preset === "uniform" ? 0.7 : preset === "shell" ? 0.17 : 0.12, centerX: preset === "shell" ? 0.72 : 0.5 });
  }
  const settings = radialSettings(geometry, boundary, alpha, radius);
  if (preset === "uniform") return new Float64Array(N).fill(peak);
  if (preset === "shell") return Float64Array.from({ length: N }, (_, i) => AMBIENT + (peak - AMBIENT) * Math.exp(-(((((i + .5) / N - .72) / .12) ** 2))));
  return createRadialField(settings, peak, AMBIENT);
}

function LinePlot({ title, unit, series, marker, onMarker, annotations, horizontal = "position" }: {
  title: string; unit: string; series: { name: string; color: string; values: number[] }[]; marker?: number;
  onMarker?: (index: number) => void; annotations: string; horizontal?: "position" | "time";
}) {
  const all = series.flatMap(s => s.values);
  const isGradient = unit.includes("K/m");
  const min = isGradient ? Math.min(0,...all) : Math.min(AMBIENT,...all);
  const max = isGradient ? Math.max(1,...all) : Math.max(PEAK,...all);
  const span = max - min || 1;
  const length = Math.max(2, ...series.map(s => s.values.length));
  const x = (i: number) => 46 + i / (length - 1) * 484;
  const y = (v: number) => 180 - (v - min) / span * 146;
  return <section className="work-scope"><div className="work-scope-head"><strong>{title}</strong><span>{unit}</span></div>
    <svg viewBox="0 0 550 215" role="img" aria-label={`${title}. ${annotations}`} onPointerDown={event => {
      if (!onMarker) return;
      const bounds = event.currentTarget.getBoundingClientRect();
      onMarker(Math.round(Math.max(0, Math.min(1, (event.clientX - bounds.left) / bounds.width - 46 / 550)) * (length - 1) * 550 / 484));
    }}>
      {[0,.25,.5,.75,1].map(f => <g key={f}><path d={`M46 ${180-f*146}H530`} stroke="#34445a" strokeWidth="1"/><text x="38" y={184-f*146} textAnchor="end" fontSize="12" fill="#8fa6ba">{(min+f*span).toFixed(0)}</text></g>)}
      {[0,.25,.5,.75,1].map(f => <g key={f}><path d={`M${46+f*484} 34V180`} stroke="#263b50"/><text x={46+f*484} y="198" textAnchor="middle" fontSize="11" fill="#8fa6ba">{horizontal==="time"?`${Math.round(f*100)}% t`:`${Math.round(f*100)}% R`}</text></g>)}
      {series.map(s => <polyline key={s.name} fill="none" stroke={s.color} strokeWidth="2.5" strokeLinejoin="round" points={s.values.map((v,i)=>`${x(i)},${y(v)}`).join(" ")}/>)}
      {marker !== undefined && <path d={`M${x(marker)} 34V180`} stroke="#f7eee2" strokeDasharray="4 4"/>}
    </svg><div className="work-legend">{series.map(s => <span key={s.name}><i style={{ background: s.color }}/>{s.name}</span>)}</div></section>;
}

function GeometryView({ geometry, field, peak, angle, probe }: { geometry: Geometry; field: Float64Array; peak: number; angle: number; probe: number }) {
  if (geometry === "plate") return <svg className="work-geometry" viewBox="0 0 540 385" role="img" aria-label="Computed 2D temperature distribution on an insulated square plate">
    <g transform="translate(77 16)">{Array.from({length:PLATE_N*PLATE_N}, (_,i)=> <rect key={i} x={i%PLATE_N*9.5} y={Math.floor(i/PLATE_N)*8.5} width="9.6" height="8.6" fill={color(field[i],peak)}/>)}<rect width="389.5" height="348.5" fill="none" stroke="#e9f1fb" strokeWidth="1.5"/></g><text x="78" y="380" fill="#a8bfd0" fontSize="12">x = 0 m</text><text x="425" y="380" fill="#a8bfd0" fontSize="12">1 m</text>
  </svg>;
  const rings = Array.from({length:28},(_,j)=> { const index = Math.min(field.length-1,Math.floor((27-j)/28*field.length)); return { j, fill: color(field[index],peak) }; });
  const offset = Math.sin(angle*Math.PI/180)*42;
  if (geometry === "sphere") return <svg className="work-geometry" viewBox="0 0 540 385" role="img" aria-label="Sectioned sphere showing the computed one-dimensional radial temperature field as concentric volumetric shells">
    <defs><clipPath id="sphere-section"><path d="M270 34 A166 166 0 1 1 269.9 34 L270 200 Z"/></clipPath></defs>
    <g clipPath="url(#sphere-section)">{rings.map(({j,fill})=><circle key={j} cx={270+offset*.12} cy="200" r={166-j*5.8} fill={fill}/>)}</g>
    <path d="M270 34 A166 166 0 1 1 269.9 34 L270 200 Z" stroke="#c2d5e0" strokeWidth="1.4" fill="none"/><path d="M270 200L270 34M270 200L435 200" stroke="#eff2f5" strokeDasharray="5 5" fill="none"/><circle cx="270" cy="200" r="3" fill="#fff"/><text x="279" y="212" fill="#f4f3e8" fontSize="13">r = 0</text><text x="440" y="215" fill="#a8bfd0" fontSize="12">R</text>
    <path d={`M270 200L${270+Math.cos(angle*Math.PI/180)*probe*166} ${200-Math.sin(angle*Math.PI/180)*probe*166}`} stroke="#fff" strokeWidth="1.3" strokeDasharray="3 4"/>
  </svg>;
  return <svg className="work-geometry" viewBox="0 0 540 385" role="img" aria-label="Cutaway perspective of a long cylinder colored by its simulated one-dimensional radial temperature profile">
    <defs><clipPath id="cylinder-clip"><path d="M105 105A165 57 0 0 1 435 105V275A165 57 0 0 1 105 275Z"/></clipPath></defs>
    <g clipPath="url(#cylinder-clip)"><rect x="105" y="105" width="330" height="172" fill={color(field[N-1],peak)}/>{rings.map(({j,fill}) => <ellipse key={j} cx={270+offset*.15} cy="105" rx={165-j*5.7} ry={57-j*1.95} fill={fill}/>)}<path d="M105 105V275M435 105V275" stroke="#f4f4f6" strokeOpacity=".7"/></g>
    <ellipse cx="270" cy="105" rx="165" ry="57" stroke="#d7e8f4" strokeWidth="1.5" fill="none"/><path d="M105 275A165 57 0 0 0 435 275" stroke="#d7e8f4" fill="none"/><path d="M270 105L435 105" stroke="#fff" strokeDasharray="5 5"/><text x="277" y="98" fontSize="12" fill="#fff">r = 0</text><text x="445" y="110" fontSize="12" fill="#bdd4e5">R</text>
    <text x="270" y="360" textAnchor="middle" fill="#a8bfd0" fontSize="12">Axially uniform · end effects neglected</text>
  </svg>;
}

export default function HeatWorkbench() {
  const [geometry, setGeometry] = useState<Geometry>("cylinder");
  const [boundary, setBoundary] = useState<Boundary>("insulated");
  const [level, setLevel] = useState<LearningLevel>("applied");
  const [preset, setPreset] = useState<Preset>("core");
  const [alpha, setAlpha] = useState(1e-5);
  const [radius, setRadius] = useState(.1);
  const [peak, setPeak] = useState(PEAK);
  const [speed, setSpeed] = useState(1);
  const [probe, setProbe] = useState(.5);
  const [angle, setAngle] = useState(45);
  const [tab, setTab] = useState<"scopes"|"parameters">("scopes");
  const [running, setRunning] = useState(false);
  const [time, setTime] = useState(0);
  const [field, setField] = useState(() => initial("cylinder", "insulated", "core", PEAK, 1e-5, .1));
  const [history, setHistory] = useState<Snapshot[]>([]);
  const fieldRef = useRef(field), timeRef = useRef(0);
  const settingsRef = useRef({ geometry, boundary, alpha, radius, speed });
  settingsRef.current = { geometry, boundary, alpha, radius, speed };

  const summarize = useCallback((values: Float64Array, mode: Geometry, edge: Boundary, diffusivity: number, r: number) => {
    if (mode === "plate") {
      const stats = fieldStats(values);
      return { center: values[Math.floor(PLATE_N/2)*PLATE_N+Math.floor(PLATE_N/2)], surface: values[Math.floor(PLATE_N/2)*PLATE_N+PLATE_N-1], mean: stats.mean };
    }
    const stats = radialStats(values, radialSettings(mode,edge,diffusivity,r));
    return { center: stats.center, surface: stats.surface, mean: stats.mean };
  }, []);

  const reset = useCallback((next: { geometry: Geometry; boundary: Boundary; preset: Preset; alpha: number; radius: number; peak: number }) => {
    setRunning(false);
    const values = initial(next.geometry,next.boundary,next.preset,next.peak,next.alpha,next.radius);
    fieldRef.current = values; timeRef.current = 0;
    setField(values); setTime(0);
    setHistory([{ time:0,...summarize(values,next.geometry,next.boundary,next.alpha,next.radius) }]);
  },[summarize]);

  const update = (patch: Partial<{geometry:Geometry;boundary:Boundary;preset:Preset;alpha:number;radius:number;peak:number}>) => {
    const next = {geometry,boundary,preset,alpha,radius,peak,...patch};
    if (patch.geometry !== undefined) setGeometry(patch.geometry);
    if (patch.boundary !== undefined) setBoundary(patch.boundary);
    if (patch.preset !== undefined) setPreset(patch.preset);
    if (patch.alpha !== undefined) setAlpha(patch.alpha);
    if (patch.radius !== undefined) setRadius(patch.radius);
    if (patch.peak !== undefined) setPeak(patch.peak);
    reset(next);
  };

  const advance = useCallback((count: number) => {
    const {geometry:mode,boundary:edge,alpha:diffusivity,radius:r} = settingsRef.current;
    const radial = mode === "plate" ? null : radialSettings(mode,edge,diffusivity,r);
    const step = radial ? radialStabilityLimit(radial)*.65 : stabilityLimit({alpha:diffusivity,dx:1/PLATE_N,dy:1/PLATE_N})*.65;
    if (radial) radial.dt = step;
    let values = fieldRef.current;
    for (let i=0;i<count;i++) values = radial ? advanceRadial(values,radial) : advanceHeat(values,{width:PLATE_N,height:PLATE_N,dx:1/PLATE_N,dy:1/PLATE_N,alpha:diffusivity,dt:step});
    fieldRef.current = values; timeRef.current += count*step;
    setField(values); setTime(timeRef.current);
    const point = {time:timeRef.current,...summarize(values,mode,edge,diffusivity,r)};
    setHistory(previous=>[...previous.slice(-199),point]);
  },[summarize]);

  useEffect(() => { if (!running) return; const timer = window.setInterval(()=>advance(8*settingsRef.current.speed),90); return ()=>window.clearInterval(timer); },[running,advance]);
  const stats = summarize(field,geometry,boundary,alpha,radius);
  const radial = geometry === "plate" ? null : radialSettings(geometry,boundary,alpha,radius);
  const gradient = radial ? radialGradient(field,radial) : Float64Array.from({length:PLATE_N},(_,i)=> i===0||i===PLATE_N-1 ? 0 : (field[Math.floor(PLATE_N/2)*PLATE_N+i+1]-field[Math.floor(PLATE_N/2)*PLATE_N+i-1])*PLATE_N/2);
  const profile = geometry === "plate" ? Array.from({length:PLATE_N},(_,i)=>field[Math.floor(PLATE_N/2)*PLATE_N+i]) : Array.from(field);
  const probeIndex = Math.min(profile.length-1,Math.round(probe*(profile.length-1)));
  const flux = Array.from(gradient, v=>-v);
  const elapsed = history.length ? history : [{time:0,...stats}];
  const historyPlot = (key:keyof Pick<Snapshot,"center"|"surface"|"mean">) => elapsed.map(p=>p[key]);
  const dr = geometry === "plate" ? 1/PLATE_N : radius/N;
  const numericalDt = radial ? radialStabilityLimit(radial)*.65 : stabilityLimit({alpha,dx:dr,dy:dr})*.65;
  return <main className="workbench" aria-label="Transient heat conduction workstation">
    <div className="work-topbar"><div className="work-title"><Link href="/equations/heat-equation" aria-label="Return to Heat Equation lesson"><ArrowLeft size={17}/></Link><div><strong>HEAT / TRANSIENT CONDUCTION</strong><span>Equation Explorer · Numerical Laboratory</span></div></div><div className="work-nav"><span className="work-live"><i className={running?"running":""}/>{running?"RUNNING":"PAUSED"}</span><Link href="/equations/heat-equation">Learn ↗</Link></div></div>
    <div className="work-grid">
      <aside className="work-rail"><span className="work-eyebrow">01 / DOMAIN</span>{(["plate","cylinder","sphere"] as const).map(mode=><button type="button" className={`work-geometry-choice ${mode===geometry?"active":""}`} key={mode} aria-pressed={mode===geometry} onClick={()=>update({geometry:mode})}><b>{mode==="plate"?"▦":mode==="cylinder"?"◉":"◕"}</b><span>{mode==="plate"?"2D plate":mode==="cylinder"?"Cylinder":"Sphere"}<small>{mode==="plate"?"Cartesian · 2D":mode==="cylinder"?"Radial · d = 2":"Radial · d = 3"}</small></span></button>)}<div className="work-rail-divider"/><span className="work-eyebrow">02 / INITIAL STATE</span>{(["core","shell","uniform"] as const).map(mode=><button type="button" className={`work-preset ${mode===preset?"active":""}`} key={mode} onClick={()=>update({preset:mode})} aria-pressed={mode===preset}>{mode==="core"?"Central hotspot":mode==="shell"?"Outer annulus":"Uniform hot body"}</button>)}<div className="work-rail-note">Presets restart simulated time and clear plots.</div></aside>
      <section className="work-main"><div className="work-viewport-head"><span><b>FIELD VIEW</b> / {geometry === "plate" ? "T(x, y, t)" : "T(r, t)"}</span><span>{geometry === "plate" ? "2D CARTESIAN" : "1D RADIAL → 3D CUTAWAY"}</span></div><div className="work-viewport"><GeometryView geometry={geometry} field={field} peak={peak} angle={angle} probe={probe}/><div className="work-overlay-left"><span>THERMAL FIELD</span><strong>{stats.center.toFixed(2)} K</strong><small>Centre temperature</small></div><div className="work-overlay-right">{geometry==="plate"?"1.00 × 1.00 m":`R = ${radius.toFixed(3)} m`}<br/>{geometry==="plate"?"Insulated edges":boundary==="insulated"?"Adiabatic boundary":"Fixed surface · 293 K"}</div></div><div className="work-scale"><span>293 K</span><div/><span>{peak} K</span></div><div className="work-camera"><span>{geometry==="plate"?"Computed Cartesian field · no interpolation of the physics":"Radial PDE solution mapped onto a cutaway (not a 3D PDE simulation)"}</span>{geometry!=="plate"&&<label>View angle <input aria-label="View angle" type="range" min="0" max="90" value={angle} onChange={event=>setAngle(Number(event.target.value))}/>{angle}°</label>}</div></section>
      <aside className={`work-inspector ${tab!=="parameters"?"mobile-hidden":""}`}><div className="work-panel-heading"><strong>PARAMETERS</strong><span>MODEL / INPUT</span></div><div className="work-inspector-inner"><label className="work-field">Academic level<select value={level} onChange={event=>setLevel(event.target.value as LearningLevel)}><option value="intuitive">Intuitive</option><option value="applied">Applied</option><option value="advanced">Advanced</option></select></label>
        {geometry!=="plate"&&<fieldset className="work-boundary"><legend>Outer boundary</legend><label><input type="radio" name="boundary" checked={boundary==="insulated"} onChange={()=>update({boundary:"insulated"})}/> Insulated · ∂T/∂r = 0</label><label><input type="radio" name="boundary" checked={boundary==="fixed"} onChange={()=>update({boundary:"fixed"})}/> Fixed · T(R) = 293 K</label></fieldset>}
        {level!=="intuitive"&&<><label className="work-field">Thermal diffusivity <strong>{alpha.toExponential(2)} m²/s</strong><input type="range" min="0.000002" max="0.00005" step="0.000002" value={alpha} onChange={event=>update({alpha:Number(event.target.value)})}/></label>{geometry!=="plate"&&<label className="work-field">Radius <strong>{radius.toFixed(3)} m</strong><input type="range" min="0.04" max="0.2" step="0.01" value={radius} onChange={event=>update({radius:Number(event.target.value)})}/></label>}<label className="work-field">Initial peak <strong>{peak} K</strong><input type="range" min="323" max="423" step="10" value={peak} onChange={event=>update({peak:Number(event.target.value)})}/></label></>}
        <div className="work-formula"><span>GOVERNING EQUATION</span><strong>{geometry==="plate"?"∂ₜT = α(∂ₓₓT + ∂ᵧᵧT)":`∂ₜT = α r${geometry==="sphere"?"⁻²":"⁻¹"} ∂ᵣ(r${geometry==="sphere"?"²":""} ∂ᵣT)`}</strong><small>Source-free, isotropic, constant properties.</small></div>
        {level==="advanced"&&<dl className="work-metrics"><div><dt>Discretization</dt><dd>{geometry==="plate"?`${PLATE_N}² cells`:`${N} radial shells`}</dd></div><div><dt>Stable Δt</dt><dd>{numericalDt.toExponential(2)} s</dd></div><div><dt>Solver</dt><dd>Explicit FV / Euler</dd></div><div><dt>Fourier number</dt><dd>{(alpha*numericalDt/dr**2).toFixed(3)}</dd></div></dl>}
        <p className="work-explanation">{boundary==="fixed"&&geometry!=="plate"?"The 293 K surface acts as a thermal reservoir; the body's mean temperature is not conserved.":"Insulation prevents heat from leaving. Diffusion smooths temperature gradients while conserving the volume-weighted mean."}</p>
      </div></aside>
      <div className="work-mobile-tabs" role="group" aria-label="Mobile panels"><button aria-pressed={tab==="scopes"} onClick={()=>setTab("scopes")}>Scopes</button><button aria-pressed={tab==="parameters"} onClick={()=>setTab("parameters")}>Parameters</button></div>
      <section className={`work-scopes ${tab!=="scopes"?"mobile-hidden":""}`}><div className="work-scope-grid"><LinePlot title="TEMPERATURE PROFILE" unit="T / K" annotations={`Probe ${profile[probeIndex].toFixed(2)} K`} series={[{name:"Temperature",color:"#f4af73",values:profile}]} marker={probeIndex} onMarker={index=>setProbe(index/(profile.length-1))}/><LinePlot title={geometry==="plate"?"MIDLINE GRADIENT":"RADIAL GRADIENT"} unit="−∂T/∂r · K/m" annotations={`Gradient ${flux[probeIndex].toFixed(1)} kelvin per metre`} series={[{name:"−∂T/∂r",color:"#6cd4cb",values:flux}]} marker={probeIndex} onMarker={index=>setProbe(index/(profile.length-1))}/><LinePlot title={`THERMAL HISTORY · ${time.toFixed(2)} s`} unit="T / K" annotations="Centre, surface and mean histories" horizontal="time" series={[{name:"Centre",color:"#f4af73",values:historyPlot("center")},{name:"Surface",color:"#a1a0e9",values:historyPlot("surface")},{name:"Mean",color:"#6cd4cb",values:historyPlot("mean")}]} /></div></section>
    </div>
    <div className="work-bottom"><div className="work-transport"><button className="work-play" onClick={()=>setRunning(!running)}>{running?<Pause size={15}/>:<Play size={15}/>} {running?"Pause":"Run"}</button><button aria-label="Advance one stable time step" title="Single numerical time step" onClick={()=>{setRunning(false);advance(1);}}><SkipForward size={15}/></button><button aria-label="Reset experiment" title="Reset" onClick={()=>reset({geometry,boundary,preset,alpha,radius,peak})}><RotateCcw size={15}/></button><label>Speed <select value={speed} onChange={event=>setSpeed(Number(event.target.value))}><option value={1}>1×</option><option value={2}>2×</option><option value={4}>4×</option></select></label></div><div className="work-bottom-stats"><span>TIME <b>{time.toFixed(3)} s</b></span><span>PROBE <b>{(probe*(geometry==="plate"?1:radius)).toFixed(3)} m · {profile[probeIndex].toFixed(2)} K</b></span><span>MEAN <b>{stats.mean.toFixed(2)} K</b></span><span>Δt <b>{numericalDt.toExponential(2)} s</b></span></div></div>
  </main>;
}
