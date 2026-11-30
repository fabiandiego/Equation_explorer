"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowDown, BookOpen } from "lucide-react";
import HeatLab, { type LearningLevel } from "./HeatLab";
import HeatLesson from "./HeatLesson";

export default function HeatEquationPage() {
  const [level, setLevel] = useState<LearningLevel>("intuitive");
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
      <HeatLesson level={level}/>
    </div>
  </main>;
}
