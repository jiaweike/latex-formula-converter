import { MathMLToLaTeX } from "mathml-to-latex";

export async function mathmlToLatex(mathml: string) {
  return MathMLToLaTeX.convert(mathml);
}
