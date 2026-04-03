type ConversionResult = {
  latex: string;
  mathml: string;
  svg: string;
};

type OutputPanelProps = {
  copied: string;
  onCopy: (kind: "latex" | "mathml") => Promise<void>;
  onDownloadPng: () => Promise<void>;
  onDownloadSvg: () => void;
  result: ConversionResult | null;
};

export function OutputPanel({
  copied,
  onCopy,
  onDownloadPng,
  onDownloadSvg,
  result,
}: OutputPanelProps) {
  return (
    <section className="panel">
      <h2>导出与复制</h2>
      <p className="caption">统一输出 LaTeX / MathML 结果，并保留 SVG / PNG 导出能力。</p>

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
          <p className="small-text">根据当前结果复制最常用的结构化文本。</p>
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
          <h4>LaTeX 结果</h4>
          <textarea className="output-text" readOnly value={result ? result.latex : ""} />
        </div>
        <div className="meta-card">
          <h4>MathML 结果</h4>
          <textarea className="output-text" readOnly value={result ? result.mathml : ""} />
        </div>
      </div>
    </section>
  );
}
