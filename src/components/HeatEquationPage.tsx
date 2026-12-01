"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, BookOpen, MoveUpRight } from "lucide-react";
import HeatLab, { type LearningLevel } from "./HeatLab";
import HeatLesson from "./HeatLesson";

export default function HeatEquationPage() {
  const [level, setLevel] = useState<LearningLevel>("intuitive");
  return <main className="heat-page">
    <section className="heat-hero page-container"><div className="breadcrumb"><Link href="/"><ArrowLeft size={15}/> All equations</Link><span>/</span><span>Thermodynamics</span></div>
      <div className="heat-lab-intro"><div><h1>The <em>Heat Equation</em></h1><p>See temperature become motion. Change the initial field, reveal thermal gradients, and follow a numerical solution through time.</p></div><div className="heat-entry-links"><Link className="heat-entry-lab" href="/equations/heat-equation/lab">Open scientific lab <MoveUpRight size={16}/></Link><a href="#lesson-title">Explore the mathematics ↓</a></div></div>
    </section>

    <div className="page-container content-area"><div className="level-bar"><span><BookOpen size={17}/> Choose your depth <small>· The same experiment, three ways to explore</small></span><div className="level-options" role="group" aria-label="Academic level">{(["intuitive","applied","advanced"] as const).map((key) => <button key={key} className={level===key?"selected":""} type="button" aria-pressed={level===key} onClick={()=>setLevel(key)}>{key[0].toUpperCase()+key.slice(1)}</button>)}</div></div>
      <HeatLab level={level}/>
      <HeatLesson level={level}/>
    </div>
  </main>;
}
