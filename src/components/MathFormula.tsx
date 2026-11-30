import katex from "katex";

/** Renders a trusted, source-controlled LaTeX expression using KaTeX. */
export default function MathFormula({ latex, displayMode = true }: { latex: string; displayMode?: boolean }) {
  return <span className="formula-typeset" dangerouslySetInnerHTML={{ __html: katex.renderToString(latex, { displayMode, throwOnError: true, output: "htmlAndMathml" }) }} />;
}
