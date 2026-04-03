import { renderLatexToMathML } from "@/lib/conversion/mathjax-service";

export async function latexToMathML(latex: string) {
  return renderLatexToMathML(latex);
}
