"use client";

import { useMemo } from "react";
import { fieldFluxArrows, surfaceMesh } from "@/lib/heat-diagnostics";

export type FieldView = "temperature" | "contours" | "flux" | "surface";

const SCENE_W = 732;
const SCENE_H = 492;

function thermalColor(kelvin: number, low: number, high: number): string {
  const t = Math.max(0, Math.min(1, (kelvin - low) / (high - low)));
  return `hsl(${225 - t * 210} ${70 + t * 18}% ${28 + t * 38}%)`;
}

/** Contour isolines derived from the current numerical field, not video frames. */
function contourSegments(field: Float64Array, width: number, height: number, threshold: number): string[] {
  const segments: string[] = [];
  const interpolate = (a: number, b: number) => Math.abs(b - a) < 1e-12 ? .5 : Math.max(0, Math.min(1, (threshold - a) / (b - a)));
  for (let y = 0; y < height - 1; y++) for (let x = 0; x < width - 1; x++) {
    const a = field[y * width + x], b = field[y * width + x + 1];
    const c = field[(y + 1) * width + x + 1], d = field[(y + 1) * width + x];
    const crossings: [number, number][] = [];
    if ((a < threshold) !== (b < threshold)) crossings.push([x + interpolate(a, b), y]);
    if ((b < threshold) !== (c < threshold)) crossings.push([x + 1, y + interpolate(b, c)]);
    if ((d < threshold) !== (c < threshold)) crossings.push([x + interpolate(d, c), y + 1]);
    if ((a < threshold) !== (d < threshold)) crossings.push([x, y + interpolate(a, d)]);
    for (let n = 0; n + 1 < crossings.length; n += 2) {
      const p = crossings[n], q = crossings[n + 1];
      segments.push(`M${(p[0] / (width - 1) * SCENE_W).toFixed(1)} ${(p[1] / (height - 1) * SCENE_H).toFixed(1)}L${(q[0] / (width - 1) * SCENE_W).toFixed(1)} ${(q[1] / (height - 1) * SCENE_H).toFixed(1)}`);
    }
  }
  return segments;
}

function SurfaceView({ field, width, height, low, high }: { field: Float64Array; width: number; height: number; low: number; high: number }) {
  const stride = 3;
  const cols = Math.ceil(width / stride);
  const mesh = useMemo(() => surfaceMesh(field, width, height, low, high, stride), [field, width, height, low, high]);
  const project = (p: typeof mesh[number]) => ({ x: 366 + (p.x - p.y) * 255, y: 285 + (p.x + p.y - 1) * 112 - p.z * 160 });
  const quads = [];
  for (let y = 0; y < Math.ceil(height / stride) - 1; y++) for (let x = 0; x < cols - 1; x++) {
    const row = y * cols + x;
    const points = [mesh[row], mesh[row + 1], mesh[row + cols + 1], mesh[row + cols]];
    if (points.some((point) => !point)) continue;
    const xy = points.map(project).map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ");
    const mean = points.reduce((sum, p) => sum + p.temperatureK, 0) / 4;
    quads.push(<polygon key={`${x}-${y}`} points={xy} fill={thermalColor(mean, low, high)} stroke="#C7D9EE" strokeOpacity=".22" strokeWidth=".7"/>);
  }
  return <svg viewBox={`0 0 ${SCENE_W} ${SCENE_H}`} className="surface-scene" role="img" aria-label="Perspective temperature-height surface calculated from the current two-dimensional plate temperature field; height is not physical displacement">
    <path d="M111 285L366 173L621 285L366 397Z" fill="#0e1d32" stroke="#7a93ae" strokeOpacity=".7"/>
    <g>{quads}</g>
    <g stroke="#B5CCDE" strokeWidth="1.5" fill="none" strokeLinecap="round"><path d="M366 397L633 280M366 397L99 280M366 397V209"/></g>
    <g fill="#D9E8FA" fontSize="15"><text x="645" y="282">x / m</text><text x="59" y="282">y / m</text><text x="380" y="208">T / K</text><text x="374" y="414" fontSize="12">0</text><text x="590" y="317" fontSize="12">1</text><text x="125" y="317" fontSize="12">1</text><text x="375" y="391" fontSize="12">{low}</text><text x="377" y="240" fontSize="12">{high}</text></g>
    <text x="22" y="34" fill="#D9E8FA" fontSize="17">Height represents temperature, not physical deformation</text><text x="18" y="470" fill="#9DAFC9" fontSize="14">Source-free 2D heat equation · vertical exaggeration for visibility</text>
  </svg>;
}

export function HeatFieldOverlay({ field, width, height, peak, mode }: { field: Float64Array; width: number; height: number; peak: number; mode: Exclude<FieldView, "temperature" | "surface"> }) {
  const contours = useMemo(() => [0.16, .31, .49, .68, .84].flatMap((fraction) => contourSegments(field, width, height, 293 + (peak - 293) * fraction)), [field, width, height, peak]);
  const arrows = useMemo(() => fieldFluxArrows(field, width, height, 1 / width, 1 / height, 5), [field, width, height]);
  const maxGradient = Math.max(1, ...arrows.map((a) => a.magnitude));
  return <svg className="field-overlay" viewBox={`0 0 ${SCENE_W} ${SCENE_H}`} aria-hidden="true" preserveAspectRatio="none">
    {mode === "contours" && <g stroke="#F9F5E7" strokeWidth="1.7" fill="none" strokeOpacity=".88">{contours.map((d, index) => <path key={index} d={d}/>)}</g>}
    {mode === "flux" && <g stroke="#FDE9C2" strokeWidth="2" strokeLinecap="round">{arrows.filter(a=>a.magnitude > maxGradient * .045).map((a) => {
      const px = a.px / (width - 1) * SCENE_W, py = a.py / (height - 1) * SCENE_H;
      const angle = Math.atan2(a.y, a.x), len = 7 + 22 * Math.min(1, a.magnitude / maxGradient);
      const ex = px + Math.cos(angle) * len, ey = py + Math.sin(angle) * len;
      return <g key={`${a.px}-${a.py}`}><path d={`M${px} ${py}L${ex} ${ey}`}/><path d={`M${ex - Math.cos(angle-.5)*7} ${ey - Math.sin(angle-.5)*7}L${ex} ${ey}L${ex - Math.cos(angle+.5)*7} ${ey-Math.sin(angle+.5)*7}`} fill="none"/></g>;
    })}</g>}
  </svg>;
}

export function TemperatureSurface({ field, width, height, peak }: { field: Float64Array; width: number; height: number; peak: number }) {
  return <SurfaceView field={field} width={width} height={height} low={293} high={peak}/>;
}
