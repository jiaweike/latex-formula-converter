export type FormulaMode = "latex" | "mathml";

export const MAX_INPUT_LENGTH = 8000;

type ValidationResult =
  | {
      ok: true;
      value: string;
    }
  | {
      ok: false;
      error: string;
    };

export function validateFormulaInput(mode: FormulaMode, value: string): ValidationResult {
  const trimmed = value.trim();

  if (!trimmed) {
    return {
      ok: false,
      error: "请输入公式内容后再进行转换。",
    };
  }

  if (trimmed.length > MAX_INPUT_LENGTH) {
    return {
      ok: false,
      error: `输入内容过长，请控制在 ${MAX_INPUT_LENGTH} 个字符以内。`,
    };
  }

  if (mode === "mathml" && !trimmed.includes("<math")) {
    return {
      ok: false,
      error: "当前处于 MathML 模式，请输入合法的 <math>...</math> 结构。",
    };
  }

  return {
    ok: true,
    value: trimmed,
  };
}
