import type { Metadata } from "next";
import NewtonLab from "@/components/NewtonLab";

export const metadata: Metadata = {
  title: "Newton's Second Law Laboratory — Equation Explorer",
  description: "Investigate force, inertia, damping and harmonic motion in an interactive, numerically validated 2D point-mass laboratory.",
};

export default function NewtonLaboratoryRoute() {
  return <NewtonLab />;
}
