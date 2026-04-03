import { renderLatexToSvg } from "@/lib/conversion/mathjax-service";

export async function latexToSvg(latex: string) {
  return renderLatexToSvg(latex);
}
