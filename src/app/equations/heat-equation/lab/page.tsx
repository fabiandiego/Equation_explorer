import type { Metadata } from "next";
import HeatWorkbench from "@/components/HeatWorkbench";

export const metadata: Metadata = {
  title: "Transient Heat Laboratory — Equation Explorer",
  description: "Explore numerically simulated heat diffusion in a 2D plate, solid cylinder, and solid sphere.",
};

export default function HeatLaboratoryRoute() {
  return <HeatWorkbench />;
}
