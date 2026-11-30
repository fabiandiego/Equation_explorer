"use client";

import { useState } from "react";
import { ArrowDownRight, ArrowUpRight, CheckCircle2, CircleHelp, GraduationCap, Info } from "lucide-react";
import type { LearningLevel } from "./HeatLab";
import MathFormula from "./MathFormula";
import { insulatedBarMode, steadyWallHeatRate } from "@/lib/heat-examples";
import { GeometryExplorer, HeatBarTimeExplorer, HeatDerivationStepper, HeatWallCalculator } from "./HeatLearningTools";
import { FourierFlowExplorer, StencilExplorer } from "./HeatConceptAnimations";

const sections = [
  ["meaning", "Why heat spreads"],
  ["anatomy", "Read the equation"],
  ["derivation", "Derive it"],
  ["by-hand", "Solve it by hand"],
  ["geometries", "Change the geometry"],
  ["conditions", "Set the conditions"],
  ["variants", "Choose the right model"],
  ["limits", "When it fails"],
  ["references", "Sources & next steps"],
] as const;

function Eq({ latex, small = false }: { latex: string; small?: boolean }) {
  return <div className={small ? "lesson-equation lesson-equation-small" : "lesson-equation"}><MathFormula latex={latex}/></div>;
}

function GeometrySketch({ kind }: { kind: "wall" | "cylinder" | "sphere" }) {
  if (kind === "wall") return <svg className="geometry-sketch" viewBox="0 0 260 105" role="img" aria-label="Plane wall: heat flows across a layer of thickness L from hot to cold"><rect x="87" y="10" width="78" height="70" fill="#a45e62" fillOpacity=".4" stroke="#e3ac83"/><path d="M36 22H85M36 44H85M36 66H85M167 22H216M167 44H216M167 66H216" stroke="#eab88b" strokeWidth="2"/><path d="m76 17 9 5-9 5m0 12 9 5-9 5m0 12 9 5-9 5m131-49-9 5 9 5m-9 12 9 5-9 5m-9 12 9 5-9 5" fill="none" stroke="#eab88b" strokeWidth="1.5"/><text x="29" y="94" fill="#d6e1ef" fontSize="13">Hot</text><text x="206" y="94" fill="#d6e1ef" fontSize="13">Cold</text><text x="122" y="95" textAnchor="middle" fill="#eac09d" fontSize="12">L</text></svg>;
  return <svg className="geometry-sketch" viewBox="0 0 260 105" role="img" aria-label={kind === "cylinder" ? "Cross section of a long cylindrical wall with inner radius and outer radius" : "Radial cross section of a spherical shell with inner and outer radii"}><circle cx="127" cy="51" r="43" fill="#29446a" stroke="#a6c1da"/><circle cx="127" cy="51" r="22" fill="#a45e62" fillOpacity=".7" stroke="#f0b78a"/><path d="M127 51H170M127 51V29" stroke="#f5d3ab" strokeWidth="1.6"/><circle cx="127" cy="51" r="2.5" fill="#f5d3ab"/><text x="139" y="67" fill="#dbe5f1" fontSize="12">rᵢ</text><text x="145" y="43" fill="#dbe5f1" fontSize="12">rₒ</text><text x="188" y="49" fill="#c5d6e8" fontSize="12">{kind === "cylinder" ? "Pipe wall" : "Sphere"}</text>{kind === "sphere" && <><ellipse cx="127" cy="51" rx="43" ry="15" fill="none" stroke="#a6c1da" strokeOpacity=".55"/><path d="M127 8C147 31 147 72 127 94M127 8C107 31 107 72 127 94" fill="none" stroke="#a6c1da" strokeOpacity=".35"/></>}</svg>;
}

function Source({ href, children }: { href: string; children: React.ReactNode }) {
  return <a className="lesson-source" href={href} target="_blank" rel="noopener noreferrer">{children}<ArrowUpRight size={13}/></a>;
}

function DepthNote({ level, children }: { level: LearningLevel; children: React.ReactNode }) {
  return <div className="lesson-depth-note"><GraduationCap size={18}/><div><strong>{level === "intuitive" ? "In plain language" : level === "applied" ? "Engineering connection" : "Mathematical detail"}</strong>{children}</div></div>;
}

function LessonSection({ id, title, subtitle, children }: { id: string; title: string; subtitle: string; children: React.ReactNode }) {
  return <section className="lesson-section" id={id} aria-labelledby={`${id}-heading`}><p className="lesson-section-label">{subtitle}</p><h3 id={`${id}-heading`}>{title}</h3>{children}</section>;
}

function CheckQuestion({ question, answer, explanation }: { question: string; answer: string; explanation: string }) {
  const [revealed, setRevealed] = useState(false);
  return <div className="lesson-check"><div><CircleHelp size={20}/><strong>Check your understanding</strong></div><p>{question}</p><button type="button" aria-expanded={revealed} onClick={() => setRevealed((shown) => !shown)}>{revealed ? "Hide reasoning" : "Reveal reasoning"}<ArrowDownRight size={16}/></button>{revealed && <p className="lesson-check-answer"><strong>{answer}</strong> {explanation}</p>}</div>;
}

const wall = steadyWallHeatRate({ conductivity: 0.04, area: 2, thickness: 0.1, hotK: 313, coldK: 293 });
const bar = insulatedBarMode({ length: 0.1, diffusivity: 1e-5, initialMeanK: 300, amplitudeK: 20, x: 0, time: 100 });

export default function HeatLesson({ level }: { level: LearningLevel }) {
  const advanced = level === "advanced";
  const applied = level !== "intuitive";
  return <section className="heat-textbook" aria-labelledby="lesson-title">
    <header className="lesson-header"><div><p className="lesson-overline">THE SCIENCE, STEP BY STEP</p><h2 id="lesson-title">From a warm plate to a governing law.</h2><p>Use the experiment above as your starting observation. Then learn to construct, solve, and critically evaluate a conduction model. You can read in sequence or jump directly to a question.</p></div><div className="lesson-level-caption"><span>Currently reading</span><strong>{level === "intuitive" ? "Intuitive foundations" : level === "applied" ? "Engineering methods" : "Advanced formulation"}</strong><small>Change your depth with the selector above.</small></div></header>
    <div className="lesson-layout"><nav className="lesson-nav" aria-label="Heat equation lesson chapters"><span>ON THIS PAGE</span>{sections.map(([id, label]) => <a href={`#${id}`} key={id}>{label}</a>)}</nav><div className="lesson-body">

      <LessonSection id="meaning" title="Heat flows because temperature is uneven." subtitle="THE PHYSICAL IDEA">
        <p>Imagine a thin, motionless solid plate. If its middle is warmer than its surroundings, microscopic energy transfers from the hotter region toward cooler neighbors. The center loses energy; nearby material gains it. Eventually the temperature becomes more uniform.</p>
        <p>The temperature <em>gradient</em> describes how rapidly temperature changes with position. Fourier’s law says that, in an ordinary isotropic conducting material, the heat-flux vector points opposite that gradient:</p>
        <Eq latex={String.raw`\mathbf q''=-k\nabla T`}/>
        <FourierFlowExplorer/>
        <p>Here <strong>q″</strong> is heat flux in W/m², <strong>k</strong> is conductivity in W/(m·K), and <strong>∇T</strong> has units K/m. The minus sign is physical: spontaneous conductive heat flow is directed toward lower temperature.</p>
        <DepthNote level={level}><p>{advanced ? "Fourier’s law is a constitutive relationship, not an independent conservation law. Combining it with local energy conservation yields the governing evolution equation." : applied ? "The size of k controls how much heat flows for a given temperature gradient. Diffusivity α instead controls how quickly a temperature field changes with time." : "A steep temperature difference transfers energy more strongly than a gentle one. Look at the sampling curve: its steep sides mark strong gradients."}</p></DepthNote>
        <CheckQuestion question="If a plate is warm everywhere at exactly the same temperature, does heat diffuse within it?" answer="No net conduction occurs." explanation="Without a spatial temperature gradient, Fourier’s law gives zero conductive heat flux—even though the plate may still exchange heat with its surroundings."/>
      </LessonSection>

      <LessonSection id="anatomy" title="Read every symbol—and the physical meaning behind it." subtitle="THE LANGUAGE OF THE EQUATION">
        <Eq latex={String.raw`\underbrace{\frac{\partial T}{\partial t}}_{\text{change in time}}=\underbrace{\alpha}_{\text{diffusivity}}\underbrace{\nabla^2 T}_{\text{spatial curvature}}`}/>
        <div className="lesson-definition-grid"><div><strong>T(x, y, z, t)</strong><span>Temperature</span><p>The unknown scalar field, measured in kelvin (K).</p></div><div><strong>t</strong><span>Time</span><p>Elapsed physical time, measured in seconds (s).</p></div><div><strong>α = k/(ρcₚ)</strong><span>Thermal diffusivity</span><p>Material property, measured in m²/s.</p></div><div><strong>∇²T</strong><span>Laplacian</span><p>Sum of second spatial derivatives, measured in K/m².</p></div></div>
        <p>Why curvature? A point can be warmer than its neighbors, colder than them, or between equally distributed temperatures. The Laplacian measures whether the surrounding temperature profile bends above or below the local value. Positive curvature tends to warm the point; negative curvature tends to cool it.</p>
        <Eq latex={String.raw`\nabla^2T=\frac{\partial^2T}{\partial x^2}+\frac{\partial^2T}{\partial y^2}+\frac{\partial^2T}{\partial z^2}`} small/>
        <StencilExplorer/>
        <p>Dimensional check: m²/s × K/m² = K/s, exactly the units of ∂T/∂t. This catches many common modeling errors.</p>
        <DepthNote level={level}><p>{advanced ? "The simple α∇²T form requires constant isotropic k and volumetric heat capacity ρcₚ, no bulk motion, and no source. A more general conservation form appears in the derivation below." : applied ? "The characteristic diffusion time across length L scales as tᵈ ≈ L²/α. Doubling L increases the time scale by roughly four, all else equal." : "A tiny hot patch smooths quickly; a much larger hot patch takes longer. Heat must redistribute over a larger distance."}</p></DepthNote>
      </LessonSection>

      <LessonSection id="derivation" title="Derive the equation from the first law." subtitle="WHERE THE EQUATION COMES FROM">
        <p>Start with a small stationary control volume inside the material. Its thermal energy increases when more heat enters than leaves, or when heat is generated internally. Assume continuum behavior, negligible bulk motion, and thermal energy represented by ρcₚT for approximately constant heat capacity.</p>
        <HeatDerivationStepper/>
        <details className="lesson-reference-steps"><summary>Read the entire derivation at once</summary>
        <ol className="lesson-steps"><li><strong>Conservation of energy.</strong> Rate of stored energy = net conductive inflow + internal generation.<Eq latex={String.raw`\rho c_p\frac{\partial T}{\partial t}=-\nabla\cdot\mathbf q''+\dot q'''`} small/></li><li><strong>Substitute Fourier’s law.</strong> A gradient drives conductive flux.<Eq latex={String.raw`\mathbf q''=-k\nabla T\quad\Longrightarrow\quad\rho c_p\frac{\partial T}{\partial t}=\nabla\cdot(k\nabla T)+\dot q'''`} small/></li><li><strong>Apply simplifying assumptions.</strong> For constant isotropic k, constant ρcₚ, and zero internal heat generation:<Eq latex={String.raw`\frac{\partial T}{\partial t}=\frac{k}{\rho c_p}\nabla^2T=\alpha\nabla^2T`} small/></li></ol>
        </details>
        <div className="lesson-callout"><Info size={19}/><p><strong>What was assumed?</strong> The material is at rest, conduction is well described by Fourier’s law, properties are constant, no phase change takes place, and no energy is created inside the plate. Insulated edges are a <em>boundary condition</em>, not part of the differential equation itself.</p></div>
        {advanced && <div className="lesson-deep"><strong>Advanced: the integral statement</strong><Eq latex={String.raw`\frac{d}{dt}\int_V\rho u\,dV=-\int_{\partial V}\mathbf q''\cdot\mathbf n\,dA+\int_V\dot q'''\,dV`} small/><p>Apply the divergence theorem and localize the balance. With u≈cₚT and stationary, constant-density material, the differential statement follows. For temperature-dependent heat capacity, retain the internal-energy derivative rather than treating cₚ as a constant.</p></div>}
        <Source href="https://ocw.mit.edu/courses/3-044-materials-processing-spring-2013/">MIT OCW · Fourier’s law and control-volume energy balance</Source>
      </LessonSection>

      <LessonSection id="by-hand" title="Solve a heat-transfer problem on paper." subtitle="WORKED EXAMPLES">
        <p>Before solving a PDE, decide whether the situation is steady or transient. Then identify geometry, properties, boundary conditions, and the unknown you actually need. Not every engineering calculation requires the full time-dependent equation.</p>
        <div className="worked-example"><span>EXAMPLE A · STEADY PLANE WALL</span><h4>How much heat passes through insulation?</h4><p>A flat layer has thickness <strong>L = 0.10 m</strong>, area <strong>A = 2 m²</strong>, and conductivity <strong>k = 0.04 W/(m·K)</strong>. Its two surfaces are held at 313 K and 293 K. Assume one-dimensional, steady conduction, constant k, and no generation.</p><ol><li>Steady 1D conduction gives d²T/dx² = 0, so temperature is linear through the wall.</li><li>Fourier’s law gives a constant heat-transfer rate:</li></ol><Eq latex={String.raw`\dot Q=\frac{kA(T_h-T_c)}{L}`}/><Eq latex={String.raw`\dot Q=\frac{(0.04)(2)(313-293)}{0.10}=16\ \mathrm W`} small/><p className="lesson-result"><CheckCircle2 size={18}/> <strong>{wall.toFixed(0)} W</strong> passes through the layer from hot to cold. This is a steady-rate calculation; it does not tell you how long the wall takes to warm up.</p></div>
        <HeatWallCalculator/>
        <div className="worked-example"><span>EXAMPLE B · TRANSIENT INSULATED BAR</span><h4>How fast does a temperature difference fade?</h4><p>Consider a 0.10 m long, one-dimensional bar with insulated ends and diffusivity α = 1.0 × 10⁻⁵ m²/s. Its initial profile is 300 K plus a 20 K cosine variation. The insulated boundary condition is ∂T/∂x = 0 at both ends.</p><Eq latex={String.raw`T(x,0)=300+20\cos\left(\frac{\pi x}{L}\right)`}/><p>Separation of variables gives an exact single-mode solution for this particular initial profile:</p><Eq latex={String.raw`T(x,t)=300+20\exp\left[-\alpha\left(\frac{\pi}{L}\right)^2t\right]\cos\left(\frac{\pi x}{L}\right)`}/><p>At the left end (x = 0), after 100 s, the exponential factor is {bar.decayFactor.toFixed(3)} and the temperature is <strong>{bar.temperatureK.toFixed(2)} K</strong>. At the right end it is <strong>{(600 - bar.temperatureK).toFixed(2)} K</strong>. Both approach the conserved mean of 300 K.</p><p className="lesson-example-note">This analytical example uses a deliberately chosen cosine initial condition. The laboratory uses a 2D Gaussian hotspot and a numerical scheme, so its plotted curve will not match this formula exactly.</p></div>
        <HeatBarTimeExplorer/>
        <DepthNote level={level}><p>{advanced ? "For arbitrary initial data on an insulated 1D interval, expand the profile in cosine eigenfunctions; each nonzero spatial mode decays exponentially with a rate proportional to n². The spatial mean is the zero mode." : applied ? "Always state the geometry, initial condition and end conditions before using a standard solution. A fixed-temperature end requires different eigenfunctions than an insulated end." : "The steady example answers 'how much heat per second?' The transient example answers 'what is the temperature after a certain time?' These are different engineering questions."}</p></DepthNote>
        <Source href="https://www.math.utoronto.ca/ivrii/PDE-textbook/Chapter6/S6.1.html">University of Toronto · Separation of variables</Source>
      </LessonSection>

      <LessonSection id="geometries" title="The physics stays; the geometry changes the derivatives." subtitle="GEOMETRY ATLAS">
        <p>The conservation law does not change when the object changes shape. What changes is the mathematical description of how heat moves through area. Use symmetry to remove dimensions whenever justified.</p>
        <GeometryExplorer/>
        <details className="lesson-reference-steps"><summary>Compare all three geometry formulas</summary>
        <div className="geometry-list"><article><div><strong>Plane wall or 1D bar</strong><span>Cartesian · x</span></div><GeometrySketch kind="wall"/><Eq latex={String.raw`\frac{\partial T}{\partial t}=\alpha\frac{\partial^2T}{\partial x^2}`} small/><p>Use when temperature varies primarily through a thickness or along a slender bar. For constant-k, steady, source-free conduction, T is linear in x.</p></article><article><div><strong>Long cylinder or pipe wall</strong><span>Radial cylindrical · r</span></div><GeometrySketch kind="cylinder"/><Eq latex={String.raw`\frac{\partial T}{\partial t}=\alpha\frac1r\frac{\partial}{\partial r}\left(r\frac{\partial T}{\partial r}\right)`} small/><p>Use for radial conduction in a long cylinder when axial and angular gradients are negligible. The steady temperature profile varies logarithmically with radius.</p><Eq latex={String.raw`\dot Q=\frac{2\pi k\ell(T_i-T_o)}{\ln(r_o/r_i)}`} small/></article><article><div><strong>Sphere or spherical shell</strong><span>Radial spherical · r</span></div><GeometrySketch kind="sphere"/><Eq latex={String.raw`\frac{\partial T}{\partial t}=\alpha\frac1{r^2}\frac{\partial}{\partial r}\left(r^2\frac{\partial T}{\partial r}\right)`} small/><p>Use for spherically symmetric temperature fields. In steady, source-free conduction through a shell, the thermal resistance is (1/rᵢ − 1/rₒ)/(4πk).</p><Eq latex={String.raw`\dot Q=\frac{4\pi k(T_i-T_o)}{1/r_i-1/r_o}`} small/></article></div>
        </details>
        <p className="lesson-example-note">These radial equations assume no angular variation; a finite cylinder with strong end effects or an irregular body generally requires a multidimensional model. At r = 0, symmetry provides a regularity condition.</p>
      </LessonSection>

      <LessonSection id="conditions" title="Choose boundaries before choosing a solution." subtitle="INITIAL & BOUNDARY CONDITIONS">
        <p>The PDE predicts how temperature changes inside the domain. You still need an initial field <strong>T(x, 0)</strong> and physically appropriate boundary conditions. They determine which solution actually describes your system.</p>
        <div className="condition-table"><div><strong>Fixed temperature · Dirichlet</strong><Eq latex={String.raw`T\big|_{\partial\Omega}=T_b`} small/><p>A surface held by a sufficiently large temperature reservoir, approximately at known Tᵦ.</p></div><div><strong>Specified heat flux · Neumann</strong><Eq latex={String.raw`-k\nabla T\cdot\mathbf n=q''_b`} small/><p>Known outward normal heat flux; insulation is the special case q″ᵦ = 0.</p></div><div><strong>Convection · Robin</strong><Eq latex={String.raw`-k\nabla T\cdot\mathbf n=h(T_s-T_\infty)`} small/><p>Exchange with a surrounding fluid. The coefficient h generally depends on flow and geometry.</p></div></div>
        <div className="lesson-callout"><Info size={18}/><p><strong>About the live plate:</strong> all four edges have zero normal heat flux. No heat escapes and the mean temperature remains constant. A real plate cooling in air would need additional surface convection and possibly radiation models.</p></div>
        <CheckQuestion question="If you replace the insulated edges with surfaces held at 293 K, will the mean plate temperature stay constant?" answer="Generally, no." explanation="The boundaries can now remove energy from the plate; conservation applies to the combined plate-plus-reservoir system, not to the plate alone."/>
      </LessonSection>

      <LessonSection id="variants" title="Choose the governing form that fits the physics." subtitle="MODEL VARIATIONS">
        <p>The equation shown above is only the simplest member of a larger family. Add terms or modify the material law when your scenario demands them.</p>
        <div className="variant-list"><article><strong>Internal energy generation</strong><Eq latex={String.raw`\rho c_p T_t=\nabla\cdot(k\nabla T)+\dot q'''`} small/><p>For Joule heating, chemical reactions or an embedded heater; q̇‴ has units W/m³.</p></article><article><strong>Temperature-dependent conductivity</strong><Eq latex={String.raw`\rho c_p T_t=\nabla\cdot\big(k(T,\mathbf x)\nabla T\big)+\dot q'''`} small/><p>Keep the divergence form; replacing it by k∇²T loses terms when k varies.</p></article><article><strong>Anisotropic conduction</strong><Eq latex={String.raw`\rho c_p T_t=\nabla\cdot(\mathbf K\nabla T)+\dot q'''`} small/><p>Conductivity becomes a tensor K, as in some composites and crystals.</p></article><article><strong>Moving material or fluid</strong><Eq latex={String.raw`\rho c_p( T_t+\mathbf u\cdot\nabla T)=\nabla\cdot(k\nabla T)+\dot q'''`} small/><p>Bulk transport adds advection; the shown form assumes an incompressible flow with suitable constant-property simplifications.</p></article></div>
        {advanced && <p className="lesson-deep">For phase change, solve an enthalpy-based energy balance with latent heat and potentially a moving interface. For radiation, add a surface boundary balance or radiative-transport terms as appropriate. These are distinct physical models, not mere adjustments to α.</p>}
      </LessonSection>

      <LessonSection id="limits" title="When should you trust this equation?" subtitle="VALIDITY & FAILURE MODES">
        <p>Use the Fourier conduction model when there is a meaningful continuum temperature field, bulk motion is negligible or modeled separately, and material properties and boundary exchanges are represented adequately. Distinguish failures of the <em>physics model</em> from failures of the <em>numerical method</em>.</p>
        <div className="validity-grid"><div><span>GOOD FIT</span><ul><li>Solid conduction on macroscopic scales</li><li>Known geometry and thermal properties</li><li>Reasonably modeled initial/boundary data</li><li>Temperature changes without unmodeled phase transitions</li></ul></div><div><span>RETHINK THE MODEL</span><ul><li>Strong convection, radiation, or internal sources omitted</li><li>Temperature-dependent or anisotropic material behavior ignored</li><li>Melting, freezing or latent heat important</li><li>Ultrafast or nanoscale transport where local Fourier behavior breaks down</li></ul></div></div>
        <p>Also check whether a spatially uniform temperature approximation is more suitable. A small <strong>Biot number</strong>, Bi = hLᶜ/k ≪ 1, indicates small internal temperature gradients relative to surface resistance and supports a lumped-capacitance approximation. For transients, the <strong>Fourier number</strong> Fo = αt/L² measures time relative to the diffusion scale.</p>
        <Eq latex={String.raw`\mathrm{Bi}=\frac{hL_c}{k},\qquad\mathrm{Fo}=\frac{\alpha t}{L^2}`}/>
        <p><strong>Numerical caution:</strong> an explicit finite-difference/volume 2D grid requires an appropriately small time step. For rectangular spacing Δx, Δy and constant α, the familiar positive-coefficient bound is:</p>
        <Eq latex={String.raw`\Delta t\le\frac{1}{2\alpha\left(\Delta x^{-2}+\Delta y^{-2}\right)}`} small/>
        <p>A stable time step does not guarantee an accurate solution: check grid convergence, energy conservation where appropriate, boundary implementation, and comparison with known analytical benchmarks. The plate experiment deliberately uses a time step below the bound.</p>
        <DepthNote level={level}><p>{advanced ? "For micro/nanoscale or very short-time thermal transport, the local-equilibrium Fourier constitutive law may be insufficient; kinetic or non-Fourier descriptions may be necessary. Model choice should be grounded in the relevant physical scales." : applied ? "A good engineering workflow is: estimate Bi and Fo, write a model-and-boundary assumption table, solve, then test sensitivity to the most uncertain parameters." : "Ask: Does heat stay inside? Is the material moving? Is there a heater? Is anything melting? These questions tell you whether the simple plate equation describes the real situation."}</p></DepthNote>
      </LessonSection>

      <LessonSection id="references" title="Keep exploring—and check the sources." subtitle="REFERENCES & NEXT STEPS">
        <p>This lesson follows standard continuum heat-transfer theory and PDE methods. The links below provide full derivations, additional geometries, and engineering examples. They are source material for further study, not citations for every feature of the browser prototype.</p>
        <div className="reference-list"><a href="https://bpb-us-e1.wpmucdn.com/sites.mit.edu/dist/6/1810/files/2020/08/AHTTv510.pdf" target="_blank" rel="noopener noreferrer"><strong>A Heat Transfer Textbook</strong><span>John H. Lienhard IV & John H. Lienhard V · MIT-hosted textbook · conduction, transient solutions, Biot/Fourier numbers</span><ArrowUpRight size={17}/></a><a href="https://ocw.mit.edu/courses/10-302-transport-processes-fall-2004/pages/readings/" target="_blank" rel="noopener noreferrer"><strong>Transport Processes</strong><span>MIT OpenCourseWare · energy conservation, diffusion equations and geometries</span><ArrowUpRight size={17}/></a><a href="https://www.math.utoronto.ca/ivrii/PDE-textbook/Chapter6/S6.1.html" target="_blank" rel="noopener noreferrer"><strong>Separation of variables for the heat equation</strong><span>University of Toronto · eigenmodes, boundary conditions and Fourier coefficients</span><ArrowUpRight size={17}/></a><a href="https://ntrs.nasa.gov/api/citations/20230013900/downloads/NASA%20Thermal%20Control%20Engineering%20Guidebook%20v4.pdf?attachment=true" target="_blank" rel="noopener noreferrer"><strong>Passive Thermal Control Engineering Guidebook</strong><span>NASA · engineering conduction calculations and practical thermal-model context</span><ArrowUpRight size={17}/></a><a href="https://mooseframework.inl.gov/releases/moose/2022-06-13/getting_started/examples_and_tutorials/tutorial03_verification/presentation/index.html" target="_blank" rel="noopener noreferrer"><strong>Heat-conduction verification example</strong><span>Idaho National Laboratory MOOSE · analytical benchmark for numerical verification</span><ArrowUpRight size={17}/></a><a href="https://www.nature.com/articles/nmat2568" target="_blank" rel="noopener noreferrer"><strong>Quasi-ballistic thermal transport from nanoscale interfaces</strong><span>Nature Materials research article · an experimental example of deviations from Fourier-law predictions at nanoscale hotspots</span><ArrowUpRight size={17}/></a></div>
        <div className="lesson-ending"><strong>Try this in the lab above</strong><p>Start from a broad hotspot, compare it with a narrow one, and explain the different diffusion time scales. Switch to advanced level and inspect the stable time step. Then identify which assumption would need to change if the plate were cooled by air.</p><a href="#laboratory">Return to the living plate <ArrowUpRight size={16}/></a></div>
      </LessonSection>
    </div></div>
  </section>;
}
