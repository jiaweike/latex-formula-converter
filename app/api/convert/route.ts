import { NextResponse } from "next/server";

import { latexToMathML } from "@/lib/conversion/latex-to-mathml";
import { latexToSvg } from "@/lib/conversion/latex-to-svg";
import { mathmlToLatex } from "@/lib/conversion/mathml-to-latex";
import { mathmlToSvg } from "@/lib/conversion/mathml-to-svg";
import {
  type FormulaMode,
  validateFormulaInput,
} from "@/lib/validation/formula-validation";

export const runtime = "nodejs";

type ConvertPayload = {
  mode?: FormulaMode;
  value?: string;
};

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as ConvertPayload;
    const mode = body.mode === "mathml" ? "mathml" : "latex";
    const validation = validateFormulaInput(mode, body.value ?? "");

    if (!validation.ok) {
      return NextResponse.json({ error: validation.error }, { status: 400 });
    }

    const value = validation.value;

    if (mode === "latex") {
      const [svg, mathml] = await Promise.all([
        latexToSvg(value),
        latexToMathML(value),
      ]);

      return NextResponse.json({
        mode,
        latex: value,
        mathml,
        svg,
      });
    }

    const [latex, svg] = await Promise.all([
      mathmlToLatex(value),
      mathmlToSvg(value),
    ]);

    return NextResponse.json({
      mode,
      latex,
      mathml: value,
      svg,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "转换失败，请稍后重试。";

    return NextResponse.json({ error: message }, { status: 500 });
  }
}
