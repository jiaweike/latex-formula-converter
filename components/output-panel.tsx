import type { FormulaMode } from "@/lib/validation/formula-validation";

type ConversionResult = {
  latex: string;
  mathml: string;
  svg: string;
};

type OutputPanelProps = {
  copied: string;
  mode: FormulaMode;
  onCopy: (kind: "latex" | "mathml") => Promise<void>;
  onDownloadPng: () => Promise<void>;
  onDownloadSvg: () => void;
  result: ConversionResult | null;
};

export function OutputPanel({
  copied,
  mode,
  onCopy,
  onDownloadPng,
  onDownloadSvg,
  result,
}: OutputPanelProps) {
  return (
    <section className="panel">
      <h2>导出与复制</h2>
      <p className="caption">MVP 优先覆盖常见表达式，并为本地写作/网页嵌入提供快速输出。</p>

      <div className="meta-grid">
        <div className="meta-card">
          <h4>SVG / PNG</h4>
          <p className="small-text">导出矢量图或位图，适合文档、PPT 和网页嵌入。</p>
          <div className="output-actions">
            <button className="button" disabled={!result} onClick={onDownloadSvg} type="button">
              下载 SVG
            </button>
            <button className="ghost-button" disabled={!result} onClick={() => void onDownloadPng()} type="button">
              下载 PNG
            </button>
          </div>
        </div>
        <div className="meta-card">
          <h4>一键复制</h4>
          <p className="small-text">根据当前模式复制最常用的结构化文本。</p>
          <div className="output-actions">
            <button className="ghost-button" disabled={!result} onClick={() => void onCopy("latex")} type="button">
              复制 LaTeX
            </button>
            <button className="ghost-button" disabled={!result} onClick={() => void onCopy("mathml")} type="button">
              复制 MathML
            </button>
          </div>
          {copied ? <p className="small-text">{copied}</p> : null}
        </div>
      </div>

      <div className="meta-grid">
        <div className="meta-card">
          <h4>{mode === "latex" ? "输出 MathML" : "输出 LaTeX"}</h4>
          <textarea
            className="output-text"
            readOnly
            value={result ? (mode === "latex" ? result.mathml : result.latex) : ""}
          />
        </div>
        <div className="meta-card">
          <h4>{mode === "latex" ? "原始 LaTeX" : "原始 MathML"}</h4>
          <textarea
            className="output-text"
            readOnly
            value={result ? (mode === "latex" ? result.latex : result.mathml) : ""}
          />
        </div>
      </div>
    </section>
  );
}
