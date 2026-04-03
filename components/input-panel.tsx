import type { FormulaMode } from "@/lib/validation/formula-validation";

type InputPanelProps = {
  input: string;
  mode: FormulaMode;
  onChange: (value: string) => void;
  onModeChange: (mode: FormulaMode) => void;
  onUseSample: () => void;
  status: "idle" | "loading" | "success" | "error";
  statusText: string;
};

export function InputPanel({
  input,
  mode,
  onChange,
  onModeChange,
  onUseSample,
  status,
  statusText,
}: InputPanelProps) {
  const label = mode === "latex" ? "LaTeX 输入" : "MathML 输入";
  const placeholder =
    mode === "latex"
      ? String.raw`例如：\int_0^1 x^2 \, dx = \frac{1}{3}`
      : `<math><mrow><mi>x</mi><mo>+</mo><mn>1</mn></mrow></math>`;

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
      </div>

      <h2>{label}</h2>
      <p className="caption">
        输入后会自动转换并刷新右侧预览。第一版覆盖常见数学表达式，复杂宏与非常规 MathML 按 best-effort 处理。
      </p>

      <div className="helper-row">
        <button className="ghost-button" onClick={onUseSample} type="button">
          切换示例
        </button>
      </div>

      <label htmlFor="formula-input" className="small-text">
        当前模式：{mode === "latex" ? "LaTeX -> SVG / PNG / MathML" : "MathML -> LaTeX + SVG 预览"}
      </label>
      <textarea
        id="formula-input"
        aria-label={label}
        className="formula-input"
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        spellCheck={false}
        value={input}
      />

      <div className="status-line" aria-live="polite">
        <span
          className={`status-dot ${status === "error" ? "error" : status === "success" ? "success" : ""}`.trim()}
        />
        <span>{statusText}</span>
      </div>
    </section>
  );
}
