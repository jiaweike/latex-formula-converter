import { NextResponse } from "next/server";

import { embedLatexInSvg, extractLatexFromPng, extractLatexFromSvg } from "@/lib/conversion/formula-source";
import { latexToMathML } from "@/lib/conversion/latex-to-mathml";
import { latexToSvg } from "@/lib/conversion/latex-to-svg";
import { mathmlToLatex } from "@/lib/conversion/mathml-to-latex";
import { mathmlToSvg } from "@/lib/conversion/mathml-to-svg";
import {
  type FormulaMode,
  normalizeFormulaMode,
  validateFormulaInput,
} from "@/lib/validation/formula-validation";

export const runtime = "nodejs";

type ConvertPayload = {
  mode?: FormulaMode;
  value?: string;
};

function decodePngDataUrl(dataUrl: string) {
  const match = dataUrl.match(/^data:image\/png;base64,([a-z0-9+/=\s]+)$/i);

  if (!match?.[1]) {
    throw new Error("PNG 模式仅支持上传 image/png 文件。请重新选择 PNG 图片。");
  }

  return Uint8Array.from(Buffer.from(match[1].replace(/\s+/g, ""), "base64"));
}

async function buildLatexResult(mode: FormulaMode, latex: string) {
  const [svg, mathml] = await Promise.all([latexToSvg(latex), latexToMathML(latex)]);

  return {
    mode,
    latex,
    mathml,
    svg,
  };
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as ConvertPayload;
    const mode = normalizeFormulaMode(body.mode);
    const validation = validateFormulaInput(mode, body.value ?? "");

    if (!validation.ok) {
      return NextResponse.json({ error: validation.error }, { status: 400 });
    }

    const value = validation.value;

    if (mode === "latex") {
      return NextResponse.json(await buildLatexResult(mode, value));
    }

    if (mode === "mathml") {
      const [latex, svg] = await Promise.all([mathmlToLatex(value), mathmlToSvg(value)]);

      return NextResponse.json({
        mode,
        latex,
        mathml: value,
        svg: embedLatexInSvg(svg, latex),
      });
    }

    if (mode === "svg") {
      return NextResponse.json(await buildLatexResult(mode, extractLatexFromSvg(value)));
    }

    return NextResponse.json(await buildLatexResult(mode, extractLatexFromPng(decodePngDataUrl(value))));
  } catch (error) {
    const message = error instanceof Error ? error.message : "转换失败，请稍后重试。";

    return NextResponse.json({ error: message }, { status: 500 });
  }
}
