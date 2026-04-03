import { renderMathMLToSvg } from "@/lib/conversion/mathjax-service";

export async function mathmlToSvg(mathml: string) {
  return renderMathMLToSvg(mathml);
}
