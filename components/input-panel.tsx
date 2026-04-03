import type { FormulaMode } from "@/lib/validation/formula-validation";

type InputPanelProps = {
  input: string;
  inputFileName: string;
  mode: FormulaMode;
  onChange: (value: string) => void;
  onModeChange: (mode: FormulaMode) => void;
  onPngUpload: (file: File | null) => Promise<void>;
  onUseSample: () => void;
  status: "idle" | "loading" | "success" | "error";
  statusText: string;
};

export function InputPanel({
  input,
  inputFileName,
  mode,
  onChange,
  onModeChange,
  onPngUpload,
  onUseSample,
  status,
  statusText,
}: InputPanelProps) {
  const labelMap: Record<FormulaMode, string> = {
    latex: "LaTeX 输入",
    mathml: "MathML 输入",
    svg: "SVG 输入",
    png: "PNG 输入",
  };

  const helperTextMap: Record<FormulaMode, string> = {
    latex: "LaTeX → SVG / PNG / MathML",
    mathml: "MathML → LaTeX + SVG 预览",
    svg: "SVG → LaTeX（需内嵌公式元数据）",
    png: "PNG → LaTeX（需内嵌公式元数据）",
  };

  const placeholder =
    mode === "latex"
      ? String.raw`例如：\int_0^1 x^2 \, dx = \frac{1}{3}`
      : mode === "mathml"
        ? `<math><mrow><mi>x</mi><mo>+</mo><mn>1</mn></mrow></math>`
        : `<svg data-formula-source="...">...</svg>`;

  return (
    <section className="panel">
      <div className="mode-tabs" aria-label="输入模式切换">
        <button
          className={mode === "latex" ? "active" : undefined}
          onClick={() => onModeChange("latex")}
          type="button"
        >
          LaTeX 输入
        </button>
        <button
          className={mode === "mathml" ? "active" : undefined}
          onClick={() => onModeChange("mathml")}
          type="button"
        >
          MathML 输入
        </button>
        <button
          className={mode === "svg" ? "active" : undefined}
          onClick={() => onModeChange("svg")}
          type="button"
        >
          SVG 输入
        </button>
        <button
          className={mode === "png" ? "active" : undefined}
          onClick={() => onModeChange("png")}
          type="button"
        >
          PNG 输入
        </button>
      </div>

      <h2>{labelMap[mode]}</h2>
      <p className="caption">
        {mode === "png"
          ? "上传包含公式来源元数据的 PNG 后，会自动恢复对应 LaTeX，并重建右侧预览。"
          : "输入后会自动转换并刷新右侧预览。SVG 反向恢复当前依赖本工具导出的公式元数据。"}
      </p>

      {mode === "png" ? null : (
        <div className="helper-row">
          <button className="ghost-button" onClick={onUseSample} type="button">
            切换示例
          </button>
        </div>
      )}

      <label htmlFor={mode === "png" ? "formula-png-input" : "formula-input"} className="small-text">
        当前模式：{helperTextMap[mode]}
      </label>

      {mode === "png" ? (
        <div className="file-dropzone">
          <input
            id="formula-png-input"
            accept="image/png"
            aria-label="上传 PNG 文件"
            className="file-input"
            onChange={(event) => {
              const file = event.target.files?.[0] ?? null;
              void onPngUpload(file);
            }}
            type="file"
          />
          <p className="small-text">
            {inputFileName ? `已选择：${inputFileName}` : "请选择一个由本工具导出的 PNG 文件。"}
          </p>
        </div>
      ) : (
        <textarea
          id="formula-input"
          aria-label={labelMap[mode]}
          className="formula-input"
          onChange={(event) => onChange(event.target.value)}
          placeholder={placeholder}
          spellCheck={false}
          value={input}
        />
      )}

      <div className="status-line" aria-live="polite">
        <span
          className={`status-dot ${status === "error" ? "error" : status === "success" ? "success" : ""}`.trim()}
        />
        <span>{statusText}</span>
      </div>
    </section>
  );
}
