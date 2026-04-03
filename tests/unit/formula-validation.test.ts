import { describe, expect, it } from "vitest";

import {
  MAX_INPUT_LENGTH,
  validateFormulaInput,
} from "@/lib/validation/formula-validation";

describe("validateFormulaInput", () => {
  it("rejects empty input", () => {
    expect(validateFormulaInput("latex", "   ")).toEqual({
      ok: false,
      error: "请输入公式内容后再进行转换。",
    });
  });

  it("rejects non-mathml payloads in mathml mode", () => {
    expect(validateFormulaInput("mathml", "x+1")).toEqual({
      ok: false,
      error: "当前处于 MathML 模式，请输入合法的 <math>...</math> 结构。",
    });
  });

  it("rejects non-svg payloads in svg mode", () => {
    expect(validateFormulaInput("svg", "x+1")).toEqual({
      ok: false,
      error: "当前处于 SVG 模式，请粘贴合法的 <svg>...</svg> 内容。",
    });
  });

  it("rejects non-png payloads in png mode", () => {
    expect(validateFormulaInput("png", "not-a-data-url")).toEqual({
      ok: false,
      error: "当前处于 PNG 模式，请上传合法的 PNG 文件。",
    });
  });

  it("rejects overly long payloads", () => {
    expect(validateFormulaInput("latex", "x".repeat(MAX_INPUT_LENGTH + 1))).toEqual({
      ok: false,
      error: `输入内容过长，请控制在 ${MAX_INPUT_LENGTH} 个字符以内。`,
    });
  });

  it("returns trimmed value for valid input", () => {
    expect(validateFormulaInput("latex", "  x+1  ")).toEqual({
      ok: true,
      value: "x+1",
    });
  });

  it("accepts valid svg and png payloads", () => {
    expect(validateFormulaInput("svg", "  <svg></svg>  ")).toEqual({
      ok: true,
      value: "<svg></svg>",
    });
    expect(validateFormulaInput("png", " data:image/png;base64,AAAA ")).toEqual({
      ok: true,
      value: "data:image/png;base64,AAAA",
    });
  });
});
