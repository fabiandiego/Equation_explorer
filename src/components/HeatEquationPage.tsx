"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowDown, BookOpen, MoveUpRight } from "lucide-react";
import HeatLab, { type LearningLevel } from "./HeatLab";
import MathFormula from "./MathFormula";

const levelContent: Record<LearningLevel, { heading: string; explanation: string; insight: string }> = {
  intuitive: {
    heading: "A hot spot doesn't stay hot forever.",
    explanation: "Imagine a thin metal plate. One region is warm, the rest is cool. Over time the sharp difference softens: energy flows from warmer areas toward cooler neighbors. The temperature field becomes more even, even though the plate keeps its total thermal energy in this insulated model.",
    insight: "Watch the tall temperature peak flatten. The curve's shape tells us where temperatures will change next.",
  },
  applied: {
    heading: "Temperature evolves with spatial curvature.",
    explanation: "For homogeneous isotropic conduction with constant material properties and no internal source, energy conservation combined with Fourier's law yields ∂T/∂t = α∇²T. The Laplacian measures the sum of second spatial derivatives and controls the local temperature rate of change.",
    insight: "Change α to compare diffusion time scales. The zero-flux boundaries conserve the discrete field average in this numerical model.",
  },
  advanced: {
    heading: "From a conservation law to a discrete evolution.",
    explanation: "With constant ρ, cₚ and k, the local balance ρcₚ∂T/∂t = ∇·(k∇T) reduces to the heat equation. This prototype uses a cell-centered conservative stencil, explicit Euler integration and zero normal flux at the boundaries. Its stable time step is limited by Δt ≤ [2α(Δx⁻² + Δy⁻²)]⁻¹.",
    insight: "Inspect the numerical step size and mean temperature. The full product will add convergence studies and benchmark comparisons.",
  },
};

export default function HeatEquationPage() {
  const [level, setLevel] = useState<LearningLevel>("intuitive");
  const content = levelContent[level];
  return <main className="heat-page">
    <section className="heat-hero page-container"><div className="breadcrumb"><Link href="/"><ArrowLeft size={15}/> All equations</Link><span>/</span><span>Thermodynamics</span></div>
      <div className="heat-hero-grid"><div><p className="heat-category">Thermodynamics · Diffusion</p><h1>Watch <em>heat</em> find its way.</h1><p className="heat-lead">A living experiment in how differences disappear. Begin with a warm spot, press play, and follow the mathematics as temperature spreads.</p><a className="primary-button" href="#laboratory">Explore the plate <ArrowDown size={17}/></a></div>
        <div className="math-scene" aria-label="Mathematical temperature profiles show diffusion over time"><svg viewBox="0 0 560 355" role="img" aria-label="Three temperature curves: a sharp peak, a wider peak, and a flatter profile">
          <g stroke="#a5b7d0" strokeOpacity=".18" fill="none"><path d="M35 295H530M35 230H530M35 165H530M35 100H530M75 50V305M170 50V305M265 50V305M360 50V305M455 50V305"/></g>
          <path d="M35 45V305H533" fill="none" stroke="#bcc8da" strokeOpacity=".65"/>
          <path className="curve curve-one" d="M37 293 C163 292 200 288 240 197 C258 137 266 62 281 58 C296 62 304 137 322 197 C362 288 405 292 532 293" fill="none" stroke="#ffd5a0" strokeWidth="3.5"/>
          <path className="curve curve-two" d="M37 293 C147 292 197 268 229 232 C257 203 280 181 310 205 C350 264 410 291 532 293" fill="none" stroke="#fa976b" strokeWidth="3"/>
          <path className="curve curve-three" d="M37 290 C130 281 190 264 255 260 C330 254 376 264 441 284 C470 290 500 292 532 293" fill="none" stroke="#e86f76" strokeOpacity=".75" strokeWidth="3"/>
          <text x="49" y="40" fill="#c0ccdd" fontSize="16">T</text><text x="515" y="330" fill="#c0ccdd" fontSize="16">x</text><text x="355" y="85" fill="#ffdbad" fontSize="16">time →</text>
        </svg><div className="scene-caption">The shape of heat, changing with time</div></div>
      </div>
    </section>

    <div className="page-container content-area"><div className="level-bar"><span><BookOpen size={17}/> Choose your depth <small>· The same experiment, three ways to explore</small></span><div className="level-options" role="group" aria-label="Academic level">{(["intuitive","applied","advanced"] as const).map((key) => <button key={key} className={level===key?"selected":""} type="button" aria-pressed={level===key} onClick={()=>setLevel(key)}>{key[0].toUpperCase()+key.slice(1)}</button>)}</div></div>
      <HeatLab level={level}/>
      <section className="explanation-intro"><div><span className="section-kicker">The idea</span><h2>{content.heading}</h2><p>{content.explanation}</p><div className="insight-note"><span>Observe</span>{content.insight}</div></div><div className="equation-display"><div className="equation-display-label">Governing equation</div><div className="large-equation"><MathFormula latex={String.raw`\frac{\partial T}{\partial t}=\alpha\nabla^2 T`} /></div><div className="equation-caption">Time change = diffusivity × spatial curvature</div><div className="equation-details"><span>α — thermal diffusivity (m²/s)</span><span>T — temperature (K)</span></div></div></section>
      <section className="below-lab"><div><span className="section-kicker">Behind the model</span><h2>What the simulation assumes.</h2><p>This first computational prototype represents a homogeneous, isotropic, thin plate with constant thermal diffusivity, a prescribed initial warm region, insulated edges, and no ongoing heat generation. The numerical model is deliberately limited to make each assumption inspectable.</p></div><div className="coming-next"><span>Next in the laboratory</span><h3>Cinematic mathematical explanations</h3><p>Manim-rendered equation transformations and narrated conceptual sequences are planned as the complementary teaching layer. They are not yet available in this prototype.</p><a href="https://github.com/fabiandiego/Equation_explorer" target="_blank" rel="noreferrer">Follow development <MoveUpRight size={15}/></a></div></section>
    </div>
  </main>;
}
