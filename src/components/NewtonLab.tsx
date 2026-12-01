"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowLeft, Pause, Play, RotateCcw, SkipForward } from "lucide-react";
import { advanceNewton, consumeElapsedStepBudget, formatTraceTimeTicks, newtonAcceleration, newtonEnergy, newtonForceBudget, newtonRecommendedStep, traceTimeWindow, type NewtonConfig, type NewtonState } from "../lib/newton";

type Scenario = "constant" | "damped" | "oscillator";
type Depth = "intuitive" | "applied" | "advanced";
type TracePoint = NewtonState & { kineticJ: number; springJ: number };

const scenarios: Record<Scenario, { label: string; caption: string; model: NewtonConfig; start: NewtonState }> = {
  constant: { label: "Uniform acceleration", caption: "A steady force changes velocity every second.", model: { massKg: 2, forceN: { x: 4, y: 1.5 }, dragKgPerS: 0, stiffnessNPerM: 0, dtS: 0.02 }, start: { timeS: 0, xM: -2, yM: -0.5, vxMps: 0.6, vyMps: 0 } },
  damped: { label: "Damped motion", caption: "A resisting force removes mechanical energy.", model: { massKg: 1, forceN: { x: 0, y: 0 }, dragKgPerS: 1.4, stiffnessNPerM: 0, dtS: 0.02 }, start: { timeS: 0, xM: -2, yM: -1, vxMps: 3.8, vyMps: 2.4 } },
  oscillator: { label: "Harmonic oscillator", caption: "An elastic force points back toward the origin.", model: { massKg: 1.5, forceN: { x: 0, y: 0 }, dragKgPerS: 0, stiffnessNPerM: 3, dtS: 0.02 }, start: { timeS: 0, xM: 2, yM: 0, vxMps: 0, vyMps: 2.1 } },
};

const trace = (state: NewtonState, model: NewtonConfig): TracePoint => {
  const energy = newtonEnergy(state, model);
  return { ...state, kineticJ: energy.kineticJ, springJ: energy.springJ };
};

function TracePlot({ title, unit, series, window }: { title: string; unit: string; series: { label: string; color: string; values: number[] }[]; window: {startS:number;endS:number} }) {
  const all=series.flatMap(s=>s.values);
  const min = Math.min(0,...all), max = Math.max(1,...all);
  const y = (v: number) => 151 - (v - min) / (max-min) * 118;
  const length = Math.max(2, ...series.map(s => s.values.length));
  const x = (index: number) => 48 + index / (length - 1) * 450;
  const timeTicks=formatTraceTimeTicks(window,Math.max(...series.map(s=>s.values.length)));
  return <section className="newton-scope"><div className="newton-scope-head"><strong>{title}</strong><span>{unit}</span></div><svg viewBox="0 0 520 185" role="img" aria-label={`${title} plotted from ${window.startS.toFixed(2)} to ${window.endS.toFixed(2)} seconds`}>
    {[0,.25,.5,.75,1].map(f => <g key={f}><path d={`M48 ${151-f*118}H498`} stroke="#344e59" strokeWidth="1"/><text x="42" y={155-f*118} textAnchor="end" fontSize="11" fill="#8fabb9">{(min+f*(max-min)).toFixed(max-min>100?0:1)}</text></g>)}
    {timeTicks.map((label,i)=><text key={i} x={48+(timeTicks.length===1?0:i/(timeTicks.length-1))*450} y="173" fontSize="11" fill="#93b4bf" textAnchor="middle">{label}</text>)}
    {series.map(item => <polyline key={item.label} points={item.values.map((value,index)=>`${x(index)},${y(value)}`).join(" ")} fill="none" stroke={item.color} strokeWidth="2.4" strokeLinejoin="round"/>)}
  </svg><div className="newton-scope-legend">{series.map(item=><span key={item.label}><i style={{background:item.color}}/>{item.label}</span>)}</div></section>;
}

function Trajectory({ history, state, model }: { history: TracePoint[]; state: NewtonState; model: NewtonConfig }) {
  const magnitude = Math.max(3, ...history.map(p => Math.max(Math.abs(p.xM), Math.abs(p.yM)*1.6)));
  const extentX = magnitude * 1.13, extentY = extentX * .60;
  const x = (v: number) => 340 + v / extentX * 294;
  const y = (v: number) => 208 - v / extentY * 170;
  const acceleration = newtonAcceleration(state, model);
  const netForce = {x:acceleration.x*model.massKg, y:acceleration.y*model.massKg};
  const sx=x(state.xM),sy=y(state.yM);
  const velocityLen = Math.hypot(state.vxMps,state.vyMps);
  const forceLen = Math.hypot(netForce.x,netForce.y);
  const arrow = (vx:number,vy:number,scale:number) => ({x:sx+vx*scale,y:sy-vy*scale});
  const vTip=arrow(state.vxMps,state.vyMps,velocityLen>0?Math.min(14,86/velocityLen):0);
  const fTip=arrow(netForce.x,netForce.y,forceLen>0?Math.min(18,76/forceLen):0);
  const path=history.map((p,i)=>`${i===0?"M":"L"}${x(p.xM).toFixed(1)} ${y(p.yM).toFixed(1)}`).join(" ");
  const xMarks=[-1,-.5,0,.5,1].map(f=>f*extentX);
  const yMarks=[-1,-.5,0,.5,1].map(f=>f*extentY);
  return <svg className="newton-trajectory" viewBox="0 0 680 420" role="img" aria-label={`Trajectory in metres. Position x ${state.xM.toFixed(2)} m, y ${state.yM.toFixed(2)} m. Velocity ${velocityLen.toFixed(2)} m/s, acceleration ${Math.hypot(acceleration.x,acceleration.y).toFixed(2)} m/s².`}>
    <defs><marker id="newton-velocity-tip" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0L10 5L0 10Z" fill="#75e0cc"/></marker><marker id="newton-force-tip" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0L10 5L0 10Z" fill="#f5b27c"/></marker></defs>
    {xMarks.map(v=><g key={`x${v}`}><path d={`M${x(v)} 18V380`} stroke="#25404f"/><text x={x(v)} y="401" fill="#8eabbc" textAnchor="middle" fontSize="11">{v.toFixed(1)}</text></g>)}
    {yMarks.map(v=><g key={`y${v}`}><path d={`M33 ${y(v)}H647`} stroke="#25404f"/><text x="24" y={y(v)+4} fill="#8eabbc" textAnchor="end" fontSize="11">{v.toFixed(1)}</text></g>)}
    <path d={`M33 ${y(0)}H647M${x(0)} 18V380`} stroke="#95b6c4" strokeOpacity=".6" strokeWidth="1.3"/>
    <path d={path} fill="none" stroke="#d5e9f1" strokeWidth="2.1" strokeLinejoin="round" strokeLinecap="round"/>
    <circle cx={x(history[0].xM)} cy={y(history[0].yM)} r="3" fill="#7a9cac"/>
    {forceLen>1e-8&&<path d={`M${sx} ${sy}L${fTip.x} ${fTip.y}`} stroke="#f5b27c" strokeWidth="3" markerEnd="url(#newton-force-tip)"/>}
    {velocityLen>1e-8&&<path d={`M${sx} ${sy}L${vTip.x} ${vTip.y}`} stroke="#75e0cc" strokeWidth="3" markerEnd="url(#newton-velocity-tip)"/>}
    <circle cx={sx} cy={sy} r="8" fill="#eef9f4" stroke="#0e2937" strokeWidth="3"/>
    <text x="644" y="415" fill="#a4c5d4" fontSize="12" textAnchor="end">x / m</text><text x="18" y="16" fill="#a4c5d4" fontSize="12">y / m</text>
    <g transform="translate(445 24)" fontSize="11"><path d="M0 3H21" stroke="#d5e9f1" strokeWidth="2.2"/><text x="28" y="7" fill="#a8c8d6">Trajectory</text><path d="M0 23H21" stroke="#75e0cc" strokeWidth="2.5"/><text x="28" y="27" fill="#a8c8d6">Velocity</text><path d="M0 43H21" stroke="#f5b27c" strokeWidth="2.5"/><text x="28" y="47" fill="#a8c8d6">Net force</text></g>
  </svg>;
}

export default function NewtonLab() {
  const [scenario,setScenario]=useState<Scenario>("constant");
  const [depth,setDepth]=useState<Depth>("applied");
  const [model,setModel]=useState<NewtonConfig>(scenarios.constant.model);
  const [state,setState]=useState<NewtonState>(scenarios.constant.start);
  const [history,setHistory]=useState<TracePoint[]>(()=>[trace(scenarios.constant.start,scenarios.constant.model)]);
  const [running,setRunning]=useState(false);
  const [speed,setSpeed]=useState(1);
  const stateRef=useRef(state);
  const modelRef=useRef(model);
  const pendingRef=useRef(0);
  modelRef.current=model;
  const start=scenarios[scenario].start;

  const reset=useCallback((nextModel:NewtonConfig, nextStart:NewtonState) => {
    setRunning(false);pendingRef.current=0;stateRef.current=nextStart;setState(nextStart);setHistory([trace(nextStart,nextModel)]);
  },[]);
  const selectScenario=(mode:Scenario)=>{setScenario(mode);const next=scenarios[mode];setModel(next.model);modelRef.current=next.model;reset(next.model,next.start);};
  const updateModel=(patch:Partial<NewtonConfig>)=>{
    const updated={...model,...patch,dtS:Math.min(.02,newtonRecommendedStep({...model,...patch})*.6)};
    setModel(updated);modelRef.current=updated;reset(updated,start);
  };
  const advance=useCallback((steps:number)=>{
    let next=stateRef.current;
    const active=modelRef.current;
    const points:TracePoint[]=[];
    for(let i=0;i<steps;i++) {next=advanceNewton(next,active);points.push(trace(next,active));}
    stateRef.current=next;setState(next);setHistory(previous=>[...previous,...points].slice(-600));
  },[]);
  useEffect(()=>{if(!running)return;
    let previousMs=performance.now();
    const id=window.setInterval(()=>{
      const currentMs=performance.now();
      const elapsedS=Math.min(.2,Math.max(0,(currentMs-previousMs)/1000));
      previousMs=currentMs;
      const budget=consumeElapsedStepBudget(pendingRef.current,elapsedS,modelRef.current.dtS,speed);
      pendingRef.current=budget.remainderS;
      if(budget.steps)advance(budget.steps);
    },35);
    return()=>window.clearInterval(id);
  },[running,advance,speed]);

  const acceleration=newtonAcceleration(state,model);
  const forces=newtonForceBudget(state,model);
  const force=forces.netN;
  const energy=newtonEnergy(state,model);
  const speedMps=Math.hypot(state.vxMps,state.vyMps);
  const conserved=model.dragKgPerS===0&&model.forceN.x===0&&model.forceN.y===0;
  const modelNote=conserved ? "With no drag or external work, kinetic + spring energy is approximately conserved; RK4 introduces numerical drift." : "Applied force can do work and viscous drag dissipates energy. Kinetic + spring energy is not a conserved quantity here.";

  return <main className="newton-lab" aria-label="Newton's Second Law scientific laboratory">
    <header className="newton-topbar"><div className="newton-top-title"><Link href="/" aria-label="Return to equation library"><ArrowLeft size={17}/></Link><div><h1>Newton’s Second Law</h1><p>Two-dimensional point-mass dynamics · F = ma</p></div></div><div className="newton-top-right"><span className={running?"newton-indicator active":"newton-indicator"}/>{running?"SIMULATING":"PAUSED"}<Link href="/equations/heat-equation/lab">Heat laboratory ↗</Link></div></header>
    <div className="newton-grid">
      <aside className="newton-rail"><div className="newton-label">EXPERIMENTS</div>{(Object.keys(scenarios) as Scenario[]).map(key=><button type="button" className={scenario===key?"active":""} aria-pressed={scenario===key} key={key} onClick={()=>selectScenario(key)}><strong>{scenarios[key].label}</strong><small>{scenarios[key].caption}</small></button>)}<p>Each preset resets time, trajectory and measurements.</p><div className="newton-rail-note"><strong>Model boundary</strong><span>Unbounded inertial 2D space · no contacts, floor, or constraints.</span></div></aside>
      <section className="newton-main"><div className="newton-frame-heading"><span>TRAJECTORY / COMPUTED STATE</span><span>2D CARTESIAN · METRES</span></div><div className="newton-viewport"><Trajectory history={history} state={state} model={model}/><div className="newton-big-readout"><span>POSITION · m</span><strong>({state.xM.toFixed(2)}, {state.yM.toFixed(2)})</strong><small>Trajectory in metres</small></div></div><div className="newton-frame-caption"><span><i className="newton-vector-mark"/> Cyan = velocity · amber = net force · arrows scaled for visibility</span><span>t = {state.timeS.toFixed(2)} s</span></div></section>
      <aside className="newton-inspector"><div className="newton-panel-title">MODEL / PARAMETERS</div><div className="newton-param-scroll"><label className="newton-control">Learning depth<select value={depth} onChange={event=>setDepth(event.target.value as Depth)}><option value="intuitive">Intuitive</option><option value="applied">Applied</option><option value="advanced">Advanced</option></select></label>
        {depth!=="intuitive"&&<><label className="newton-control">Mass <b>{model.massKg.toFixed(2)} kg</b><input type="range" min="0.5" max="5" step="0.25" value={model.massKg} onChange={event=>updateModel({massKg:Number(event.target.value)})}/></label><label className="newton-control">Applied Fₓ <b>{model.forceN.x.toFixed(2)} N</b><input type="range" min="-8" max="8" step="0.5" value={model.forceN.x} onChange={event=>updateModel({forceN:{...model.forceN,x:Number(event.target.value)}})}/></label><label className="newton-control">Applied Fᵧ <b>{model.forceN.y.toFixed(2)} N</b><input type="range" min="-8" max="8" step="0.5" value={model.forceN.y} onChange={event=>updateModel({forceN:{...model.forceN,y:Number(event.target.value)}})}/></label><label className="newton-control">Linear drag <b>{model.dragKgPerS.toFixed(2)} kg/s</b><input type="range" min="0" max="3" step="0.1" value={model.dragKgPerS} onChange={event=>updateModel({dragKgPerS:Number(event.target.value)})}/></label><label className="newton-control">Spring stiffness <b>{model.stiffnessNPerM.toFixed(2)} N/m</b><input type="range" min="0" max="8" step="0.25" value={model.stiffnessNPerM} onChange={event=>updateModel({stiffnessNPerM:Number(event.target.value)})}/></label></>}
        <div className="newton-equation"><span>GOVERNING SYSTEM</span><strong>m dv/dt = F₀ − b v − k r</strong><strong>dr/dt = v</strong><small>Isotropic mass, linear resistance and origin-anchored spring.</small></div>
        {depth==="advanced"&&<div className="newton-model-diagnostics"><div><span>Integrator</span><strong>Classical RK4</strong></div><div><span>Δt</span><strong>{model.dtS.toExponential(2)} s</strong></div><div><span>Guidance bound</span><strong>{newtonRecommendedStep(model).toExponential(2)} s</strong></div><div><span>aₓ, aᵧ</span><strong>{acceleration.x.toFixed(2)}, {acceleration.y.toFixed(2)} m/s²</strong></div>{([ ["Applied force",forces.appliedN], ["Drag force",forces.dragN], ["Spring force",forces.springN], ["Net force",forces.netN] ] as const).map(([name,value])=><div key={name}><span>{name} · x, y</span><strong>{value.x.toFixed(2)}, {value.y.toFixed(2)} N</strong></div>)}</div>}
        <p className="newton-model-note">{modelNote}</p>
      </div></aside>
      <section className="newton-scopes"><TracePlot title="VELOCITY HISTORY" unit="Velocity / m/s" window={traceTimeWindow(history)} series={[{label:"vₓ",color:"#75e0cc",values:history.map(p=>p.vxMps)},{label:"vᵧ",color:"#d6b3ee",values:history.map(p=>p.vyMps)}]}/><TracePlot title="MECHANICAL ENERGY" unit="Energy / J" window={traceTimeWindow(history)} series={[{label:"Kinetic",color:"#f5b27c",values:history.map(p=>p.kineticJ)},{label:"Spring",color:"#a1a0e9",values:history.map(p=>p.springJ)},{label:"Total",color:"#75e0cc",values:history.map(p=>p.kineticJ+p.springJ)}]}/></section>
    </div>
    <footer className="newton-bottom"><div className="newton-playback"><button type="button" className="newton-play" onClick={()=>setRunning(v=>!v)}>{running?<Pause size={15}/>:<Play size={15}/>} {running?"Pause":"Run"}</button><button type="button" title="Advance one integration step" aria-label="Advance one integration step" onClick={()=>{setRunning(false);advance(1);}}><SkipForward size={15}/></button><button type="button" title="Reset simulation" aria-label="Reset simulation" onClick={()=>reset(model,start)}><RotateCcw size={15}/></button><label>Speed <select aria-label="Playback speed" value={speed} onChange={event=>setSpeed(Number(event.target.value))}><option value={1}>1×</option><option value={2}>2×</option><option value={4}>4×</option></select></label></div><div className="newton-diagnostics"><span>TIME <b>{state.timeS.toFixed(3)} s</b></span><span>SPEED <b>{speedMps.toFixed(2)} m/s</b></span><span>ACCEL. <b>{Math.hypot(acceleration.x,acceleration.y).toFixed(2)} m/s²</b></span><span>ENERGY <b>{energy.totalJ.toFixed(2)} J</b></span></div></footer>
  </main>;
}
