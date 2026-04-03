// @vitest-environment node

import { describe, expect, it } from "vitest";

import { latexToMathML } from "@/lib/conversion/latex-to-mathml";
import { latexToSvg } from "@/lib/conversion/latex-to-svg";

describe("mathjax conversion utilities", () => {
  it("renders latex to svg", async () => {
    const svg = await latexToSvg(String.raw`x^2+1`);
    expect(svg).toContain("<svg");
    expect(svg).toContain('xmlns="http://www.w3.org/2000/svg"');
    expect(svg).toContain("data-formula-source=");
  });

  it("renders latex to mathml", async () => {
    const mathml = await latexToMathML(String.raw`\frac{1}{2}`);
    expect(mathml).toContain("<math");
    expect(mathml).toContain("<mfrac");
  });
});
