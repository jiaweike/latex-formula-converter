import { embedLatexInSvg } from "@/lib/conversion/formula-source";
import { renderLatexToSvg } from "@/lib/conversion/mathjax-service";

export async function latexToSvg(latex: string) {
  const svg = await renderLatexToSvg(latex);
  return embedLatexInSvg(svg, latex);
}
