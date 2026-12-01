import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, Atom } from "lucide-react";
import "katex/dist/katex.min.css";
import "./globals.css";

export const metadata: Metadata = {
  title: "Equation Explorer — See the mathematics",
  description: "An interactive scientific encyclopedia. Discover landmark equations through mathematical stories and computational laboratories.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <header className="site-header">
          <Link href="/" className="brand" aria-label="Equation Explorer home">
            <span className="brand-symbol"><Atom size={23} strokeWidth={1.75} /></span>
            <span>Equation<span className="brand-light">Explorer</span></span>
          </Link>
          <nav aria-label="Main navigation" className="main-nav">
            <Link href="/">Library</Link>
            <Link href="/equations/heat-equation/lab">Laboratory</Link>
            <a href="https://github.com/fabiandiego/Equation_explorer" target="_blank" rel="noreferrer">GitHub <ArrowUpRight size={14} aria-hidden="true" /></a>
          </nav>
        </header>
        {children}
        <footer className="site-footer"><span>Equation Explorer · Mathematics made visible.</span><span>Curated science, built in the open.</span></footer>
      </body>
    </html>
  );
}
