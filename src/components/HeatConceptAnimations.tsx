"use client";

import { useState } from "react";
import { explicitCellUpdate, fourierFlux } from "@/lib/heat-concepts";

/** Interactive one-dimensional constitutive-law sketch; independent of the 2D plate. */
export function FourierFlowExplorer() {
  const [gradient, setGradient] = useState(-30);
  const [conductivity, setConductivity] = useState(.5);
  const flux = fourierFlux(conductivity, gradient);
  const temperature = (x: number) => 320 + gradient * x;
  return <div className="concept-visual" aria-label="Interactive Fourier law demonstration">
    <div className="concept-heading"><strong>Move the gradient. Reverse the heat flow.</strong><span>1D steady local demonstration · not the plate simulation</span></div>
    <svg className="concept-svg" viewBox="0 0 660 172" role="img" aria-label={`Temperature changes by ${gradient} kelvin per meter; conductive heat flux ${flux.toFixed(1)} watts per square meter`}>
      <defs><marker id="flux-head" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10Z" fill="#F8C08C"/></marker></defs>
      <path d="M65 132H610M65 20V132" stroke="#8198B2" fill="none"/>
      {[0,.25,.5,.75,1].map((p) => <g key={p}><path d={`M${65+p*545} 25V132`} stroke="#415570" strokeOpacity=".35"/><text x={65+p*545} y="152" textAnchor="middle" fill="#9BAEC6" fontSize="12">{p.toFixed(2)}</text></g>)}
      <path d={`M65 ${114-(temperature(0)-290)*1.65}L610 ${114-(temperature(1)-290)*1.65}`} stroke="#78C8E5" strokeWidth="4" fill="none" strokeLinecap="round"/>
      <text x="8" y="14" fill="#C9D8EA" fontSize="12">T / K</text><text x="611" y="166" fill="#C9D8EA" fontSize="12">x / m</text>
      {Math.abs(flux) > .1 && <path d={`M330 100H${330+Math.sign(flux)*Math.min(170,Math.abs(flux)*6)}`} stroke="#F8C08C" strokeWidth="6" markerEnd="url(#flux-head)"/>}
    </svg>
    <div className="concept-parameters"><label>Gradient ∂T/∂x <strong>{gradient} K/m</strong><input type="range" min="-40" max="40" step="5" value={gradient} onChange={e=>setGradient(Number(e.target.value))}/></label><label>Conductivity k <strong>{conductivity.toFixed(2)} W/(m·K)</strong><input type="range" min="0.1" max="2" step="0.1" value={conductivity} onChange={e=>setConductivity(Number(e.target.value))}/></label></div>
    <p className="concept-result">q″ = −k ∂T/∂x = <strong>{flux.toFixed(1)} W/m²</strong>. {gradient === 0 ? "No gradient means no conductive flux." : flux > 0 ? "Energy travels toward +x, from warmer to cooler material." : "Energy travels toward −x, from warmer to cooler material."}</p>
  </div>;
}

/** Reveal the conservative numerical stencil one transfer at a time. */
export function StencilExplorer() {
  const [stage, setStage] = useState(0);
  const center = 320, neighbors: [number, number, number, number] = [300, 300, 300, 300];
  const next = explicitCellUpdate(center, neighbors, .1, .1);
  return <div className="concept-visual"><div className="concept-heading"><strong>Follow one cell through a numerical time step.</strong><span>Explicit five-point stencil · insulated plate interior</span></div>
    <svg viewBox="0 0 660 240" className="concept-svg" role="img" aria-label={`Central cell starts at 320 kelvin, four neighboring cells at 300 kelvin, and updates to ${next.toFixed(1)} kelvin with r x and r y equal to 0.1`}>
      {[[1,0],[0,1],[1,1],[2,1],[1,2]].map(([x,y],i) => <g key={i}><rect x={203+x*85} y={10+y*73} width="77" height="66" rx="6" fill={i===2?stage===2?"#A75A52":"#B87549":"#23475A"} stroke={i===2?"#F3C79D":"#6B91AD"} strokeWidth="2"/><text x={241+x*85} y={48+y*73} textAnchor="middle" fill="#FFFFFF" fontWeight="600" fontSize="17">{i===2&&stage===2?next.toFixed(1):i===2?center:300} K</text></g>)}
      {stage>=1 && <g stroke="#F7D0A4" strokeWidth="2.6" strokeDasharray="5 4" fill="none"><path d="M326 81V96M326 162V151M275 121H283M369 121H361"/></g>}
      <text x="24" y="46" fill="#96B6CE" fontSize="14">Timestep n</text><text x="24" y="67" fill="#F7C69A" fontSize="21">{stage===2?"n + 1":"n"}</text>
    </svg>
    <div className="concept-steps" role="group" aria-label="Numerical stencil stages">{["Initial cells","Neighbor exchange","Updated center"].map((label,i)=><button key={label} type="button" className={stage===i?"selected":""} aria-pressed={stage===i} onClick={()=>setStage(i)}>{i+1}. {label}</button>)}</div>
    <p className="concept-result">{stage===0?"A hot cell (320 K) sits between four cooler cells (300 K).":stage===1?"Each colder neighbor removes a share of the central excess during one stable step; rₓ = rᵧ = 0.1.":`Tⁿ⁺¹ = (1 − 2rₓ − 2rᵧ)Tⁿ + rₓ(Tₗ+Tᵣ) + rᵧ(Tᵤ+Tᵈ) = ${next.toFixed(1)} K.`}</p>
  </div>;
}
