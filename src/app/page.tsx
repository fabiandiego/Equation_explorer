import Link from "next/link";
import { ArrowRight, Play, Sparkles } from "lucide-react";
import { equations } from "@/lib/equations";
import { getScientificLab } from "@/lib/scientific-labs";

function WaveFigure({ theme }: { theme: string }) {
  return <div className={`equation-figure ${theme}`} aria-hidden="true">
    <div className="figure-orbit orbit-a" /><div className="figure-orbit orbit-b" />
    <div className="figure-expression">{equations.find((entry) => entry.theme === theme)?.expression}</div>
  </div>;
}

export default function HomePage() {
  return <main>
    <section className="library-hero page-container">
      <div className="library-intro">
        <div className="eyebrow-rule"><span /> An atlas of scientific ideas</div>
        <h1>Every equation<br />has a <em>world</em> inside.</h1>
        <p>Discover the mathematics that describes our universe. Follow the idea, watch it unfold, and change the variables yourself.</p>
        <div className="hero-actions"><Link className="primary-button" href="/equations/heat-equation">Begin exploring <ArrowRight size={17} /></Link><span>Two scientific laboratories · more models under review</span></div>
      </div>
      <div className="hero-art" aria-label="Animated mathematical temperature profiles">
        <svg viewBox="0 0 660 440" role="img" aria-label="A family of temperature curves becoming progressively wider and flatter">
          <defs><linearGradient id="curveGradient" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#fa8d5a"/><stop offset=".5" stopColor="#ffdd9c"/><stop offset="1" stopColor="#fa8d5a"/></linearGradient></defs>
          <g className="graph-grid" stroke="#8b96ad" strokeOpacity=".12"><path d="M35 80H625M35 155H625M35 230H625M35 305H625M35 380H625M80 40V390M180 40V390M280 40V390M380 40V390M480 40V390M580 40V390" /></g>
          <path d="M35 375H635M80 395V35" stroke="#aebad1" strokeOpacity=".55" strokeWidth="1.5"/>
          <g fill="none" strokeWidth="3" strokeLinecap="round">
            <path d="M80 351 C175 350 235 349 277 300 C305 265 321 114 345 98 C365 93 384 271 414 306 C470 350 530 351 635 351" stroke="#ffda98"/>
            <path d="M80 351 C165 348 215 320 268 277 C314 239 351 215 391 258 C452 321 512 347 635 351" stroke="#fb9767" strokeOpacity=".8"/>
            <path d="M80 349 C165 337 205 315 270 311 C325 305 388 305 440 319 C506 342 557 349 635 350" stroke="#f36d68" strokeOpacity=".55"/>
          </g>
          <circle cx="345" cy="98" r="5" fill="#ffdfa1"/><path d="M349 96L422 62" stroke="#ffe0a7" strokeWidth="1"/><text x="430" y="60" fill="#ffdfad" fontSize="15">t = 0</text>
          <text x="605" y="412" fill="#b3c0d3" fontSize="16">x</text><text x="57" y="50" fill="#b3c0d3" fontSize="16">T</text>
        </svg>
        <div className="hero-art-label"><Sparkles size={15}/> From a sharp peak to equilibrium</div>
      </div>
    </section>

    <section className="collection-section page-container" id="collection">
      <div className="section-heading"><div><p className="section-kicker">The collection</p><h2>Choose a question worth exploring.</h2></div><p>Six landmark equations. One shared language of discovery.</p></div>
      <div className="collection-grid">
        {equations.map((equation) => {const lab = getScientificLab(equation.slug);const isPlayable = lab?.status === "available" && !!lab.route;return <article className={`equation-card ${isPlayable ? "is-available" : "is-planned"}`} key={equation.slug}>
          <WaveFigure theme={equation.theme}/>
          <div className="equation-card-content"><div className="card-meta"><span>{equation.discipline}</span><span>{isPlayable ? "Lab available" : "Research stage"}</span></div><h3>{equation.name}</h3><p>{equation.description}</p>
            {isPlayable ? <Link className="card-link" href={equation.available ? `/equations/${equation.slug}` : lab.route!}>Enter laboratory <ArrowRight size={16}/></Link> : <span className="card-pending">Scientific lab in research</span>}
          </div>
        </article>;})}
      </div>
    </section>
    <section className="teaching-note page-container"><Play size={19}/><p><strong>One idea, three depths.</strong> Start with intuition, then move into applied mathematics and advanced numerical analysis—without leaving the experiment.</p></section>
  </main>;
}
