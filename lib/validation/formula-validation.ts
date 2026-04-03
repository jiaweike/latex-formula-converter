export type FormulaMode = "latex" | "mathml" | "svg" | "png";

export const MAX_INPUT_LENGTH = 8000;
export const MAX_SVG_INPUT_LENGTH = 200000;
export const MAX_PNG_DATA_URL_LENGTH = 8 * 1024 * 1024;

type ValidationResult =
  | {
      ok: true;
      value: string;
    }
  | {
      ok: false;
      error: string;
    };

export function normalizeFormulaMode(mode: FormulaMode | undefined): FormulaMode {
  if (mode === "mathml" || mode === "svg" || mode === "png") {
    return mode;
  }

  return "latex";
}

export function validateFormulaInput(mode: FormulaMode, value: string): ValidationResult {
  const trimmed = value.trim();

  if (!trimmed) {
    return {
      ok: false,
      error: "请输入公式内容后再进行转换。",
    };
  }

  const maxLength =
    mode === "svg"
      ? MAX_SVG_INPUT_LENGTH
      : mode === "png"
        ? MAX_PNG_DATA_URL_LENGTH
        : MAX_INPUT_LENGTH;

  if (trimmed.length > maxLength) {
    return {
      ok: false,
      error: `输入内容过长，请控制在 ${maxLength} 个字符以内。`,
    };
  }

  if (mode === "mathml" && !trimmed.includes("<math")) {
    return {
      ok: false,
      error: "当前处于 MathML 模式，请输入合法的 <math>...</math> 结构。",
    };
  }

  if (mode === "svg" && !trimmed.includes("<svg")) {
    return {
      ok: false,
      error: "当前处于 SVG 模式，请粘贴合法的 <svg>...</svg> 内容。",
    };
  }

  if (mode === "png" && !trimmed.startsWith("data:image/png;base64,")) {
    return {
      ok: false,
      error: "当前处于 PNG 模式，请上传合法的 PNG 文件。",
    };
  }

  return {
    ok: true,
    value: trimmed,
  };
}
