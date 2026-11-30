import { notFound } from "next/navigation";
import { getEquation } from "@/lib/equations";
import HeatEquationPage from "@/components/HeatEquationPage";

export function generateStaticParams() { return [{ slug: "heat-equation" }]; }

export default async function EquationPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const equation = getEquation(slug);
  if (!equation?.available || slug !== "heat-equation") notFound();
  return <HeatEquationPage />;
}
